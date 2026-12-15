import { prisma } from "./prisma";
import { hashPassword } from "./auth";
import { formatCouponNumber } from "./luckydraw";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error("Seed error:", err);
    });
  }
  return seedPromise;
}

async function runSeed() {
  const existingConfig = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
  if (!existingConfig) {
    await prisma.campaignConfig.create({
      data: {
        id: "default",
        campaignName: "SLRJ Digital New Year 2027 Lucky Draw",
        tagline:
          "Celebrate 2027 with SLRJ Digital — Win Custom Websites, UI/UX Redesigns & AI Growth Solutions.",
        startDate: new Date("2026-12-01T00:00:00.000Z"),
        drawDate: new Date("2027-01-01T18:00:00.000Z"),
        prizeFirst: "100% Free Custom Business Website + 3 Months Support",
        prizeSecond: "50% OFF Website Development or AI Automation Setup",
        prizeThird: "Free UI/UX Audit & High-Converting Landing Page Design",
        registrationsOpen: true,
        drawCompleted: false,
        resultsPublished: false,
      },
    });
  }

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@slrjdigital.com";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "SlrjAdmin!2027";
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: "SLRJ Campaign Admin",
        passwordHash: await hashPassword(adminPassword),
        role: "SUPER_ADMIN",
      },
    });
  }

  // Seed 12 realistic sample players & coupons if empty (for testing & dashboard charts)
  const playerCount = await prisma.player.count();
  if (playerCount === 0) {
    const samplePlayers = [
      { fullName: "Rahul Kulkarni", phone: "+919820110001", email: "rahul.k@example.com", city: "Mumbai", daysAgo: 5 },
      { fullName: "Priya Nair", phone: "+919820110002", email: "priya.n@example.com", city: "Bengaluru", daysAgo: 5 },
      { fullName: "Amitabh Sharma", phone: "+919820110003", email: "amitabh.s@example.com", city: "Delhi", daysAgo: 4 },
      { fullName: "Sneha Patel", phone: "+919820110004", email: "sneha.p@example.com", city: "Ahmedabad", daysAgo: 4 },
      { fullName: "Vikram Desai", phone: "+919820110005", email: "vikram.d@example.com", city: "Pune", daysAgo: 3 },
      { fullName: "Ananya Iyer", phone: "+919820110006", email: "ananya.i@example.com", city: "Chennai", daysAgo: 3 },
      { fullName: "Rohan Verma", phone: "+919820110007", email: "rohan.v@example.com", city: "Mumbai", daysAgo: 2 },
      { fullName: "Meera Joshi", phone: "+919820110008", email: "meera.j@example.com", city: "Pune", daysAgo: 2 },
      { fullName: "Karan Malhotra", phone: "+919820110009", email: "karan.m@example.com", city: "Delhi", daysAgo: 1 },
      { fullName: "Divya Menon", phone: "+919820110010", email: "divya.m@example.com", city: "Kochi", daysAgo: 1 },
      { fullName: "Siddharth Rao", phone: "+919820110011", email: "siddharth.r@example.com", city: "Hyderabad", daysAgo: 0 },
      { fullName: "Neha Kapoor", phone: "+919820110012", email: "neha.k@example.com", city: "Bengaluru", daysAgo: 0 },
    ];

    for (let i = 0; i < samplePlayers.length; i++) {
      const s = samplePlayers[i];
      const createdAt = new Date(Date.now() - s.daysAgo * 86400000);
      const p = await prisma.player.create({
        data: {
          fullName: s.fullName,
          phone: s.phone,
          email: s.email,
          city: s.city,
          acceptedTerms: true,
          createdAt,
        },
      });
      await prisma.coupon.create({
        data: {
          couponNumber: formatCouponNumber(i + 1),
          playerId: p.id,
          status: "ACTIVE",
          createdAt,
        },
      });
    }
  }
}
