import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/notifications — recent notifications for the logged-in user
export async function listNotifications(req: AuthRequest, res: Response) {
  const userId = req.user!.id;
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);
  res.json({ notifications, unreadCount });
}

// PATCH /api/notifications/:id/read
export async function markRead(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  await prisma.notification.updateMany({ where: { id, userId: req.user!.id }, data: { read: true } });
  res.json({ message: "Marked as read" });
}

// PATCH /api/notifications/read-all
export async function markAllRead(req: AuthRequest, res: Response) {
  await prisma.notification.updateMany({ where: { userId: req.user!.id, read: false }, data: { read: true } });
  res.json({ message: "All notifications marked as read" });
}
