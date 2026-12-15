import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, normalizePhone, sanitizeText } from "@/lib/security";
import { formatCouponNumber } from "@/lib/luckydraw";
import { sendCouponEmail } from "@/lib/email";
import { ensureSeeded } from "@/lib/seed";

const registerSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name").max(120),
  phone: z
    .string()
    .min(8, "Please enter a valid WhatsApp phone number")
    .max(20)
    .regex(/^[+\d\s()-]{8,20}$/, "Invalid WhatsApp number format"),
  email: z.string().email("Please enter a valid email address").max(160),
  city: z.string().min(2, "Please enter your city").max(100),
  acceptedTerms: z.literal(true, {
    message: "Please accept the terms & conditions to participate",
  }),
  captchaA: z.number().int(),
  captchaB: z.number().int(),
  captchaAnswer: z.number().int(),
  websiteHoneypot: z.string().optional().default(""),
});

export async function POST(req: Request) {
  try {
    await ensureSeeded();

    const ip = getClientIp(req);
    const rate = checkRateLimit(`luckydraw-reg:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Please wait ${rate.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
    if (!campaign || !campaign.registrationsOpen) {
      return NextResponse.json(
        { error: "Registrations for the New Year 2027 Lucky Draw are currently closed." },
        { status: 403 }
      );
    }
    if (campaign.drawCompleted) {
      return NextResponse.json(
        { error: "The lucky draw has already been completed." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form submission" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Spam & Captcha checks
    if (data.websiteHoneypot && data.websiteHoneypot.trim().length > 0) {
      return NextResponse.json({ error: "Spam check failed." }, { status: 400 });
    }
    if (data.captchaA + data.captchaB !== data.captchaAnswer) {
      return NextResponse.json(
        { error: "Security verification answer is incorrect. Please solve the math check." },
        { status: 400 }
      );
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPhone = normalizePhone(data.phone);
    if (cleanPhone.length < 8) {
      return NextResponse.json({ error: "Please enter a valid WhatsApp phone number." }, { status: 400 });
    }

    const existingPhone = await prisma.player.findUnique({ where: { phone: cleanPhone } });
    if (existingPhone) {
      return NextResponse.json(
        { error: "This WhatsApp number is already registered. Use 'Check My Coupon' to view your ticket." },
        { status: 409 }
      );
    }

    const existingEmail = await prisma.player.findUnique({ where: { email: cleanEmail } });
    if (existingEmail) {
      return NextResponse.json(
        { error: "This email address is already registered. Only one entry per person is allowed." },
        { status: 409 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const count = await tx.coupon.count();
      let seq = count + 1;
      let couponNumber = formatCouponNumber(seq);
      while (await tx.coupon.findUnique({ where: { couponNumber } })) {
        seq++;
        couponNumber = formatCouponNumber(seq);
      }

      const player = await tx.player.create({
        data: {
          fullName: sanitizeText(data.fullName, 120),
          phone: cleanPhone,
          email: cleanEmail,
          city: sanitizeText(data.city, 100),
          acceptedTerms: true,
        },
      });

      const coupon = await tx.coupon.create({
        data: {
          couponNumber,
          playerId: player.id,
          status: "ACTIVE",
        },
      });

      return { player, coupon };
    });

    const emailResult = await sendCouponEmail({
      to: result.player.email,
      fullName: result.player.fullName,
      couponNumber: result.coupon.couponNumber,
      campaignName: campaign.campaignName,
      drawDate: campaign.drawDate,
    });

    return NextResponse.json(
      {
        couponNumber: result.coupon.couponNumber,
        fullName: result.player.fullName,
        city: result.player.city,
        drawDate: campaign.drawDate,
        campaignName: campaign.campaignName,
        emailSent: emailResult.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
