import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/team — public list of trainers/team members
export async function listTeam(req: AuthRequest, res: Response) {
  const team = await prisma.user.findMany({
    where: { role: "TRAINER", isActive: true },
    select: { id: true, name: true, avatar: true, bio: true, designation: true },
  });
  res.json({ team });
}

// GET /api/testimonials — public, featured only
export async function listTestimonials(req: AuthRequest, res: Response) {
  const testimonials = await prisma.testimonial.findMany({ where: { featured: true }, orderBy: { id: "desc" } });
  res.json({ testimonials });
}

// POST /api/testimonials — admin only
export async function createTestimonial(req: AuthRequest, res: Response) {
  try {
    const { studentName, courseName, message, rating, photo } = req.body;
    if (!studentName || !message) return res.status(400).json({ message: "studentName and message are required" });
    const testimonial = await prisma.testimonial.create({
      data: { studentName, courseName, message, rating: rating ?? 5, photo, featured: true },
    });
    res.status(201).json({ testimonial });
  } catch (err) {
    res.status(500).json({ message: "Failed to create testimonial", error: (err as Error).message });
  }
}

// DELETE /api/testimonials/:id — admin only
export async function deleteTestimonial(req: AuthRequest, res: Response) {
  await prisma.testimonial.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Testimonial deleted" });
}

// POST /api/contact — public inquiry form
export async function submitContact(req: AuthRequest, res: Response) {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "name, email and message are required" });
    }
    const entry = await prisma.contactMessage.create({ data: { name, email, phone, subject, message } });
    res.status(201).json({ entry });
  } catch (err) {
    res.status(500).json({ message: "Failed to send message", error: (err as Error).message });
  }
}
