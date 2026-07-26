import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { notifyCourseStudents } from "../utils/notify";

// POST /api/live-classes  { courseId, title, platform?, joinUrl, scheduledAt, durationMin? }
export async function createLiveClass(req: AuthRequest, res: Response) {
  try {
    const { courseId, title, platform, joinUrl, scheduledAt, durationMin } = req.body;
    if (!courseId || !title || !joinUrl || !scheduledAt) {
      return res.status(400).json({ message: "courseId, title, joinUrl and scheduledAt are required" });
    }
    const liveClass = await prisma.liveClass.create({
      data: {
        courseId: Number(courseId),
        title,
        platform: platform === "ZOOM" ? "ZOOM" : "GOOGLE_MEET",
        joinUrl,
        scheduledAt: new Date(scheduledAt),
        durationMin: durationMin ? Number(durationMin) : 60,
      },
    });
    notifyCourseStudents(
      Number(courseId),
      "LIVE_CLASS",
      "Live class scheduled",
      `"${title}" is scheduled for ${new Date(scheduledAt).toLocaleString()}.`,
      `/dashboard/student/live-classes`
    );
    res.status(201).json({ liveClass });
  } catch (err) {
    res.status(500).json({ message: "Failed to schedule live class", error: (err as Error).message });
  }
}

// GET /api/live-classes?courseId= — trainer/admin view
export async function listLiveClasses(req: AuthRequest, res: Response) {
  const { courseId } = req.query;
  const liveClasses = await prisma.liveClass.findMany({
    where: courseId ? { courseId: Number(courseId) } : undefined,
    include: { course: { select: { id: true, title: true } }, _count: { select: { attendance: true } } },
    orderBy: { scheduledAt: "desc" },
  });
  res.json({ liveClasses });
}

// GET /api/live-classes/me — student view: upcoming + recent for enrolled courses
export async function myLiveClasses(req: AuthRequest, res: Response) {
  const studentId = req.user!.id;
  const enrollments = await prisma.enrollment.findMany({ where: { studentId }, select: { courseId: true } });
  const courseIds = enrollments.map((e: any) => e.courseId).filter(Boolean) as number[];

  const liveClasses = await prisma.liveClass.findMany({
    where: { courseId: { in: courseIds } },
    include: { course: { select: { id: true, title: true } }, attendance: { where: { studentId }, take: 1 } },
    orderBy: { scheduledAt: "asc" },
  });

  res.json({
    liveClasses: liveClasses.map((c: any) => ({ ...c, myAttendance: c.attendance[0] || null, attendance: undefined })),
  });
}

// DELETE /api/live-classes/:id
export async function deleteLiveClass(req: AuthRequest, res: Response) {
  await prisma.liveClass.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Live class deleted" });
}
