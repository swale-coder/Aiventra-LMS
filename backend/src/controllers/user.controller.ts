import { Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/users?role=STUDENT|TRAINER (admin only)
export async function listUsers(req: AuthRequest, res: Response) {
  const role = req.query.role as string | undefined;
  const users = await prisma.user.findMany({
    where: role ? { role: role as any } : {},
    select: { id: true, name: true, email: true, role: true, phone: true, designation: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ users });
}

// POST /api/users (admin only) — create a trainer or another admin
export async function createUser(req: AuthRequest, res: Response) {
  try {
    const { name, email, password, role, designation, bio } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "name, email, password and role are required" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role, designation, bio },
    });
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: "Failed to create user", error: (err as Error).message });
  }
}

// PATCH /api/users/:id/status (admin only) — activate/deactivate
export async function toggleUserStatus(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ message: "User not found" });
  const user = await prisma.user.update({ where: { id }, data: { isActive: !existing.isActive } });
  res.json({ user: { id: user.id, isActive: user.isActive } });
}
