import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { notifyCourseStudents } from "../utils/notify";

// POST /api/quizzes  { courseId, title, durationMin?, questions: [{question, options, correctOption, marks}] }
export async function createQuiz(req: AuthRequest, res: Response) {
  try {
    const { courseId, title, durationMin, questions } = req.body;
    if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "courseId, title and at least one question are required" });
    }
    const totalMarks = questions.reduce((sum: number, q: any) => sum + (Number(q.marks) || 1), 0);

    const quiz = await prisma.quiz.create({
      data: {
        courseId: Number(courseId),
        title,
        durationMin: durationMin ? Number(durationMin) : 30,
        totalMarks,
        questions: {
          create: questions.map((q: any) => ({
            question: q.question,
            options: q.options,
            correctOption: Number(q.correctOption),
            marks: Number(q.marks) || 1,
          })),
        },
      },
      include: { questions: true },
    });

    notifyCourseStudents(Number(courseId), "QUIZ", "New quiz available", `A new quiz "${title}" is now available.`, `/dashboard/student/quizzes`);
    res.status(201).json({ quiz });
  } catch (err) {
    res.status(500).json({ message: "Failed to create quiz", error: (err as Error).message });
  }
}

// GET /api/quizzes?courseId= — trainer/admin list (includes correct answers)
export async function listQuizzes(req: AuthRequest, res: Response) {
  const { courseId } = req.query;
  const quizzes = await prisma.quiz.findMany({
    where: courseId ? { courseId: Number(courseId) } : undefined,
    include: { questions: true, course: { select: { id: true, title: true } }, _count: { select: { attempts: true } } },
    orderBy: { id: "desc" },
  });
  res.json({ quizzes });
}

// GET /api/quizzes/me — student list (questions WITHOUT correct answers, plus own attempt if any)
export async function myQuizzes(req: AuthRequest, res: Response) {
  const studentId = req.user!.id;
  const enrollments = await prisma.enrollment.findMany({ where: { studentId }, select: { courseId: true } });
  const courseIds = enrollments.map((e: any) => e.courseId).filter(Boolean) as number[];

  const quizzes = await prisma.quiz.findMany({
    where: { courseId: { in: courseIds } },
    include: {
      course: { select: { id: true, title: true } },
      attempts: { where: { studentId }, take: 1 },
      _count: { select: { questions: true } },
    },
    orderBy: { id: "desc" },
  });

  res.json({
    quizzes: quizzes.map((q: any) => ({ ...q, myAttempt: q.attempts[0] || null, attempts: undefined })),
  });
}

// GET /api/quizzes/:id/take — student starts a quiz: questions without correct answers
export async function getQuizForAttempt(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: { questions: { select: { id: true, question: true, options: true, marks: true } } },
  });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  const existing = await prisma.quizAttempt.findFirst({ where: { quizId: id, studentId: req.user!.id } });
  if (existing) return res.status(409).json({ message: "You have already attempted this quiz", attempt: existing });

  res.json({ quiz });
}

// POST /api/quizzes/:id/submit  { answers: { [questionId]: selectedOptionIndex } } — student, auto-graded
export async function submitQuiz(req: AuthRequest, res: Response) {
  try {
    const quizId = Number(req.params.id);
    const { answers } = req.body;
    const studentId = req.user!.id;

    const existing = await prisma.quizAttempt.findFirst({ where: { quizId, studentId } });
    if (existing) return res.status(409).json({ message: "You have already attempted this quiz" });

    const questions = await prisma.quizQuestion.findMany({ where: { quizId } });
    let score = 0;
    for (const q of questions) {
      const selected = answers?.[q.id];
      if (selected !== undefined && Number(selected) === q.correctOption) score += q.marks;
    }

    const attempt = await prisma.quizAttempt.create({
      data: { quizId, studentId, score, answers: answers || {} },
    });

    res.status(201).json({ attempt, totalMarks: questions.reduce((s: number, q: any) => s + q.marks, 0) });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit quiz", error: (err as Error).message });
  }
}

// GET /api/quizzes/:id/leaderboard — top scores for a quiz
export async function quizLeaderboard(req: AuthRequest, res: Response) {
  const quizId = Number(req.params.id);
  const attempts = await prisma.quizAttempt.findMany({
    where: { quizId },
    include: { student: { select: { id: true, name: true, avatar: true } } },
    orderBy: [{ score: "desc" }, { attemptedAt: "asc" }],
    take: 20,
  });
  res.json({ leaderboard: attempts });
}

// DELETE /api/quizzes/:id — trainer/admin
export async function deleteQuiz(req: AuthRequest, res: Response) {
  await prisma.quiz.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Quiz deleted" });
}
