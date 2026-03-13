import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";
import { signToken } from "../lib/jwt.js";
import { loginSchema, registerSchema } from "../validation/authSchemas.js";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new HttpError(409, "Email already registered");

    const hashed = await bcrypt.hash(input.password, 10);
    const user = await prisma.user.create({
      data: { fullName: input.fullName, email: input.email, password: hashed }
    });

    await prisma.activityLog.create({
      data: { userId: user.id, action: "USER_REGISTERED", metadata: { email: user.email } }
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.status(201).json({
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw new HttpError(401, "Invalid email or password");

    const ok = await bcrypt.compare(input.password, user.password);
    if (!ok) throw new HttpError(401, "Invalid email or password");

    await prisma.activityLog.create({
      data: { userId: user.id, action: "USER_LOGIN", metadata: { email: user.email } }
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.json({
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (e) {
    next(e);
  }
}

