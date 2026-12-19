import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, normalizePhone, sanitizeText } from "@/lib/security";
import { formatCouponNumber } from "@/lib/luckydraw";
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { ensureSeeded } from "@/lib/seed";

const leadSchema = z.object({
  fullName: z.string().min(2, "Please enter your name").max(120),
  phone: z
    .string()
    .min(8, "Please enter a valid WhatsApp number")
    .max(20)
    .regex(/^[+\d\s()-]{8,20}$/, "Invalid WhatsApp number format"),
  email: z.string().email("Please enter a valid email address").max(160),
  businessName: z.string().min(2, "Please enter your business name").max(120),
  businessType: z.string().min(2, "Please enter your business type").max(100),
  city: z.string().min(2, "Please enter your city").max(100),
  acceptedTerms: z.literal(true, {
    message: "Please accept the Terms and Privacy Policy to continue",
  }),
  captchaA: z.number().int(),
  captchaB: z.number().int(),
  captchaC: z.number().int().optional().default(0),
  captchaOp: z.enum(["add", "sub", "mul_add", "mul_sub"]),
  captchaAnswer: z.number().int(),
  referredBy: z.string().max(40).optional().default(""),
  websiteHoneypot: z.string().optional().default(""),
});

export async function POST(req: Request) {
  try {
    if (Date.now() >= new Date(OFFER_CONFIG.registrationEndIso).getTime()) {
      return NextResponse.json(
        { error: "Registrations closed after 30 December 2026." },
        { status: 403 }
      );
    }

    await ensureSeeded();

    const ip = getClientIp(req);
    const rate = checkRateLimit(`offer-lead:${ip}`, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Please wait ${rate.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your details and try again." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Hidden honeypot spam check
    if (data.websiteHoneypot && data.websiteHoneypot.trim().length > 0) {
      return NextResponse.json({ error: "Spam check failed." }, { status: 400 });
    }
    let expectedAnswer = 0;
    if (data.captchaOp === "add") {
      expectedAnswer = data.captchaA + data.captchaB;
    } else if (data.captchaOp === "sub") {
      expectedAnswer = data.captchaA - data.captchaB;
    } else if (data.captchaOp === "mul_add") {
      expectedAnswer = data.captchaA * data.captchaB + data.captchaC;
    } else if (data.captchaOp === "mul_sub") {
      expectedAnswer = data.captchaA * data.captchaB - data.captchaC;
    }

    if (expectedAnswer !== data.captchaAnswer) {
      return NextResponse.json(
        { error: "Security check answer is incorrect. Please solve the math question." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizePhone(data.phone);
    if (cleanPhone.length < 8) {
      return NextResponse.json({ error: "Please enter a valid WhatsApp number." }, { status: 400 });
    }

    const cleanName = sanitizeText(data.fullName, 120);
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanBusinessName = sanitizeText(data.businessName, 120);
    const cleanBusiness = sanitizeText(data.businessType, 100);
    const cleanCity = sanitizeText(data.city, 100);

    // If this WhatsApp number already claimed a ticket, return their existing offer code
    const existing = await prisma.player.findUnique({
      where: { phone: cleanPhone },
      include: { coupon: true },
    });

    if (existing && existing.coupon) {
      return NextResponse.json(
        {
          playerId: existing.id,
          fullName: existing.fullName,
          businessType: existing.businessType || cleanBusiness,
          city: existing.city,
          offerCode: existing.coupon.couponNumber,
          validUntil: OFFER_CONFIG.validUntilIso,
          offerName: OFFER_CONFIG.offerName,
          alreadyClaimed: true,
        },
        { status: 200 }
      );
    }

    const existingEmail = await prisma.player.findUnique({
      where: { email: cleanEmail },
      include: { coupon: true },
    });
    if (existingEmail && existingEmail.coupon) {
      return NextResponse.json(
        {
          error: "This email address is already registered. Only one ticket per person is allowed.",
        },
        { status: 409 }
      );
    }

    const latestCoupon = await prisma.coupon.findFirst({
      orderBy: { couponNumber: "desc" },
      select: { couponNumber: true },
    });
    const lastSeqMatch = latestCoupon?.couponNumber?.match(/(\d+)$/);
    const seq = lastSeqMatch ? Number(lastSeqMatch[1]) + 1 : 1;

    // Validate optional referral ticket code
    let validReferredBy: string | null = null;
    const rawRef = data.referredBy.trim().toUpperCase();
    if (rawRef && /^SLRJ-2027-\d+$/.test(rawRef)) {
      const refCoupon = await prisma.coupon.findUnique({
        where: { couponNumber: rawRef },
        include: { player: { select: { phone: true } } },
      });
      if (refCoupon && refCoupon.player.phone !== cleanPhone) {
        validReferredBy = refCoupon.couponNumber;
      }
    }

    const createdPlayer = await prisma.player.create({
      data: {
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        businessName: cleanBusinessName,
        businessType: cleanBusiness,
        city: cleanCity,
        referredBy: validReferredBy,
        acceptedTerms: true,
        amountPaid: 0,
      },
      select: {
        id: true,
        fullName: true,
        businessName: true,
        businessType: true,
        city: true,
      },
    });

    let offerCode = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = formatCouponNumber(seq + attempt);
      try {
        await prisma.coupon.create({
          data: {
            couponNumber: candidate,
            playerId: createdPlayer.id,
            shareCount: 0,
            isUnlocked: true,
            status: "ACTIVE",
          },
        });
        offerCode = candidate;
        break;
      } catch (err: unknown) {
        const prismaErr = err as { code?: string };
        if (prismaErr?.code === "P2002") continue;
        await prisma.player.delete({ where: { id: createdPlayer.id } }).catch(() => {});
        throw err;
      }
    }

    if (!offerCode) {
      await prisma.player.delete({ where: { id: createdPlayer.id } }).catch(() => {});
      return NextResponse.json(
        { error: "Could not generate an offer code. Please try again." },
        { status: 500 }
      );
    }

    // Track form submission event (non-blocking)
    await prisma.clickEvent
      .create({
        data: {
          eventType: "form_submit",
          label: cleanBusiness,
          source: cleanCity,
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        playerId: createdPlayer.id,
        fullName: createdPlayer.fullName,
        businessType: createdPlayer.businessType,
        city: createdPlayer.city,
        offerCode,
        validUntil: OFFER_CONFIG.validUntilIso,
        offerName: OFFER_CONFIG.offerName,
        alreadyClaimed: false,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Lead claim error:", err);
    return NextResponse.json(
      { error: "Could not process your request right now. Please try again or message us on WhatsApp." },
      { status: 500 }
    );
  }
}
