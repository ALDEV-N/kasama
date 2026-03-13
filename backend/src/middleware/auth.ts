import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";
import { verifyToken } from "../lib/jwt.js";

export type AuthedRequest = Request & {
  user?: { id: number; role: "USER" | "ADMIN"; email: string; fullName: string };
};

export async function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  try {
    // Expect: Authorization: Bearer <jwt>
    const auth = req.header("authorization") || "";
    const [, token] = auth.split(" ");
    if (!token) throw new HttpError(401, "Missing bearer token");

    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) throw new HttpError(401, "Invalid token user");

    req.user = { id: user.id, role: user.role, email: user.email, fullName: user.fullName };
    next();
  } catch (e) {
    next(e);
  }
}

export function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, "Unauthorized"));
  if (req.user.role !== "ADMIN") return next(new HttpError(403, "Admin access required"));
  next();
}

