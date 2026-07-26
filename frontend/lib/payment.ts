import { api, getUser } from "./api";

declare global {
  interface Window {
    Razorpay: any;
  }
}

let razorpayScriptPromise: Promise<void> | null = null;

/** Loads the Razorpay Checkout script once and caches the in-flight promise, so multiple
 * purchase attempts on the same page don't inject the script tag more than once. */
function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Not in browser"));
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Could not load Razorpay checkout — check your internet connection."));
    };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

export type PurchaseTarget = { courseId?: number | string } | { internshipId?: number | string };

export type PurchaseResult =
  | { outcome: "free"; enrollment: any }
  | { outcome: "paid"; enrollment: any }
  | { outcome: "cancelled" }
  | { outcome: "error"; message: string };

/** Starts a purchase for a course or internship: creates a backend order, opens Razorpay
 * Checkout for paid items (or enrolls immediately if the item is free), and verifies the
 * payment server-side before resolving. Requires the student to be logged in. */
export async function purchase(target: PurchaseTarget): Promise<PurchaseResult> {
  const user = getUser();
  if (!user) {
    window.location.href = "/login";
    return { outcome: "cancelled" };
  }

  try {
    const { data } = await api.post("/payments/create-order", target);

    if (data.free) {
      return { outcome: "free", enrollment: data.enrollment };
    }

    await loadRazorpayScript();

    return await new Promise<PurchaseResult>((resolve) => {
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: process.env.NEXT_PUBLIC_PLATFORM_NAME || "IWAY LMS",
        description: data.item.title,
        order_id: data.order.id,
        prefill: { name: user.name, email: user.email, contact: user.phone || "" },
        theme: { color: "#4f46e5" },
        handler: async (response: any) => {
          try {
            const verifyRes = await api.post("/payments/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            resolve({ outcome: "paid", enrollment: verifyRes.data.enrollment });
          } catch (err: any) {
            resolve({ outcome: "error", message: err?.friendlyMessage || "Payment verification failed. Please contact support if money was deducted." });
          }
        },
        modal: {
          ondismiss: () => resolve({ outcome: "cancelled" }),
        },
      });
      rzp.on("payment.failed", (resp: any) => {
        resolve({ outcome: "error", message: resp?.error?.description || "Payment failed." });
      });
      rzp.open();
    });
  } catch (err: any) {
    return { outcome: "error", message: err?.friendlyMessage || "Could not start checkout." };
  }
}
