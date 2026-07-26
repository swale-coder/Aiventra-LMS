import Razorpay from "razorpay";

// Dev-friendly fallback, same spirit as the JWT_SECRET fallback in server.ts — lets the rest
// of the app boot even without payment keys configured yet, instead of crashing on import.
// Any real attempt to create an order will still fail loudly with a clear message
// (see payment.controller.ts) until real keys are set in .env.
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.warn(
    "[IWAY LMS] RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set — course/internship purchases will fail until you add your Razorpay test/live keys to .env."
  );
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholder_secret",
});

export default razorpay;
