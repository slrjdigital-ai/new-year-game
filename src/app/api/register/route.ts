import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, normalizePhone, sanitizeText } from "@/lib/security";
import { formatCouponNumber } from "@/lib/luckydraw";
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
  razorpayOrderId: z.string().min(5, "Missing Razorpay order ID"),
  razorpayPaymentId: z.string().min(5, "Missing Razorpay payment ID"),
  razorpaySignature: z.string().min(10, "Missing Razorpay payment signature"),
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

    // Verify Razorpay ₹11 payment signature
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay payment gateway is not configured." },
        { status: 503 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(data.razorpaySignature, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json(
        { error: "Payment signature verification failed. Please contact support if charged." },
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

    const latestCoupon = await prisma.coupon.findFirst({
      orderBy: { couponNumber: "desc" },
      select: { couponNumber: true },
    });

    const lastSeqMatch = latestCoupon?.couponNumber?.match(/(\d+)$/);
    const seq = lastSeqMatch ? Number(lastSeqMatch[1]) + 1 : 1;

    let createdPlayer: {
      id: string;
      fullName: string;
      city: string;
    };

    try {
      createdPlayer = await prisma.player.create({
        data: {
          fullName: sanitizeText(data.fullName, 120),
          phone: cleanPhone,
          email: cleanEmail,
          city: sanitizeText(data.city, 100),
          acceptedTerms: true,
          razorpayOrderId: data.razorpayOrderId,
          razorpayPaymentId: data.razorpayPaymentId,
          amountPaid: 11,
        },
        select: {
          id: true,
          fullName: true,
          city: true,
        },
      });
    } catch (err: unknown) {
      const prismaErr = err as { code?: string; meta?: { target?: string[] } };
      if (prismaErr?.code === "P2002") {
        const targets = prismaErr.meta?.target || [];
        if (targets.includes("phone")) {
          return NextResponse.json(
            { error: "This WhatsApp number is already registered. Use 'Check My Coupon' to view your ticket." },
            { status: 409 }
          );
        }
        return NextResponse.json(
          { error: "This email address is already registered. Only one entry per person is allowed." },
          { status: 409 }
        );
      }
      throw err;
    }

    let couponCreated = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      const couponNumber = formatCouponNumber(seq + attempt);
      try {
        await prisma.coupon.create({
          data: {
            couponNumber,
            playerId: createdPlayer.id,
            shareCount: 0,
            isUnlocked: false,
            status: "ACTIVE",
          },
        });
        couponCreated = true;
        break;
      } catch (err: unknown) {
        const prismaErr = err as { code?: string };
        if (prismaErr?.code === "P2002") {
          continue;
        }
        await prisma.player.delete({ where: { id: createdPlayer.id } }).catch(() => {});
        throw err;
      }
    }

    if (!couponCreated) {
      await prisma.player.delete({ where: { id: createdPlayer.id } }).catch(() => {});
      return NextResponse.json(
        { error: "Could not allocate a unique coupon number. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        playerId: createdPlayer.id,
        fullName: createdPlayer.fullName,
        city: createdPlayer.city,
        drawDate: campaign.drawDate,
        campaignName: campaign.campaignName,
        shareCount: 0,
        shareTarget: 5,
        isUnlocked: false,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    const e = err as { code?: string; message?: string };
    const safeCode = e?.code ? ` [${e.code}]` : "";
    const safeMsg = e?.message
      ? ` ${e.message.replace(/postgres(ql)?:\/\/\S+/gi, "[db]").slice(0, 120)}`
      : "";
    return NextResponse.json(
      { error: `Registration failed${safeCode}.${safeMsg}` },
      { status: 500 }
    );
  }
}
