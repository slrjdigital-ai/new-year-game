import Link from "next/link";
import { Globe, Mail, MessageCircle, Share2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 bg-[#080D1C]/95 px-4 py-12 sm:px-6">
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#A63DFF]/70 to-transparent" />

      <div className="mx-auto max-w-6xl grid gap-8 sm:grid-cols-3 text-xs text-[#B8C0D2]">
        <div>
          <div className="inline-flex rounded-2xl border border-yellow-400/35 bg-[#080D1C]/90 px-3.5 py-2 shadow-[0_0_22px_rgba(255,215,0,0.18)] mb-3">
            <img
              src="/slrj-logo.png"
              alt="SLRJ Digital"
              className="h-10 w-auto object-contain drop-shadow-[0_0_10px_rgba(192,132,252,0.35)]"
            />
          </div>
          <p className="font-mono text-[11px] text-[#C084FC] mb-1.5">Learn. Build. Grow.</p>
          <p className="leading-relaxed text-slate-400">
            Website Development, Website Maintenance &amp; Support, UI/UX Design, and AI Solutions.
          </p>
          <a
            href="https://slrjdigital.in"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-[#367DF5] hover:underline"
          >
            <Globe className="h-3.5 w-3.5" />
            slrjdigital.in →
          </a>
        </div>

        <div>
          <div className="font-mono text-white font-semibold uppercase tracking-wider mb-3">
            Campaign Navigation
          </div>
          <ul className="space-y-2 text-slate-400">
            <li><Link href="/#register" className="hover:text-[#C084FC] transition">Register for Lucky Draw</Link></li>
            <li><Link href="/check-coupon" className="hover:text-[#C084FC] transition">Check My Coupon</Link></li>
            <li><Link href="/results" className="hover:text-[#C084FC] transition">Draw Results</Link></li>
            <li><Link href="/privacy" className="hover:text-[#C084FC] transition">Privacy Policy &amp; Terms</Link></li>
          </ul>
        </div>

        <div>
          <div className="font-mono text-white font-semibold uppercase tracking-wider mb-3">
            Connect With SLRJ Digital
          </div>
          <div className="flex items-center gap-3 mb-4">
            {[
              { icon: Globe, href: "https://slrjdigital.in", label: "Website" },
              { icon: MessageCircle, href: "https://wa.me/", label: "WhatsApp" },
              { icon: Share2, href: "https://slrjdigital.in", label: "Social" },
              { icon: Mail, href: "mailto:hello@slrjdigital.in", label: "Email" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/30 bg-white/5 text-[#C084FC] transition-transform hover:-translate-y-1.5 hover:border-[#A63DFF] hover:bg-purple-500/20"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
          <p className="text-slate-400">hello@slrjdigital.in</p>
          <p className="mt-1 text-[11px] text-slate-500">© 2027 SLRJ Digital. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
