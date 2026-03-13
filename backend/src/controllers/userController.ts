import type { Response, NextFunction } from "express";
import type { AuthedRequest } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";

export async function me(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, email: true, role: true, createdAt: true }
    });
    res.json({ user });
  } catch (e) {
    next(e);
  }
}

