import { prisma } from "./prisma";
import { hashPassword } from "./auth";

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
        drawDate: new Date("2026-12-31T18:30:00.000Z"),
        prizeFirst: "75% Discount on Website Development",
        prizeSecond: "50% Discount on Website Development",
        prizeThird: "25% Discount on Website Development",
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
}
