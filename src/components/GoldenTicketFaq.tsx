"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Gift,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { trackEvent } from "@/lib/track";

export interface GoldenTicketFaqItem {
  id: string;
  question: string;
  answer: string;
  icon: LucideIcon;
  link?: {
    label: string;
    href: string;
  };
}

export const GOLDEN_TICKET_FAQS: GoldenTicketFaqItem[] = [
  {
    id: "cost",
    question: "Is claiming the golden ticket really free?",
    answer:
      "Yes, 100% free. There is no registration fee or payment required to claim your golden ticket and book your consultation.",
    icon: Gift,
  },
  {
    id: "offer-deal",
    question: "What are the New Year 2027 launch offers?",
    answer: `Three launch offers for 3 winners: 1st Gold Launch (50% off + 3 months free maintenance), 2nd Silver Growth (35% off + 2 months free maintenance), and 3rd Bronze Start (25% off + 1 month free maintenance). Base price starts at ₹${OFFER_CONFIG.startingPriceInr}.`,
    icon: Sparkles,
  },
  {
    id: "schedule",
    question: "How does the ticket number draw work?",
    answer: `After registering between ${OFFER_CONFIG.registrationWindowDisplay}, you get a ticket with a unique number. On ${OFFER_CONFIG.drawDateDisplay}, 3 random tickets are selected for 1st, 2nd, and 3rd places, and winners are announced on ${OFFER_CONFIG.announcementDisplay}.`,
    icon: Clock,
  },
  {
    id: "included-excluded",
    question: "What is included and what is extra?",
    answer:
      "Included: custom mobile-first design, responsive layout, WhatsApp & enquiry form, basic SEO, SSL/deployment, and free maintenance per tier. Domain, hosting, paid software licences, and third-party API fees are extra.",
    icon: ShieldCheck,
    link: {
      label: "Read Terms & Conditions",
      href: "/terms",
    },
  },
  {
    id: "region",
    question: "Do you work with businesses in AP & Telangana?",
    answer:
      "Yes! This New Year 2027 offer is tailored for small businesses across Andhra Pradesh and Telangana so you get close, direct support.",
    icon: MapPin,
  },
  {
    id: "after-claim",
    question: "What happens after winners are declared?",
    answer:
      "After declaring the winners on 1 January 2027 at 10:40 AM IST, the SLRJ Digital team will contact them by call and email. If interested, we proceed to collaborate on building their business website.",
    icon: MessageCircle,
  },
];

const WHATSAPP_FAQ_URL = `https://wa.me/${OFFER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
  "Hi SLRJ Digital! I still have a question about the New Year 2027 25% OFF website offer."
)}`;

export function GoldenTicketFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleToggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center space-y-2">
        <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">FAQ</span>
        <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-white">
          Got Questions? We&apos;ve Got Answers
        </h2>
        <p className="text-sm text-slate-300">
          Everything you need to know before claiming your golden ticket.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:auto-rows-fr">
        {GOLDEN_TICKET_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const Icon = item.icon;

          return (
            <motion.div
              key={item.id}
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.2 }
                  : { duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }
              }
              className="group relative h-full [perspective:1200px]"
            >
              {/* 3D Flipper Container */}
              <div
                className={`relative grid grid-cols-1 grid-rows-1 h-full min-h-[185px] w-full transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  prefersReducedMotion
                    ? ""
                    : "[transform-style:preserve-3d] md:group-hover:-translate-y-1 md:group-hover:[transform:translateY(-4px)_rotateX(3deg)_rotateY(-2deg)]"
                } ${
                  !prefersReducedMotion && isOpen
                    ? "[transform:rotateY(180deg)] md:group-hover:[transform:rotateY(180deg)_translateY(-4px)]"
                    : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(idx)}
                  aria-expanded={isOpen}
                  aria-label={`${item.question} ${isOpen ? "Hide answer" : "Reveal answer"}`}
                  className="col-start-1 row-start-1 z-10 h-full w-full cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d1c]"
                />

                {/* FRONT FACE: Bright Gold Gradient Ticket */}
                <div
                  aria-hidden={isOpen}
                  className={`col-start-1 row-start-1 pointer-events-none relative flex h-full min-h-[185px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#F5B301] px-6 py-4 text-[#080d1c] shadow-[0_14px_34px_-12px_rgba(255,215,0,0.45)] ring-1 ring-[#fff3b0]/70 transition-opacity duration-300 ${
                    prefersReducedMotion
                      ? isOpen
                        ? "opacity-0"
                        : "opacity-100"
                      : "[backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
                  }`}
                >
                  {!prefersReducedMotion && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent transition-all duration-700 ease-out group-hover:left-[140%]"
                    />
                  )}

                  {/* Left & Right Perforated Ticket Notches */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] shadow-[inset_-1px_0_0_rgba(255,243,176,0.45)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] shadow-[inset_1px_0_0_rgba(255,243,176,0.45)]"
                  />

                  <div className="relative flex items-start gap-3.5 pt-0.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#080d1c]/10 text-[#080d1c] ring-1 ring-[#080d1c]/15">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-left text-base font-bold leading-snug text-[#080d1c] sm:text-[17px]">
                      {item.question}
                    </h3>
                  </div>

                  <div className="relative mt-3 border-t border-dashed border-[#080d1c]/30 pt-2.5 flex items-center justify-between text-xs font-semibold tracking-wide text-[#080d1c]/85">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#080d1c]/65">
                      Golden Ticket #{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span>Tap to reveal</span>
                      <ArrowRight
                        className={`h-3.5 w-3.5 ${
                          prefersReducedMotion ? "" : "animate-ticket-arrow"
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>

                {/* BACK FACE: Midnight Navy Glass Card with Gold Border */}
                <div
                  aria-hidden={!isOpen}
                  className={`col-start-1 row-start-1 pointer-events-none relative flex h-full min-h-[185px] flex-col justify-between overflow-hidden rounded-2xl border border-[#FFD700]/55 bg-[#080d1c]/90 px-6 py-4 text-white backdrop-blur-md shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)] transition-opacity duration-300 ${
                    prefersReducedMotion
                      ? isOpen
                        ? "opacity-100"
                        : "opacity-0"
                      : "[backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] ring-1 ring-[#FFD700]/40"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] ring-1 ring-[#FFD700]/40"
                  />

                  <div className="space-y-2">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#FFD700]/80">
                      {item.question}
                    </p>
                    <p className="text-sm leading-relaxed text-white">{item.answer}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#FFD700]/25 pt-2.5">
                    <div>
                      {item.link && isOpen && (
                        <Link
                          href={item.link.href}
                          className="pointer-events-auto relative z-20 inline-flex items-center gap-1 text-xs font-semibold text-[#FFD700] underline underline-offset-4 hover:text-[#fff3b0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] rounded"
                        >
                          <span>{item.link.label}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD700]">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Back</span>
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom WhatsApp CTA */}
      <div className="pt-2 text-center">
        <a
          href={WHATSAPP_FAQ_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", "faq_still_have_question", "faq")}
          className="btn-gold-shine inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold tracking-wide"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Still have a question?</span>
        </a>
      </div>
    </section>
  );
}
