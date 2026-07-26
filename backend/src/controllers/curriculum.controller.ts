import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// POST /api/curriculum/modules  { courseId, title }  (admin/trainer)
export async function createModule(req: AuthRequest, res: Response) {
  try {
    const { courseId, title } = req.body;
    if (!courseId || !title) return res.status(400).json({ message: "courseId and title are required" });
    const count = await prisma.courseModule.count({ where: { courseId: Number(courseId) } });
    const module = await prisma.courseModule.create({
      data: { courseId: Number(courseId), title, order: count },
    });
    res.status(201).json({ module });
  } catch (err) {
    res.status(500).json({ message: "Failed to create module", error: (err as Error).message });
  }
}

// DELETE /api/curriculum/modules/:id  (admin/trainer)
export async function deleteModule(req: AuthRequest, res: Response) {
  await prisma.courseModule.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Module deleted" });
}

// POST /api/curriculum/modules/:id/items  { title, type, contentUrl }  (admin/trainer)
export async function addItem(req: AuthRequest, res: Response) {
  try {
    const moduleId = Number(req.params.id);
    const { title, type, contentUrl } = req.body;
    if (!title || !type) return res.status(400).json({ message: "title and type are required" });
    const count = await prisma.curriculumItem.count({ where: { moduleId } });
    const item = await prisma.curriculumItem.create({
      data: { moduleId, title, type, contentUrl, order: count },
    });
    res.status(201).json({ item });
  } catch (err) {
    res.status(500).json({ message: "Failed to add lesson", error: (err as Error).message });
  }
}

// DELETE /api/curriculum/items/:id  (admin/trainer)
export async function deleteItem(req: AuthRequest, res: Response) {
  await prisma.curriculumItem.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Lesson deleted" });
}
