import { prisma } from "../lib/prisma.js";

export type RiskResult = {
  riskScore: number; // 0-100
  isSuspicious: boolean;
  suspiciousReasons: string[];
};

/**
 * Practical, explainable "AI-like" rules engine.
 *
 * Why rules (for a capstone):
 * - Transparent: you can defend each signal and its weight.
 * - Deterministic: same input -> same result (easy to test).
 * - Upgradable: replace/add rules later when you have real data.
 */
const suspiciousKeywords = [
  "drugs",
  "weapon",
  "gun",
  "ammo",
  "explosive",
  "bomb",
  "cash",
  "gold",
  "contraband",
  "fake id",
  "passport",
  "do not open",
  "no questions",
  "deliver at midnight",
  "secret"
];

function normalize(s: string) {
  return (s || "").toLowerCase().trim();
}

function looksLikePhone(contact: string) {
  const c = normalize(contact);
  // Accept: +63xxxxxxxxxx, 09xxxxxxxxx, 10-15 digits
  const digits = c.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  // Reject obviously fake patterns
  if (/^(0)\1+$/.test(digits) || /^(1)\1+$/.test(digits) || /^(9)\1+$/.test(digits)) return false;
  return true;
}

function hasUnusualAddress(address: string) {
  const a = normalize(address);
  if (a === "n/a" || a === "na" || a === "none" || a === "unknown") return true;
  if (a.length < 8) return true;
  // overly vague
  const vague = ["near", "beside", "behind", "river", "tree", "back door", "secret"];
  if (vague.some((v) => a.includes(v))) return true;
  return false;
}

function keywordHits(text: string) {
  const t = normalize(text);
  return suspiciousKeywords.filter((k) => t.includes(k));
}

export async function computeRiskForRequest(input: {
  userId: number;
  senderName: string;
  senderContact: string;
  receiverName: string;
  receiverContact: string;
  pickupAddress: string;
  dropoffAddress: string;
  packageDescription: string;
  declaredValue: number;
  specialInstructions?: string | null;
}) : Promise<RiskResult> {
  let score = 0;
  const reasons: string[] = [];

  // 1) very high declared value
  if (input.declaredValue >= 100_000) {
    score += 35;
    reasons.push("Very high declared value");
  } else if (input.declaredValue >= 50_000) {
    score += 20;
    reasons.push("High declared value");
  }

  // 2) contact details quality
  const senderOk = looksLikePhone(input.senderContact);
  const receiverOk = looksLikePhone(input.receiverContact);
  if (!senderOk || !receiverOk) {
    score += 20;
    reasons.push("Invalid or suspicious contact details");
  }

  // 3) suspicious keywords
  const hits = [
    ...keywordHits(input.packageDescription),
    ...keywordHits(input.specialInstructions || "")
  ];
  if (hits.length > 0) {
    score += Math.min(30, 10 + hits.length * 5);
    reasons.push("Suspicious keywords in description/instructions");
  }

  // 4) unusual addresses
  if (hasUnusualAddress(input.pickupAddress) || hasUnusualAddress(input.dropoffAddress)) {
    score += 15;
    reasons.push("Unusual address pattern");
  }

  // 5) inconsistent sender/receiver
  if (normalize(input.senderName) === normalize(input.receiverName)) {
    score += 10;
    reasons.push("Sender and receiver names are identical");
  }
  if (normalize(input.senderContact) === normalize(input.receiverContact)) {
    score += 10;
    reasons.push("Sender and receiver contacts are identical");
  }

  // 6) duplicate submissions in short time (same addresses + description)
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const dupCount = await prisma.deliveryRequest.count({
    where: {
      userId: input.userId,
      createdAt: { gte: tenMinutesAgo },
      pickupAddress: input.pickupAddress,
      dropoffAddress: input.dropoffAddress,
      packageDescription: input.packageDescription
    }
  });
  if (dupCount >= 1) {
    score += 20;
    reasons.push("Duplicate request submitted in a short time");
  }

  // 7) too many requests from same user in short time
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await prisma.deliveryRequest.count({
    where: { userId: input.userId, createdAt: { gte: oneHourAgo } }
  });
  if (recentCount >= 5) {
    score += 25;
    reasons.push("Too many requests submitted within 1 hour");
  } else if (recentCount >= 3) {
    score += 10;
    reasons.push("Multiple requests submitted within 1 hour");
  }

  score = Math.max(0, Math.min(100, score));
  // Flag if risk is high OR multiple independent warning signs exist.
  const isSuspicious = score >= 50 || reasons.length >= 2;

  return { riskScore: score, isSuspicious, suspiciousReasons: reasons };
}

