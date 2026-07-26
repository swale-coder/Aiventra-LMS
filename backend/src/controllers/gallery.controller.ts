import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// GET /api/gallery — public, returns albums with items
export async function listAlbums(req: AuthRequest, res: Response) {
  const albums = await prisma.galleryAlbum.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ albums });
}

// POST /api/gallery/albums (admin)
export async function createAlbum(req: AuthRequest, res: Response) {
  const { title, description, coverImage } = req.body;
  const album = await prisma.galleryAlbum.create({ data: { title, description, coverImage } });
  res.status(201).json({ album });
}

// PUT /api/gallery/albums/:id (admin)
export async function updateAlbum(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const { title, description, coverImage } = req.body;
  const album = await prisma.galleryAlbum.update({ where: { id }, data: { title, description, coverImage } });
  res.json({ album });
}

// DELETE /api/gallery/albums/:id (admin)
export async function deleteAlbum(req: AuthRequest, res: Response) {
  await prisma.galleryAlbum.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Album deleted" });
}

// POST /api/gallery/items (admin) — add image/video to an album
export async function addItem(req: AuthRequest, res: Response) {
  const { albumId, type, url, caption } = req.body;
  const item = await prisma.galleryItem.create({
    data: { albumId: Number(albumId), type: type || "IMAGE", url, caption },
  });
  res.status(201).json({ item });
}

// DELETE /api/gallery/items/:id (admin)
export async function deleteItem(req: AuthRequest, res: Response) {
  await prisma.galleryItem.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Item deleted" });
}
