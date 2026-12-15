export async function sendCouponEmail(params: {
  to: string;
  fullName: string;
  couponNumber: string;
  campaignName: string;
  drawDate: Date;
}): Promise<{ sent: boolean; provider: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "SLRJ Digital <noreply@slrjdigital.in>";

  if (!apiKey) {
    console.info(
      `[EMAIL MOCK - Set RESEND_API_KEY to send live] To: ${params.to} | Coupon: ${params.couponNumber}`
    );
    return { sent: false, provider: "mock-console" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: `Your Official Lucky Draw Ticket: ${params.couponNumber}`,
        html: `
          <div style="font-family:sans-serif;background:#0a1124;color:#f8fafc;padding:32px;border-radius:16px;">
            <h2 style="color:#facc15;margin:0 0 8px;">${params.campaignName}</h2>
            <p>Hi ${params.fullName},</p>
            <p>Your registration is confirmed! Here is your official lucky draw coupon number:</p>
            <div style="background:#111c38;border:2px dashed #eab308;padding:18px;text-align:center;font-size:24px;font-weight:bold;letter-spacing:2px;color:#fde047;margin:20px 0;">
              ${params.couponNumber}
            </div>
            <p>Draw Date: <strong>${params.drawDate.toUTCString()}</strong></p>
            <p style="font-size:12px;color:#94a3b8;">SLRJ Digital (slrjdigital.in) — Website Development, Maintenance, UI/UX Design &amp; AI Solutions.</p>
          </div>
        `,
      }),
    });
    return { sent: res.ok, provider: "resend" };
  } catch (err) {
    console.error("Resend email error:", err);
    return { sent: false, provider: "resend-error" };
  }
}
