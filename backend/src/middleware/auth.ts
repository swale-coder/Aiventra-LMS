import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  id: number;
  role: "SUPER_ADMIN" | "TRAINER" | "STUDENT";
  email: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

/** Verifies the JWT in the Authorization header and attaches the user to the request. */
export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/** Like `authenticate`, but never blocks the request — just attaches `req.user` if a valid token is present.
 * Use on public routes (e.g. course listing) that behave differently for logged-in admins/trainers. */
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET as string) as AuthPayload;
    } catch {
      // Invalid/expired token on a public route — ignore and continue as a guest.
    }
  }
  next();
}

/** Restricts a route to one or more roles. Use after `authenticate`. */
export function authorize(...roles: AuthPayload["role"][]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }
    next();
  };
}
