import prisma from "../config/prisma";

// Mirrors the `NotificationType` enum in prisma/schema.prisma.
export type NotificationType = "ASSIGNMENT" | "QUIZ" | "LIVE_CLASS" | "CERTIFICATE" | "ATTENDANCE" | "GENERAL";

/** Creates an in-app notification for a single user. Never throws — a failed notification
 * should never break the primary action (e.g. grading an assignment) that triggered it. */
export async function notify(
  userId: number,
  type: NotificationType,
  title: string,
  message: string,
  link?: string
) {
  try {
    await prisma.notification.create({ data: { userId, type, title, message, link } });
  } catch (err) {
    console.error("Failed to create notification:", (err as Error).message);
  }
}

/** Notifies every student enrolled in a course. */
export async function notifyCourseStudents(
  courseId: number,
  type: NotificationType,
  title: string,
  message: string,
  link?: string
) {
  const enrollments = await prisma.enrollment.findMany({ where: { courseId }, select: { studentId: true } });
  await Promise.all(enrollments.map((e: any) => notify(e.studentId, type, title, message, link)));
}
