import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, normalizePhone, sanitizeText } from "@/lib/security";
import { ensureSeeded } from "@/lib/seed";

export const ENTRY_FEE_INR = 11;
export const ENTRY_FEE_PAISE = 1100;

const orderSchema = z.object({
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
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay payment gateway is not configured yet. Please add Razorpay credentials." },
        { status: 503 }
      );
    }

    await ensureSeeded();

    const ip = getClientIp(req);
    const rate = checkRateLimit(`luckydraw-order:${ip}`, 12, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many payment attempts. Please wait ${rate.retryAfterSeconds}s and try again.` },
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
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form submission" },
        { status: 400 }
      );
    }

    const data = parsed.data;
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
        { error: "This WhatsApp number is already registered. Use 'Check Coupon' to view your ticket." },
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

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: ENTRY_FEE_PAISE,
        currency: "INR",
        receipt: `slrj2027_${Date.now()}`,
        notes: {
          fullName: sanitizeText(data.fullName, 80),
          phone: cleanPhone,
          email: cleanEmail,
          city: sanitizeText(data.city, 60),
        },
      }),
    });

    const orderJson = await rzpRes.json();
    if (!rzpRes.ok || !orderJson?.id) {
      console.error("Razorpay order creation failed:", orderJson);
      return NextResponse.json(
        { error: orderJson?.error?.description || "Could not initiate ₹11 Razorpay payment." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      orderId: orderJson.id,
      amount: orderJson.amount,
      currency: orderJson.currency,
      keyId,
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    return NextResponse.json(
      { error: "Could not start payment. Please try again." },
      { status: 500 }
    );
  }
}
