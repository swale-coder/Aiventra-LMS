import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";

import authRoutes from "./routes/auth.routes";
import courseRoutes from "./routes/course.routes";
import internshipRoutes from "./routes/internship.routes";
import enrollmentRoutes from "./routes/enrollment.routes";
import certificateRoutes from "./routes/certificate.routes";
import leadRoutes from "./routes/lead.routes";
import galleryRoutes from "./routes/gallery.routes";
import publicRoutes from "./routes/public.routes";
import userRoutes from "./routes/user.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import curriculumRoutes from "./routes/curriculum.routes";
import categoryRoutes from "./routes/category.routes";
import assignmentRoutes from "./routes/assignment.routes";
import quizRoutes from "./routes/quiz.routes";
import liveClassRoutes from "./routes/liveclass.routes";
import attendanceRoutes from "./routes/attendance.routes";
import notificationRoutes from "./routes/notification.routes";
import searchRoutes from "./routes/search.routes";
import paymentRoutes from "./routes/payment.routes";
import { razorpayWebhook } from "./controllers/payment.controller";

dotenv.config();

// Dev-friendly fallback so a missing/incomplete .env doesn't crash auth with an opaque
// "secretOrPrivateKey must have a value" error — the #1 cause of "login is broken" reports.
if (!process.env.JWT_SECRET) {
  console.warn("[IWAY LMS] JWT_SECRET is not set in .env — using an insecure dev default. Set this before deploying.");
  process.env.JWT_SECRET = "iway_dev_insecure_secret_change_me";
}

const app = express();

// Helmet's default Content-Security-Policy sends "frame-ancestors 'self'", which blocks
// this API from ever being loaded in an iframe from another origin (e.g. a dev preview
// pane, or a future admin tool that embeds it) — causing:
//   "Framing 'http://localhost:5000/' violates ... frame-ancestors 'self'"
// We keep Helmet's other protections but widen frame-ancestors to the known dev/prod
// frontend origins so legitimate framing isn't blocked.
const frameAncestors = [
  "'self'",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "frame-ancestors": frameAncestors,
      },
    },
    // Helmet also sets X-Frame-Options: SAMEORIGIN by default, which is a legacy header
    // that duplicates/overrides frame-ancestors in older browsers. Turn it off so the CSP
    // directive above is the single source of truth for framing rules.
    frameguard: false,
  })
);

// Accept the configured CLIENT_URL plus common local dev ports, so login/signup never silently
// fail with a CORS error just because the frontend happened to start on a different port.
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
].filter(Boolean) as string[];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(null, true); // permissive in dev; tighten in production by removing this fallback
    },
    credentials: true,
  })
);

app.use(morgan("dev"));

// Razorpay webhook MUST be registered before express.json(), and needs the raw request body
// (not parsed JSON) so its HMAC signature can be verified byte-for-byte. See payment.controller.ts.
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), razorpayWebhook);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

// Generated certificate PDFs (backend/generated/certificates/*.pdf), served at /certificates/<file>.pdf
app.use("/certificates", express.static(path.join(__dirname, "..", "generated", "certificates")));

app.get("/", (_req, res) => {
  res.json({
    platform: process.env.PLATFORM_NAME || "IWAY LMS",
    developedBy: process.env.DEVELOPED_BY || "Aiventra AI",
    status: "API running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/corporate-leads", leadRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/curriculum", curriculumRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/live-classes", liveClassRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api", publicRoutes); // /api/team, /api/testimonials, /api/contact

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`IWAY LMS API (by Aiventra AI) running on port ${PORT}`);
});
