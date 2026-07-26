import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { notify, notifyCourseStudents } from "../utils/notify";

// POST /api/assignments  { courseId, title, description, dueDate?, maxMarks? } — trainer/admin
export async function createAssignment(req: AuthRequest, res: Response) {
  try {
    const { courseId, title, description, dueDate, maxMarks } = req.body;
    if (!courseId || !title || !description) {
      return res.status(400).json({ message: "courseId, title and description are required" });
    }
    const assignment = await prisma.assignment.create({
      data: {
        courseId: Number(courseId),
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        maxMarks: maxMarks ? Number(maxMarks) : 100,
      },
    });
    notifyCourseStudents(
      Number(courseId),
      "ASSIGNMENT",
      "New assignment posted",
      `A new assignment "${title}" has been posted.`,
      `/dashboard/student/assignments`
    );
    res.status(201).json({ assignment });
  } catch (err) {
    res.status(500).json({ message: "Failed to create assignment", error: (err as Error).message });
  }
}

// GET /api/assignments?courseId= — list assignments (trainer view: with submission counts)
export async function listAssignments(req: AuthRequest, res: Response) {
  const { courseId } = req.query;
  const assignments = await prisma.assignment.findMany({
    where: courseId ? { courseId: Number(courseId) } : undefined,
    include: {
      course: { select: { id: true, title: true, instructorId: true } },
      _count: { select: { submissions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ assignments });
}

// GET /api/assignments/me — student's assignments (across enrolled courses) with own submission status
export async function myAssignments(req: AuthRequest, res: Response) {
  const studentId = req.user!.id;
  const enrollments = await prisma.enrollment.findMany({ where: { studentId }, select: { courseId: true } });
  const courseIds = enrollments.map((e: any) => e.courseId).filter(Boolean) as number[];

  const assignments = await prisma.assignment.findMany({
    where: { courseId: { in: courseIds } },
    include: {
      course: { select: { id: true, title: true } },
      submissions: { where: { studentId }, take: 1 },
    },
    orderBy: { dueDate: "asc" },
  });

  res.json({
    assignments: assignments.map((a: any) => ({ ...a, mySubmission: a.submissions[0] || null, submissions: undefined })),
  });
}

// GET /api/assignments/:id/submissions — trainer views all submissions for an assignment
export async function listSubmissions(req: AuthRequest, res: Response) {
  const assignmentId = Number(req.params.id);
  const submissions = await prisma.assignmentSubmission.findMany({
    where: { assignmentId },
    include: { student: { select: { id: true, name: true, email: true, avatar: true } } },
    orderBy: { submittedAt: "desc" },
  });
  res.json({ submissions });
}

// POST /api/assignments/:id/submit  { fileUrl } — student
export async function submitAssignment(req: AuthRequest, res: Response) {
  try {
    const assignmentId = Number(req.params.id);
    const { fileUrl } = req.body;
    if (!fileUrl) return res.status(400).json({ message: "fileUrl is required" });

    // No unique constraint on (assignmentId, studentId) in the schema, so resubmission is
    // handled explicitly: update the existing submission if present, otherwise create one.
    const existing = await prisma.assignmentSubmission.findFirst({
      where: { assignmentId, studentId: req.user!.id },
    });
    const submission = existing
      ? await prisma.assignmentSubmission.update({
          where: { id: existing.id },
          data: { fileUrl, status: "SUBMITTED", submittedAt: new Date() },
        })
      : await prisma.assignmentSubmission.create({
          data: { assignmentId, studentId: req.user!.id, fileUrl, status: "SUBMITTED", submittedAt: new Date() },
        });

    res.status(201).json({ submission });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit assignment", error: (err as Error).message });
  }
}

// PATCH /api/assignments/submissions/:id/grade  { marksObtained, feedback } — trainer
export async function gradeSubmission(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { marksObtained, feedback } = req.body;
    const submission = await prisma.assignmentSubmission.update({
      where: { id },
      data: { marksObtained: marksObtained != null ? Number(marksObtained) : undefined, feedback, status: "REVIEWED" },
      include: { assignment: true },
    });
    notify(
      submission.studentId,
      "ASSIGNMENT",
      "Assignment graded",
      `Your submission for "${submission.assignment.title}" has been graded.`,
      `/dashboard/student/assignments`
    );
    res.json({ submission });
  } catch (err) {
    res.status(500).json({ message: "Failed to grade submission", error: (err as Error).message });
  }
}

// DELETE /api/assignments/:id — trainer/admin
export async function deleteAssignment(req: AuthRequest, res: Response) {
  await prisma.assignment.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Assignment deleted" });
}
