import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";
import { updateStatusSchema } from "../validation/requestSchemas.js";

export async function adminStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const [total, pending, suspicious, completed] = await Promise.all([
      prisma.deliveryRequest.count(),
      prisma.deliveryRequest.count({ where: { status: "PENDING" } }),
      prisma.deliveryRequest.count({ where: { isSuspicious: true } }),
      prisma.deliveryRequest.count({ where: { status: "COMPLETED" } })
    ]);
    res.json({ stats: { total, pending, suspicious, completed } });
  } catch (e) {
    next(e);
  }
}

export async function listAllRequests(req: Request, res: Response, next: NextFunction) {
  try {
    const q = String(req.query.q || "").trim();
    const status = String(req.query.status || "").trim();
    const suspicious = String(req.query.suspicious || "").trim();

    const where: any = {};
    if (status) where.status = status;
    if (suspicious === "true") where.isSuspicious = true;
    if (suspicious === "false") where.isSuspicious = false;
    if (q) {
      where.OR = [
        { senderName: { contains: q } },
        { receiverName: { contains: q } },
        { pickupAddress: { contains: q } },
        { dropoffAddress: { contains: q } },
        { packageDescription: { contains: q } }
      ];
    }

    const items = await prisma.deliveryRequest.findMany({
      where,
      include: { user: { select: { id: true, fullName: true, email: true } }, suspiciousLogs: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ requests: items });
  } catch (e) {
    next(e);
  }
}

export async function getRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const item = await prisma.deliveryRequest.findUnique({
      where: { id },
      include: { user: { select: { id: true, fullName: true, email: true } }, suspiciousLogs: true }
    });
    if (!item) throw new HttpError(404, "Request not found");
    res.json({ request: item });
  } catch (e) {
    next(e);
  }
}

export async function updateRequestStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const input = updateStatusSchema.parse(req.body);
    const updated = await prisma.deliveryRequest.update({
      where: { id },
      data: { status: input.status }
    });
    res.json({ request: updated });
  } catch (e) {
    next(e);
  }
}

export async function deleteRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    await prisma.deliveryRequest.delete({ where: { id } });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

export async function listUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, fullName: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ users });
  } catch (e) {
    next(e);
  }
}

export async function setUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const role = String(req.body?.role || "");
    if (!["USER", "ADMIN"].includes(role)) throw new HttpError(400, "Invalid role");

    const updated = await prisma.user.update({
      where: { id },
      data: { role: role as any },
      select: { id: true, fullName: true, email: true, role: true }
    });
    res.json({ user: updated });
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

