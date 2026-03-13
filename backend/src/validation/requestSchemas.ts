import { z } from "zod";

export const createRequestSchema = z.object({
  senderName: z.string().min(2).max(120),
  senderContact: z.string().min(3).max(30),
  receiverName: z.string().min(2).max(120),
  receiverContact: z.string().min(3).max(30),
  pickupAddress: z.string().min(5).max(255),
  dropoffAddress: z.string().min(5).max(255),
  packageType: z.string().min(2).max(80),
  packageDescription: z.string().min(3).max(500),
  declaredValue: z.coerce.number().min(0).max(999999999),
  deliveryDate: z.coerce.date(),
  paymentMethod: z.string().min(2).max(50),
  specialInstructions: z.string().max(500).optional().nullable()
});

export const updateRequestSchema = createRequestSchema.partial();

export const updateStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
    "IN_PROCESS",
    "COMPLETED"
  ])
});

