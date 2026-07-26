import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/search?q=... — Admin/Trainer get courses + students + trainers; scoped to what they can see.
export async function globalSearch(req: AuthRequest, res: Response) {
  const q = String(req.query.q || "").trim();
  if (!q || q.length < 2) return res.json({ courses: [], students: [], trainers: [] });

  const isAdmin = req.user!.role === "SUPER_ADMIN";
  const isTrainer = req.user!.role === "TRAINER";

  const [courses, students, trainers] = await Promise.all([
    prisma.course.findMany({
      where: { title: { contains: q } },
      select: { id: true, title: true, slug: true, thumbnail: true },
      take: 8,
    }),
    isAdmin || isTrainer
      ? prisma.user.findMany({
          where: { role: "STUDENT", OR: [{ name: { contains: q } }, { email: { contains: q } }] },
          select: { id: true, name: true, email: true, avatar: true },
          take: 8,
        })
      : Promise.resolve([]),
    isAdmin
      ? prisma.user.findMany({
          where: { role: "TRAINER", OR: [{ name: { contains: q } }, { email: { contains: q } }] },
          select: { id: true, name: true, email: true, avatar: true, designation: true },
          take: 8,
        })
      : Promise.resolve([]),
  ]);

  res.json({ courses, students, trainers });
}
