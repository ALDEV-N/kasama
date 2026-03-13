import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const userPassword = await bcrypt.hash("User123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@kasama.local" },
    update: {},
    create: {
      fullName: "System Admin",
      email: "admin@kasama.local",
      password: adminPassword,
      role: "ADMIN"
    }
  });

  const user = await prisma.user.upsert({
    where: { email: "user@kasama.local" },
    update: {},
    create: {
      fullName: "Test User",
      email: "user@kasama.local",
      password: userPassword,
      role: "USER"
    }
  });

  // Normal request
  await prisma.deliveryRequest.create({
    data: {
      userId: user.id,
      senderName: "Juan Dela Cruz",
      senderContact: "+639171234567",
      receiverName: "Maria Santos",
      receiverContact: "+639189876543",
      pickupAddress: "Unit 2, 123 Rizal Ave, Manila",
      dropoffAddress: "456 Bonifacio St, Quezon City",
      packageType: "Documents",
      packageDescription: "Legal papers in envelope",
      declaredValue: "1500.00",
      deliveryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      paymentMethod: "Cash",
      specialInstructions: "Call upon arrival",
      status: "PENDING"
    }
  });

  // Suspicious request (high value + keywords)
  await prisma.deliveryRequest.create({
    data: {
      userId: user.id,
      senderName: "Anon",
      senderContact: "0000",
      receiverName: "Anon",
      receiverContact: "1111",
      pickupAddress: "N/A",
      dropoffAddress: "Unknown location, near the river",
      packageType: "Box",
      packageDescription: "Contains drugs and weapon parts (do not open)",
      declaredValue: "250000.00",
      deliveryDate: new Date(Date.now() + 1000 * 60 * 60 * 24),
      paymentMethod: "Crypto",
      specialInstructions: "Leave at back door, no questions asked",
      status: "UNDER_REVIEW",
      riskScore: 90,
      isSuspicious: true,
      suspiciousReasons: [
        "Very high declared value",
        "Invalid or suspicious contact details",
        "Suspicious keywords in description/instructions",
        "Unusual address pattern"
      ]
    }
  });

  await prisma.activityLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "SEED_INIT",
        metadata: { note: "Seeded admin + sample data" }
      },
      {
        userId: user.id,
        action: "SEED_INIT",
        metadata: { note: "Seeded user + sample requests" }
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

