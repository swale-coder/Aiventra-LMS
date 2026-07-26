import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/dashboard/admin — key platform metrics for the Super Admin overview
export async function adminStats(req: AuthRequest, res: Response) {
  const [totalStudents, activeCourses, internshipEnrollments, corporateLeads, certificatesIssued, revenueAgg] =
    await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
      prisma.enrollment.count({ where: { internshipId: { not: null } } }),
      prisma.corporateLead.count(),
      prisma.certificate.count(),
      // Real revenue: sum of successfully verified (PAID) Razorpay payments, not an estimate.
      prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    ]);

  const revenue = Number(revenueAgg._sum.amount || 0);

  res.json({
    totalStudents,
    activeCourses,
    internshipEnrollments,
    corporateLeads,
    certificatesIssued,
    revenue,
  });
}

// GET /api/dashboard/trainer — overview for the logged-in trainer
export async function trainerStats(req: AuthRequest, res: Response) {
  const trainerId = req.user!.id;
  const courses = await prisma.course.findMany({
    where: { instructorId: trainerId },
    select: { id: true, title: true, _count: { select: { enrollments: true } } },
  });
  const courseIds = courses.map((c: any) => c.id);

  const [studentCount, assignmentsCount, quizzesCount, upcomingLiveClasses, pendingSubmissions] = await Promise.all([
    prisma.enrollment.count({ where: { courseId: { in: courseIds } } }),
    prisma.assignment.count({ where: { courseId: { in: courseIds } } }),
    prisma.quiz.count({ where: { courseId: { in: courseIds } } }),
    prisma.liveClass.count({ where: { courseId: { in: courseIds }, scheduledAt: { gte: new Date() } } }),
    prisma.assignmentSubmission.count({
      where: { status: "SUBMITTED", assignment: { courseId: { in: courseIds } } },
    }),
  ]);

  res.json({
    totalCourses: courses.length,
    totalStudents: studentCount,
    totalAssignments: assignmentsCount,
    totalQuizzes: quizzesCount,
    upcomingLiveClasses,
    pendingSubmissions,
    courses,
  });
}

// GET /api/dashboard/trainer/students — roster of students across the trainer's courses
export async function trainerStudents(req: AuthRequest, res: Response) {
  const trainerId = req.user!.id;
  const enrollments = await prisma.enrollment.findMany({
    where: { course: { instructorId: trainerId } },
    include: { student: { select: { id: true, name: true, email: true, avatar: true } }, course: { select: { id: true, title: true } } },
    orderBy: { enrolledAt: "desc" },
  });
  res.json({ enrollments });
}

// GET /api/dashboard/student — overview for the logged-in student
export async function studentStats(req: AuthRequest, res: Response) {
  const studentId = req.user!.id;
  const [enrollments, certificates] = await Promise.all([
    prisma.enrollment.findMany({ where: { studentId }, include: { course: true, internship: true } }),
    prisma.certificate.count({ where: { studentId } }),
  ]);
  const avgProgress =
    enrollments.length > 0 ? Math.round(enrollments.reduce((s: number, e: { progress: number }) => s + e.progress, 0) / enrollments.length) : 0;

  res.json({
    enrolledCount: enrollments.length,
    avgProgress,
    certificatesEarned: certificates,
    enrollments,
  });
}
