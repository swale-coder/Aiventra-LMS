import { Response } from "express";
import slugify from "slugify";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

const courseInclude = {
  category: true,
  instructor: { select: { id: true, name: true, avatar: true, bio: true, designation: true } },
};

// Finds a category by name, creating it if it doesn't exist yet (lets admins type a free-text category).
async function resolveCategoryId(categoryId?: string | number, categoryName?: string): Promise<number | null> {
  if (categoryId) return Number(categoryId);
  if (categoryName && categoryName.trim()) {
    const slug = slugify(categoryName, { lower: true, strict: true });
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: categoryName.trim(), slug },
    });
    return category.id;
  }
  return null;
}

// GET /api/courses  (public — published only, unless a logged-in admin/trainer requests ?all=true)
export async function listCourses(req: AuthRequest, res: Response) {
  const showAll = req.query.all === "true" && req.user && req.user.role !== "STUDENT";
  const courses = await prisma.course.findMany({
    where: showAll ? {} : { status: "PUBLISHED" },
    include: courseInclude,
    orderBy: { createdAt: "desc" },
  });
  res.json({ courses });
}

// GET /api/courses/:slug — public detail page (includes full curriculum/content, recordings, live classes)
export async function getCourse(req: AuthRequest, res: Response) {
  const course = await prisma.course.findUnique({
    where: { slug: req.params.slug },
    include: {
      ...courseInclude,
      modules: { include: { items: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } },
      recordings: { orderBy: { order: "asc" } },
      assignments: true,
      liveClasses: { orderBy: { scheduledAt: "asc" } },
    },
  });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json({ course });
}

// GET /api/courses/id/:id — admin/trainer lookup by numeric id (used by the admin content/curriculum editor)
export async function getCourseById(req: AuthRequest, res: Response) {
  const course = await prisma.course.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      ...courseInclude,
      modules: { include: { items: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } },
    },
  });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json({ course });
}

// POST /api/courses  (admin only)
export async function createCourse(req: AuthRequest, res: Response) {
  try {
    const { title, description, thumbnail, duration, price, categoryId, categoryName, instructorId, learningOutcomes, syllabusUrl } = req.body;
    if (!title || !description) return res.status(400).json({ message: "title and description are required" });

    const resolvedCategoryId = await resolveCategoryId(categoryId, categoryName);
    const slug = slugify(title, { lower: true, strict: true }) + "-" + Date.now().toString(36);
    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        thumbnail,
        duration,
        price: price ?? 0,
        categoryId: resolvedCategoryId,
        instructorId: instructorId ? Number(instructorId) : null,
        learningOutcomes: learningOutcomes ?? [],
        syllabusUrl,
        status: "DRAFT",
      },
      include: courseInclude,
    });
    res.status(201).json({ course });
  } catch (err) {
    res.status(500).json({ message: "Failed to create course", error: (err as Error).message });
  }
}

// PUT /api/courses/:id  (admin only)
export async function updateCourse(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { title, description, thumbnail, duration, price, categoryId, categoryName, instructorId, learningOutcomes, syllabusUrl } = req.body;
    const resolvedCategoryId = categoryId !== undefined || categoryName !== undefined ? await resolveCategoryId(categoryId, categoryName) : undefined;

    const course = await prisma.course.update({
      where: { id },
      data: {
        title,
        description,
        thumbnail,
        duration,
        price: price !== undefined ? price : undefined,
        categoryId: resolvedCategoryId,
        instructorId: instructorId !== undefined ? (instructorId ? Number(instructorId) : null) : undefined,
        learningOutcomes,
        syllabusUrl,
      },
      include: courseInclude,
    });
    res.json({ course });
  } catch (err) {
    res.status(500).json({ message: "Failed to update course", error: (err as Error).message });
  }
}

// PATCH /api/courses/:id/publish  (admin only) — toggles DRAFT/PUBLISHED
export async function togglePublish(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ message: "Course not found" });
  const course = await prisma.course.update({
    where: { id },
    data: { status: existing.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" },
  });
  res.json({ course });
}

// DELETE /api/courses/:id  (admin only)
export async function deleteCourse(req: AuthRequest, res: Response) {
  try {
    await prisma.course.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Course deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete course", error: (err as Error).message });
  }
}
