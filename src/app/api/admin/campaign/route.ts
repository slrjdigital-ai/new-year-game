import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

const patchSchema = z.object({
  campaignName: z.string().min(3).max(150).optional(),
  tagline: z.string().min(3).max(250).optional(),
  startDate: z.string().optional(),
  drawDate: z.string().optional(),
  prizeFirst: z.string().min(2).max(160).optional(),
  prizeSecond: z.string().min(2).max(160).optional(),
  prizeThird: z.string().min(2).max(160).optional(),
  registrationsOpen: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid campaign settings" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.campaignName) data.campaignName = sanitizeText(parsed.data.campaignName, 150);
  if (parsed.data.tagline) data.tagline = sanitizeText(parsed.data.tagline, 250);
  if (parsed.data.startDate) {
    const dt = new Date(parsed.data.startDate);
    if (!isNaN(dt.getTime())) data.startDate = dt;
  }
  if (parsed.data.drawDate) {
    const dt = new Date(parsed.data.drawDate);
    if (!isNaN(dt.getTime())) data.drawDate = dt;
  }
  if (parsed.data.prizeFirst) data.prizeFirst = sanitizeText(parsed.data.prizeFirst, 160);
  if (parsed.data.prizeSecond) data.prizeSecond = sanitizeText(parsed.data.prizeSecond, 160);
  if (parsed.data.prizeThird) data.prizeThird = sanitizeText(parsed.data.prizeThird, 160);
  if (parsed.data.registrationsOpen !== undefined) data.registrationsOpen = parsed.data.registrationsOpen;

  const updated = await prisma.campaignConfig.update({
    where: { id: "default" },
    data,
  });

  await prisma.auditLog.create({
    data: {
      adminId: admin.sub,
      adminEmail: admin.email,
      action: "CAMPAIGN_SETTINGS_UPDATED",
      details: JSON.stringify(data),
    },
  });

  return NextResponse.json({ campaign: updated });
}
