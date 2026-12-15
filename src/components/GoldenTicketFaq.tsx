"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bell,
  Calendar,
  Gift,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Trophy,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

export interface FaqCampaignContext {
  formattedDrawDate: string;
  prizeFirst: string;
  prizeSecond: string;
  prizeThird: string;
}

export interface GoldenTicketFaqItem {
  id: string;
  question: string;
  answer: string | ((ctx: FaqCampaignContext) => string);
  icon: LucideIcon;
  link?: {
    label: string;
    href: string;
  };
}

/**
 * Editable FAQ items for the Golden Ticket flip-card section.
 * Edit questions, icons, answers, or links from this single array.
 */
export const GOLDEN_TICKET_FAQS: GoldenTicketFaqItem[] = [
  {
    id: "entry-fee",
    question: "How much does registration cost?",
    answer:
      "Registration is just ₹11 via Razorpay (UPI, cards, netbanking) with no hidden charges.",
    icon: Ticket,
  },
  {
    id: "single-entry",
    question: "Can I register more than once?",
    answer: "No. Each phone number and email gets one entry, to keep the draw fair.",
    icon: UserCheck,
  },
  {
    id: "winner-selection",
    question: "How are the 3 winners selected?",
    answer:
      "On draw day, 3 different coupon numbers are picked at random using a secure random method, and every coupon has an equal chance.",
    icon: Trophy,
  },
  {
    id: "winner-notification",
    question: "How will I know if I won?",
    answer:
      "Results are published on the Results page, and winners are contacted on the phone number and email they registered with.",
    icon: Bell,
    link: {
      label: "View Results Page",
      href: "/results",
    },
  },
  {
    id: "draw-schedule",
    question: "When is the draw?",
    answer: (ctx) =>
      `The lucky draw takes place on ${ctx.formattedDrawDate}, matching the live countdown above.`,
    icon: Calendar,
  },
  {
    id: "prizes",
    question: "What are the prizes?",
    answer: (ctx) =>
      `1st Prize: ${ctx.prizeFirst} • 2nd Prize: ${ctx.prizeSecond} • 3rd Prize: ${ctx.prizeThird}.`,
    icon: Gift,
  },
  {
    id: "data-safety",
    question: "Is my data safe?",
    answer: "We only use your details for this campaign and never sell or share them.",
    icon: ShieldCheck,
    link: {
      label: "Read Privacy Policy",
      href: "/privacy",
    },
  },
  {
    id: "claim-prize",
    question: "How do I claim my prize?",
    answer: "Winners are contacted within 48 hours and must reply to confirm.",
    icon: Award,
    link: {
      label: "Read Terms & Rules",
      href: "/privacy",
    },
  },
];

const WHATSAPP_FAQ_URL =
  "https://wa.me/?text=Hi%20SLRJ%20Digital!%20I%20still%20have%20a%20question%20about%20the%20New%20Year%202027%20Lucky%20Draw.";

interface GoldenTicketFaqProps {
  formattedDrawDate: string;
  prizeFirst?: string | null;
  prizeSecond?: string | null;
  prizeThird?: string | null;
}

export function GoldenTicketFaq({
  formattedDrawDate,
  prizeFirst,
  prizeSecond,
  prizeThird,
}: GoldenTicketFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const campaignContext: FaqCampaignContext = {
    formattedDrawDate,
    prizeFirst: prizeFirst || "75% Discount on Website Development",
    prizeSecond: prizeSecond || "50% Discount on Website Development",
    prizeThird: prizeThird || "25% Discount on Website Development",
  };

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
          Everything you need to know before you enter.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {GOLDEN_TICKET_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const Icon = item.icon;
          const answerText =
            typeof item.answer === "function" ? item.answer(campaignContext) : item.answer;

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
              className="group relative [perspective:1200px]"
            >
              {/* 3D Flipper Container (uses CSS grid stacking so height expands naturally for long answers) */}
              <div
                className={`relative grid grid-cols-1 grid-rows-1 min-h-[140px] w-full transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  prefersReducedMotion
                    ? ""
                    : "[transform-style:preserve-3d] md:group-hover:-translate-y-1 md:group-hover:[transform:translateY(-4px)_rotateX(3deg)_rotateY(-2deg)]"
                } ${
                  !prefersReducedMotion && isOpen
                    ? "[transform:rotateY(180deg)] md:group-hover:[transform:rotateY(180deg)_translateY(-4px)]"
                    : ""
                }`}
              >
                {/* Interactive Card Button (covers the full ticket; sibling Link sits above when flipped) */}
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
                  className={`col-start-1 row-start-1 pointer-events-none relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#F5B301] px-6 py-4 text-[#080d1c] shadow-[0_14px_34px_-12px_rgba(255,215,0,0.45)] ring-1 ring-[#fff3b0]/70 transition-opacity duration-300 ${
                    prefersReducedMotion
                      ? isOpen
                        ? "opacity-0"
                        : "opacity-100"
                      : "[backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
                  }`}
                >
                  {/* Hover Shine Sweep */}
                  {!prefersReducedMotion && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent transition-all duration-700 ease-out group-hover:left-[140%]"
                    />
                  )}

                  {/* Left & Right Perforated Notches */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] shadow-[inset_-1px_0_0_rgba(255,243,176,0.45)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 bottom-[34px] h-5 w-5 rounded-full bg-[#080d1c] shadow-[inset_1px_0_0_rgba(255,243,176,0.45)]"
                  />

                  {/* Top Content: Icon + Question */}
                  <div className="relative flex items-start gap-3.5 pt-0.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#080d1c]/10 text-[#080d1c] ring-1 ring-[#080d1c]/15">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-left text-base font-bold leading-snug text-[#080d1c] sm:text-[17px]">
                      {item.question}
                    </h3>
                  </div>

                  {/* Dashed Ticket Divider + Tap to Reveal Hint */}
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
                  className={`col-start-1 row-start-1 pointer-events-none relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl border border-[#FFD700]/55 bg-[#080d1c]/90 px-6 py-4 text-white backdrop-blur-md shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)] transition-opacity duration-300 ${
                    prefersReducedMotion
                      ? isOpen
                        ? "opacity-100"
                        : "opacity-0"
                      : "[backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
                  }`}
                >
                  {/* Left & Right Perforated Notches on Back */}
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
                    <p className="text-sm leading-relaxed text-white">
                      {answerText}
                    </p>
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
          className="btn-gold-shine inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold tracking-wide"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Still have a question?</span>
        </a>
      </div>
    </section>
  );
}
