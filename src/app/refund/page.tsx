import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OFFER_CONFIG } from "@/lib/offerConfig";

export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm text-slate-300">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-gold-shimmer">
          Refund Policy
        </h1>
        <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-4 leading-relaxed">
          <p>
            <strong>1. Free Offer Claim &amp; Consultation:</strong> Claiming the New Year 2027 golden ticket and booking your initial consultation are completely free, so no payment is collected on this website.
          </p>
          <p>
            <strong>2. Project Milestone Payments:</strong> If you choose to start a website, UI/UX, AI, or maintenance project with SLRJ Digital after your free consultation, milestone payments are agreed upon in writing before work begins.
          </p>
          <p>
            <strong>3. Cancellation &amp; Refunds:</strong> If a project is cancelled before design or development work begins, any advance paid (excluding third-party domain, hosting, or license purchases already made on your behalf) is eligible for a full refund within 7 business days. Once milestone work has started, refunds are prorated based on completed deliverables.
          </p>
          <p>
            <strong>4. Support:</strong> For any billing or refund questions, contact us directly on WhatsApp at {OFFER_CONFIG.whatsappDisplay} or email slrj.digital@gmail.com.
          </p>
        </div>
        <Link href="/" className="btn-glass inline-flex rounded-xl px-5 py-2.5 text-xs font-semibold">
          ← Back to Offer Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
