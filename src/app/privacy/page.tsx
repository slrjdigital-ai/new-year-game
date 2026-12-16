import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OFFER_CONFIG } from "@/lib/offerConfig";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6 text-sm text-slate-300">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-gold-shimmer">
          Privacy Policy
        </h1>
        <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-4 leading-relaxed">
          <p>
            <strong>1. Information We Collect:</strong> When you claim your golden ticket on SLRJ Digital, we collect your name, WhatsApp number, business type, and city solely to issue your offer code and reach out for your free website consultation.
          </p>
          <p>
            <strong>2. How We Use Your Details:</strong> Your contact details are used only by the SLRJ Digital team to discuss your website, UI/UX, AI, or support requirements. We never sell, rent, or trade your personal or business information to third parties.
          </p>
          <p>
            <strong>3. Analytics &amp; Click Tracking:</strong> We record basic, non-intrusive form submission and WhatsApp button click counts to understand how visitors use this offer page and improve our service.
          </p>
          <p>
            <strong>4. Data Removal Requests:</strong> You may request deletion or correction of your details at any time by messaging us on WhatsApp at {OFFER_CONFIG.whatsappDisplay} or emailing slrj.digital@gmail.com.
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
