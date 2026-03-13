export type Role = "USER" | "ADMIN";

export type User = {
  id: number;
  fullName: string;
  email: string;
  role: Role;
};

export type RequestStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "IN_PROCESS"
  | "COMPLETED";

export type DeliveryRequest = {
  id: number;
  userId: number;
  senderName: string;
  senderContact: string;
  receiverName: string;
  receiverContact: string;
  pickupAddress: string;
  dropoffAddress: string;
  packageType: string;
  packageDescription: string;
  declaredValue: string; // Prisma Decimal serialized
  deliveryDate: string;
  paymentMethod: string;
  specialInstructions?: string | null;
  status: RequestStatus;
  riskScore: number;
  isSuspicious: boolean;
  suspiciousReasons?: string[] | null;
  createdAt: string;
  updatedAt: string;
};

