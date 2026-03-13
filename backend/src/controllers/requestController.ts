import type { Response, NextFunction } from "express";
import { Decimal } from "@prisma/client/runtime/library";
import type { AuthedRequest } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";
import {
  createRequestSchema,
  updateRequestSchema
} from "../validation/requestSchemas.js";
import { computeRiskForRequest } from "../services/riskService.js";

export async function createRequest(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const input = createRequestSchema.parse(req.body);

    const risk = await computeRiskForRequest({
      userId,
      senderName: input.senderName,
      senderContact: input.senderContact,
      receiverName: input.receiverName,
      receiverContact: input.receiverContact,
      pickupAddress: input.pickupAddress,
      dropoffAddress: input.dropoffAddress,
      packageDescription: input.packageDescription,
      declaredValue: input.declaredValue,
      specialInstructions: input.specialInstructions ?? null
    });

    const created = await prisma.deliveryRequest.create({
      data: {
        userId,
        senderName: input.senderName,
        senderContact: input.senderContact,
        receiverName: input.receiverName,
        receiverContact: input.receiverContact,
        pickupAddress: input.pickupAddress,
        dropoffAddress: input.dropoffAddress,
        packageType: input.packageType,
        packageDescription: input.packageDescription,
        declaredValue: new Decimal(input.declaredValue),
        deliveryDate: input.deliveryDate,
        paymentMethod: input.paymentMethod,
        specialInstructions: input.specialInstructions ?? null,
        riskScore: risk.riskScore,
        isSuspicious: risk.isSuspicious,
        suspiciousReasons: risk.suspiciousReasons
      }
    });

    if (risk.isSuspicious && risk.suspiciousReasons.length > 0) {
      await prisma.suspiciousLog.createMany({
        data: risk.suspiciousReasons.map((reason) => ({
          requestId: created.id,
          reason,
          score: risk.riskScore
        }))
      });
    }

    await prisma.activityLog.create({
      data: {
        userId,
        action: "REQUEST_CREATED",
        metadata: { requestId: created.id, isSuspicious: created.isSuspicious, riskScore: created.riskScore }
      }
    });

    res.status(201).json({ request: created, risk });
  } catch (e) {
    next(e);
  }
}

export async function listMyRequests(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const items = await prisma.deliveryRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
    res.json({ requests: items });
  } catch (e) {
    next(e);
  }
}

export async function getMyRequest(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const id = Number(req.params.id);
    const item = await prisma.deliveryRequest.findFirst({
      where: { id, userId }
    });
    if (!item) throw new HttpError(404, "Request not found");
    res.json({ request: item });
  } catch (e) {
    next(e);
  }
}

export async function updateMyRequest(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const id = Number(req.params.id);
    const input = updateRequestSchema.parse(req.body);

    const existing = await prisma.deliveryRequest.findFirst({ where: { id, userId } });
    if (!existing) throw new HttpError(404, "Request not found");
    if (existing.status !== "PENDING") {
      throw new HttpError(400, "Only PENDING requests can be edited");
    }

    // If any risk-sensitive fields changed, recompute risk.
    const merged = {
      senderName: input.senderName ?? existing.senderName,
      senderContact: input.senderContact ?? existing.senderContact,
      receiverName: input.receiverName ?? existing.receiverName,
      receiverContact: input.receiverContact ?? existing.receiverContact,
      pickupAddress: input.pickupAddress ?? existing.pickupAddress,
      dropoffAddress: input.dropoffAddress ?? existing.dropoffAddress,
      packageDescription: input.packageDescription ?? existing.packageDescription,
      declaredValue: input.declaredValue ?? Number(existing.declaredValue),
      specialInstructions: (input.specialInstructions ?? existing.specialInstructions) ?? null
    };

    const risk = await computeRiskForRequest({
      userId,
      senderName: merged.senderName,
      senderContact: merged.senderContact,
      receiverName: merged.receiverName,
      receiverContact: merged.receiverContact,
      pickupAddress: merged.pickupAddress,
      dropoffAddress: merged.dropoffAddress,
      packageDescription: merged.packageDescription,
      declaredValue: merged.declaredValue,
      specialInstructions: merged.specialInstructions
    });

    const updated = await prisma.deliveryRequest.update({
      where: { id },
      data: {
        senderName: input.senderName,
        senderContact: input.senderContact,
        receiverName: input.receiverName,
        receiverContact: input.receiverContact,
        pickupAddress: input.pickupAddress,
        dropoffAddress: input.dropoffAddress,
        packageType: input.packageType,
        packageDescription: input.packageDescription,
        declaredValue: input.declaredValue === undefined ? undefined : new Decimal(input.declaredValue),
        deliveryDate: input.deliveryDate,
        paymentMethod: input.paymentMethod,
        specialInstructions: input.specialInstructions ?? undefined,
        riskScore: risk.riskScore,
        isSuspicious: risk.isSuspicious,
        suspiciousReasons: risk.suspiciousReasons
      }
    });

    await prisma.suspiciousLog.deleteMany({ where: { requestId: updated.id } });
    if (risk.isSuspicious && risk.suspiciousReasons.length > 0) {
      await prisma.suspiciousLog.createMany({
        data: risk.suspiciousReasons.map((reason) => ({
          requestId: updated.id,
          reason,
          score: risk.riskScore
        }))
      });
    }

    await prisma.activityLog.create({
      data: {
        userId,
        action: "REQUEST_UPDATED",
        metadata: { requestId: updated.id, isSuspicious: updated.isSuspicious, riskScore: updated.riskScore }
      }
    });

    res.json({ request: updated, risk });
  } catch (e) {
    next(e);
  }
}

export async function deleteMyRequest(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const id = Number(req.params.id);
    const existing = await prisma.deliveryRequest.findFirst({ where: { id, userId } });
    if (!existing) throw new HttpError(404, "Request not found");
    if (existing.status !== "PENDING") {
      throw new HttpError(400, "Only PENDING requests can be deleted");
    }

    await prisma.deliveryRequest.delete({ where: { id } });
    await prisma.activityLog.create({
      data: { userId, action: "REQUEST_DELETED", metadata: { requestId: id } }
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

