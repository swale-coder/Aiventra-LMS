import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// POST /api/enrollments  { courseId? , internshipId? }  — direct enrollment for FREE courses/
// internships only. Paid items must go through POST /api/payments/create-order + /verify
// (see payment.controller.ts) so payment is always verified before access is granted.
export async function enroll(req: AuthRequest, res: Response) {
  try {
    const { courseId, internshipId } = req.body;
    if (!courseId && !internshipId) {
      return res.status(400).json({ message: "courseId or internshipId is required" });
    }

    const item = courseId
      ? await prisma.course.findUnique({ where: { id: Number(courseId) } })
      : await prisma.internship.findUnique({ where: { id: Number(internshipId) } });
    if (!item) return res.status(404).json({ message: "Course/internship not found" });
    if (Number(item.price) > 0) {
      return res.status(400).json({ message: "This is a paid item — use /api/payments/create-order to purchase it." });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        studentId: req.user!.id,
        courseId: courseId ? Number(courseId) : null,
        internshipId: internshipId ? Number(internshipId) : null,
      },
    });
    res.status(201).json({ enrollment });
  } catch (err) {
    res.status(500).json({ message: "Enrollment failed (you may already be enrolled)", error: (err as Error).message });
  }
}

// GET /api/enrollments/me — student's own enrollments with course/internship details
export async function myEnrollments(req: AuthRequest, res: Response) {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: req.user!.id },
    include: { course: true, internship: true },
    orderBy: { enrolledAt: "desc" },
  });
  res.json({ enrollments });
}

// PATCH /api/enrollments/:id/progress  { progress } — update completion percent
export async function updateProgress(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const { progress } = req.body;
  const enrollment = await prisma.enrollment.update({
    where: { id },
    data: { progress: Math.max(0, Math.min(100, Number(progress))) },
  });
  res.json({ enrollment });
}
