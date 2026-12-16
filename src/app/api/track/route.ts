import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const trackSchema = z.object({
  eventType: z.enum(["form_submit", "whatsapp_click"]),
  label: z.string().max(120).optional().default(""),
  source: z.string().max(120).optional().default(""),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`track:${ip}`, 40, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: true });
    }

    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await prisma.clickEvent.create({
      data: {
        eventType: parsed.data.eventType,
        label: sanitizeText(parsed.data.label, 120),
        source: sanitizeText(parsed.data.source, 120),
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
