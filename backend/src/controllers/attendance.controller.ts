import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/attendance/live-class/:liveClassId/roster — enrolled students + their current mark
export async function getRoster(req: AuthRequest, res: Response) {
  const liveClassId = Number(req.params.liveClassId);
  const liveClass = await prisma.liveClass.findUnique({ where: { id: liveClassId } });
  if (!liveClass) return res.status(404).json({ message: "Live class not found" });

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId: liveClass.courseId },
    include: { student: { select: { id: true, name: true, email: true, avatar: true } } },
  });
  const marks = await prisma.attendance.findMany({ where: { liveClassId } });
  const markMap = new Map(marks.map((m: any) => [m.studentId, m.present]));

  res.json({
    roster: enrollments.map((e: any) => ({
      student: e.student,
      present: markMap.get(e.studentId) ?? false,
    })),
  });
}

// POST /api/attendance/live-class/:liveClassId/mark  { records: [{ studentId, present }] } — trainer bulk mark
export async function markAttendance(req: AuthRequest, res: Response) {
  try {
    const liveClassId = Number(req.params.liveClassId);
    const { records } = req.body;
    if (!Array.isArray(records)) return res.status(400).json({ message: "records array is required" });

    await Promise.all(
      records.map((r: { studentId: number; present: boolean }) =>
        prisma.attendance.upsert({
          where: { liveClassId_studentId: { liveClassId, studentId: Number(r.studentId) } },
          create: { liveClassId, studentId: Number(r.studentId), present: !!r.present },
          update: { present: !!r.present, markedAt: new Date() },
        })
      )
    );

    res.json({ message: "Attendance saved" });
  } catch (err) {
    res.status(500).json({ message: "Failed to save attendance", error: (err as Error).message });
  }
}

// GET /api/attendance/me — student's attendance history across all live classes
export async function myAttendance(req: AuthRequest, res: Response) {
  const studentId = req.user!.id;
  const records = await prisma.attendance.findMany({
    where: { studentId },
    include: { liveClass: { include: { course: { select: { id: true, title: true } } } } },
    orderBy: { liveClass: { scheduledAt: "desc" } },
  });
  const total = records.length;
  const present = records.filter((r: any) => r.present).length;
  res.json({ records, total, present, percentage: total > 0 ? Math.round((present / total) * 100) : 0 });
}
