import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OFFER_CONFIG } from "@/lib/offerConfig";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm text-slate-300">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-gold-shimmer">
          Terms &amp; Conditions
        </h1>
        <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-4 leading-relaxed">
          <p>
            <strong>1. New Year 2027 Launch Offers:</strong> SLRJ Digital offers three New Year launch packages: 1st Gold Launch (50% off website development + 3 months free maintenance), 2nd Silver Growth (35% off + 2 months free maintenance), and 3rd Bronze Start (25% off + 1 month free maintenance). Base price starts at ₹{OFFER_CONFIG.startingPriceInr}.
          </p>
          <p>
            <strong>2. Unique Ticket Numbers &amp; Draw Schedule:</strong> Participants register for free between {OFFER_CONFIG.registrationWindowDisplay} and receive a ticket with a unique number. On {OFFER_CONFIG.drawDateDisplay}, 3 random ticket numbers are drawn for 1st, 2nd, and 3rd places, and winners are announced on {OFFER_CONFIG.announcementDisplay}. After declaring winners, the SLRJ Digital team contacts them by call and email; if interested, we proceed to collaborate on their business website.
          </p>
          <p>
            <strong>3. Included &amp; Extra Items:</strong> Website development includes custom mobile-first design and development, responsive layout, WhatsApp and lead form integration, basic on-page SEO, SSL/deployment setup, and free maintenance for the duration of your tier. Domain, hosting, paid software licences, and third-party API/payment fees are extra.
          </p>
          <p>
            <strong>4. Project Timelines &amp; Communication:</strong> Delivery timelines depend on timely sharing of business content, logo/images, and feedback. All project milestones and final pricing are confirmed in writing before work begins.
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
