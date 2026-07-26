import { Response, Request } from "express";
import crypto from "crypto";
import razorpay from "../config/razorpay";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { notify } from "../utils/notify";

/** Grants (or reuses) an enrollment after a purchase is confirmed. Safe to call more than once
 * for the same student/item — the Enrollment table has a unique(studentId, courseId, internshipId)
 * constraint, so a duplicate call just returns the existing row instead of erroring. */
async function grantEnrollment(studentId: number, courseId: number | null, internshipId: number | null) {
  const existing = await prisma.enrollment.findFirst({ where: { studentId, courseId, internshipId } });
  if (existing) return existing;
  return prisma.enrollment.create({ data: { studentId, courseId, internshipId } });
}

// POST /api/payments/create-order  { courseId? , internshipId? }
// Starts a purchase: creates a Razorpay order for paid items, or enrolls immediately for free ones.
export async function createOrder(req: AuthRequest, res: Response) {
  try {
    const { courseId, internshipId } = req.body;
    if (!courseId && !internshipId) {
      return res.status(400).json({ message: "courseId or internshipId is required" });
    }
    if (courseId && internshipId) {
      return res.status(400).json({ message: "Provide only one of courseId or internshipId" });
    }

    const studentId = req.user!.id;

    const item = courseId
      ? await prisma.course.findUnique({ where: { id: Number(courseId) } })
      : await prisma.internship.findUnique({ where: { id: Number(internshipId) } });

    if (!item) return res.status(404).json({ message: "Course/internship not found" });
    if (item.status !== "PUBLISHED") {
      return res.status(400).json({ message: "This item is not currently open for enrollment" });
    }

    const already = await prisma.enrollment.findFirst({
      where: { studentId, courseId: courseId ? Number(courseId) : null, internshipId: internshipId ? Number(internshipId) : null },
    });
    if (already) return res.status(400).json({ message: "You're already enrolled in this." });

    const price = Number(item.price);

    // Free item — skip Razorpay entirely and enroll directly.
    if (price <= 0) {
      const enrollment = await grantEnrollment(studentId, courseId ? Number(courseId) : null, internshipId ? Number(internshipId) : null);
      return res.status(201).json({ free: true, enrollment });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ message: "Payments are not configured on the server yet. Add RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET to backend/.env." });
    }

    const amountPaise = Math.round(price * 100);
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `${courseId ? "course" : "internship"}_${item.id}_u${studentId}_${Date.now()}`,
      notes: {
        studentId: String(studentId),
        courseId: courseId ? String(courseId) : "",
        internshipId: internshipId ? String(internshipId) : "",
        title: (item as any).title,
      },
    });

    await prisma.payment.create({
      data: {
        studentId,
        courseId: courseId ? Number(courseId) : null,
        internshipId: internshipId ? Number(internshipId) : null,
        razorpayOrderId: order.id,
        amount: price,
        currency: "INR",
        status: "CREATED",
      },
    });

    res.status(201).json({
      free: false,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
      item: { id: item.id, title: (item as any).title, price },
    });
  } catch (err) {
    res.status(500).json({ message: "Could not start checkout", error: (err as Error).message });
  }
}

// POST /api/payments/verify  { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Called from the frontend after Razorpay Checkout succeeds client-side. Verifies the HMAC
// signature server-side (never trust the client alone) before granting enrollment.
export async function verifyPayment(req: AuthRequest, res: Response) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing Razorpay verification fields" });
    }

    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: razorpay_order_id } });
    if (!payment) return res.status(404).json({ message: "Order not found" });
    if (payment.studentId !== req.user!.id) return res.status(403).json({ message: "This order does not belong to you" });

    // Already confirmed (e.g. by the webhook) — return the existing enrollment idempotently.
    if (payment.status === "PAID") {
      const enrollment = await grantEnrollment(payment.studentId, payment.courseId, payment.internshipId);
      return res.json({ success: true, enrollment });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET as string)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature },
      });
      return res.status(400).json({ message: "Payment verification failed. If money was deducted, it will be auto-refunded by Razorpay." });
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "PAID", razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature },
    });

    const enrollment = await grantEnrollment(payment.studentId, payment.courseId, payment.internshipId);

    notify(
      payment.studentId,
      "GENERAL",
      "Payment successful",
      `Your payment of ₹${Number(payment.amount).toLocaleString("en-IN")} was successful. You're now enrolled.`,
      payment.courseId ? `/courses/${payment.courseId}` : `/internships/${payment.internshipId}`
    );

    res.json({ success: true, enrollment });
  } catch (err) {
    res.status(500).json({ message: "Verification failed", error: (err as Error).message });
  }
}

// POST /api/payments/webhook — Razorpay server-to-server event (payment.captured / payment.failed).
// Registered with express.raw() in server.ts (NOT express.json()) so req.body is the exact raw
// bytes Razorpay signed — required for HMAC verification against RAZORPAY_WEBHOOK_SECRET.
// This is a safety net in case the browser tab closes/crashes right after payment, before the
// client-side /verify call fires.
export async function razorpayWebhook(req: Request, res: Response) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.warn("[IWAY LMS] RAZORPAY_WEBHOOK_SECRET not set — ignoring webhook call.");
      return res.status(200).send("ignored");
    }

    const signature = req.headers["x-razorpay-signature"] as string;
    const rawBody = req.body as Buffer; // express.raw() gives us a Buffer here
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (signature !== expected) {
      return res.status(400).json({ message: "Invalid webhook signature" });
    }

    const event = JSON.parse(rawBody.toString("utf8"));
    const orderId: string | undefined = event?.payload?.payment?.entity?.order_id;
    const paymentId: string | undefined = event?.payload?.payment?.entity?.id;
    if (!orderId) return res.status(200).send("ok"); // nothing we track for this event type

    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } });
    if (!payment) return res.status(200).send("ok"); // unrelated order

    if (event.event === "payment.captured" && payment.status !== "PAID") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "PAID", razorpayPaymentId: paymentId },
      });
      const enrollment = await grantEnrollment(payment.studentId, payment.courseId, payment.internshipId);
      notify(
        payment.studentId,
        "GENERAL",
        "Payment successful",
        `Your payment of ₹${Number(payment.amount).toLocaleString("en-IN")} was successful. You're now enrolled.`,
        payment.courseId ? `/courses/${payment.courseId}` : `/internships/${payment.internshipId}`
      );
      void enrollment;
    } else if (event.event === "payment.failed" && payment.status === "CREATED") {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED", razorpayPaymentId: paymentId } });
    }

    res.status(200).send("ok");
  } catch (err) {
    console.error("Razorpay webhook error:", (err as Error).message);
    res.status(500).send("error");
  }
}

// GET /api/payments/me — the logged-in student's payment/purchase history
export async function myPayments(req: AuthRequest, res: Response) {
  const payments = await prisma.payment.findMany({
    where: { studentId: req.user!.id },
    include: { course: { select: { title: true, slug: true } }, internship: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ payments });
}

// GET /api/payments — all payments, for the admin dashboard
export async function allPayments(_req: AuthRequest, res: Response) {
  const payments = await prisma.payment.findMany({
    include: {
      student: { select: { name: true, email: true } },
      course: { select: { title: true } },
      internship: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  res.json({ payments });
}
