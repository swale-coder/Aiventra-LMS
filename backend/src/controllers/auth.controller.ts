import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { sendMail, verificationEmail, resetPasswordEmail } from "../utils/mailer";

function clientUrl() {
  return process.env.CLIENT_URL || "http://localhost:3000";
}

function signToken(user: { id: number; role: string; email: string }) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any }
  );
}

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString("hex");
    // Public registration always creates a STUDENT account.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        phone,
        role: "STUDENT",
        verifyToken,
        verifyTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    sendMail(
      user.email,
      "Verify your IWAY LMS account",
      verificationEmail(user.name, `${clientUrl()}/verify-email/${verifyToken}`)
    ).catch((e) => console.error("verification email failed:", e.message));

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed", error: (err as Error).message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: (err as Error).message });
  }
}

export async function me(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true, name: true, email: true, role: true, avatar: true, phone: true, bio: true,
      designation: true, emailVerified: true,
    },
  });
  res.json({ user });
}

// GET /api/auth/verify-email/:token
export async function verifyEmail(req: Request, res: Response) {
  const { token } = req.params;
  const user = await prisma.user.findFirst({ where: { verifyToken: token } });
  if (!user || !user.verifyTokenExpiry || user.verifyTokenExpiry < new Date()) {
    return res.status(400).json({ message: "This verification link is invalid or has expired." });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, verifyToken: null, verifyTokenExpiry: null },
  });
  res.json({ message: "Email verified successfully. You can now log in." });
}

// POST /api/auth/resend-verification  { email }
export async function resendVerification(req: Request, res: Response) {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Always respond with the same message, whether or not the account exists — avoids leaking
  // which emails are registered.
  if (user && !user.emailVerified) {
    const verifyToken = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: { verifyToken, verifyTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    });
    sendMail(user.email, "Verify your IWAY LMS account", verificationEmail(user.name, `${clientUrl()}/verify-email/${verifyToken}`)).catch(() => {});
  }
  res.json({ message: "If that account exists and isn't verified yet, a new verification email has been sent." });
}

// POST /api/auth/forgot-password  { email }
export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const resetToken = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000) },
    });
    sendMail(user.email, "Reset your IWAY LMS password", resetPasswordEmail(user.name, `${clientUrl()}/reset-password/${resetToken}`)).catch(() => {});
  }
  res.json({ message: "If that email is registered, a password reset link has been sent." });
}

// POST /api/auth/reset-password/:token  { password }
export async function resetPassword(req: Request, res: Response) {
  const { token } = req.params;
  const { password } = req.body;
  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }
  const user = await prisma.user.findFirst({ where: { resetToken: token } });
  if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
    return res.status(400).json({ message: "This reset link is invalid or has expired." });
  }
  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetToken: null, resetTokenExpiry: null },
  });
  res.json({ message: "Password reset successfully. You can now log in." });
}

// PATCH /api/auth/change-password  { currentPassword, newPassword }
export async function changePassword(req: AuthRequest, res: Response) {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "New password must be at least 6 characters." });
  }
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return res.status(404).json({ message: "User not found" });
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) return res.status(401).json({ message: "Current password is incorrect" });
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });
  res.json({ message: "Password updated successfully" });
}
