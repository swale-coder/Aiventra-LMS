import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";

// POST /api/corporate-leads — public inquiry form submission
export async function submitLead(req: AuthRequest, res: Response) {
  try {
    const { companyName, contactName, email, phone, trainingType, message } = req.body;
    if (!companyName || !contactName || !email) {
      return res.status(400).json({ message: "companyName, contactName and email are required" });
    }
    const lead = await prisma.corporateLead.create({
      data: { companyName, contactName, email, phone, trainingType, message },
    });
    res.status(201).json({ lead });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit inquiry", error: (err as Error).message });
  }
}

// GET /api/corporate-leads (admin only)
export async function listLeads(req: AuthRequest, res: Response) {
  const leads = await prisma.corporateLead.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ leads });
}

// PATCH /api/corporate-leads/:id/status (admin only)
export async function updateLeadStatus(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const { status } = req.body;
  const lead = await prisma.corporateLead.update({ where: { id }, data: { status } });
  res.json({ lead });
}
