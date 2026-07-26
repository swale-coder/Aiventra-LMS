import { Response } from "express";
import slugify from "slugify";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

export async function listInternships(req: AuthRequest, res: Response) {
  const showAll = req.query.all === "true" && req.user && req.user.role !== "STUDENT";
  const internships = await prisma.internship.findMany({
    where: showAll ? {} : { status: "PUBLISHED" },
    include: { mentor: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ internships });
}

export async function getInternship(req: AuthRequest, res: Response) {
  const internship = await prisma.internship.findUnique({
    where: { slug: req.params.slug },
    include: { mentor: true, tasks: { orderBy: { dayNumber: "asc" } } },
  });
  if (!internship) return res.status(404).json({ message: "Internship not found" });
  res.json({ internship });
}

export async function createInternship(req: AuthRequest, res: Response) {
  try {
    const { title, description, category, thumbnail, duration, price, mentorId } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: "title, description and category are required" });
    }
    const slug = slugify(title, { lower: true, strict: true }) + "-" + Date.now().toString(36);
    const internship = await prisma.internship.create({
      data: {
        title,
        slug,
        description,
        category,
        thumbnail,
        duration,
        price: price ?? 0,
        mentorId: mentorId ? Number(mentorId) : null,
        status: "DRAFT",
      },
    });
    res.status(201).json({ internship });
  } catch (err) {
    res.status(500).json({ message: "Failed to create internship", error: (err as Error).message });
  }
}

export async function updateInternship(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { title, description, category, thumbnail, duration, price, mentorId } = req.body;
    const internship = await prisma.internship.update({
      where: { id },
      data: { title, description, category, thumbnail, duration, price, mentorId: mentorId !== undefined ? Number(mentorId) : undefined },
    });
    res.json({ internship });
  } catch (err) {
    res.status(500).json({ message: "Failed to update internship", error: (err as Error).message });
  }
}

export async function togglePublishInternship(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const existing = await prisma.internship.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ message: "Internship not found" });
  const internship = await prisma.internship.update({
    where: { id },
    data: { status: existing.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" },
  });
  res.json({ internship });
}

export async function deleteInternship(req: AuthRequest, res: Response) {
  try {
    await prisma.internship.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Internship deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete internship", error: (err as Error).message });
  }
}
