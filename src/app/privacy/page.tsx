import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm text-slate-300">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-gold-shimmer">
          Rules, Terms &amp; Privacy Policy
        </h1>
        <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-4 leading-relaxed">
          <p>
            <strong>1. Eligibility &amp; Entry Fee:</strong> Participation in the SLRJ Digital New Year 2027 Lucky Draw requires a one-time ₹11 entry fee via Razorpay and is open to individuals and business owners. Only one registration per WhatsApp phone number and per email address is allowed.
          </p>
          <p>
            <strong>2. Fair Random Selection:</strong> On or after the published draw date, 3 distinct winning coupon numbers are chosen using a cryptographically secure random generator (`crypto.randomInt`), ensuring every active coupon has an equal chance.
          </p>
          <p>
            <strong>3. Privacy &amp; Data Protection:</strong> We collect your full name, WhatsApp phone number, email, and city solely to issue your coupon, contact winners, and share optional SLRJ Digital updates. On the public Results page, winner names are masked (e.g., &ldquo;Ra*** K.&rdquo;), and phone/email details are never exposed publicly.
          </p>
          <p>
            <strong>4. Prize Terms:</strong> Prizes are non-transferable and not redeemable for cash. Website development/AI/UI-UX prizes exclude third-party domain registration, web hosting, and paid software licenses unless explicitly stated.
          </p>
        </div>
        <Link href="/" className="btn-glass inline-flex rounded-xl px-5 py-2.5 text-xs font-semibold">
          ← Back to Lucky Draw Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
