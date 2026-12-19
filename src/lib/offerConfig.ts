export interface LaunchOfferTier {
  id: "gold" | "silver" | "bronze";
  rankLabel: string;
  name: string;
  headline: string;
  maintenance: string;
  claimed: boolean;
}

export const OFFER_CONFIG = {
  startingPriceInr: "9,999",
  registrationWindowDisplay: "20 Dec – 30 Dec 2026",
  registrationEndIso: "2026-12-30T18:30:00.000Z", // Ends right after 30 Dec 2026 (31 Dec 00:00 IST)
  drawDateDisplay: "31 December 2026 (Evening)",
  announcementDisplay: "1 January 2027 at 10:40 AM IST",
  validUntilDisplay: "1 January 2027, 10:40 AM IST",
  validUntilIso: "2027-01-01T05:10:00.000Z", // 1 Jan 2027 10:40 AM IST
  offerName: "SLRJ Digital New Year 2027 Launch Offers",
  whatsappNumber: "8466974408",
  whatsappDigits: "918466974408",
  whatsappDisplay: "+91 84669 74408",
  tiers: [
    {
      id: "gold",
      rankLabel: "1st",
      name: "Gold Launch",
      headline: "50% off website development",
      maintenance: "+ 3 months free maintenance",
      claimed: false,
    },
    {
      id: "silver",
      rankLabel: "2nd",
      name: "Silver Growth",
      headline: "35% off website development",
      maintenance: "+ 2 months free maintenance",
      claimed: false,
    },
    {
      id: "bronze",
      rankLabel: "3rd",
      name: "Bronze Start",
      headline: "25% off website development",
      maintenance: "+ 1 month free maintenance",
      claimed: false,
    },
  ] as LaunchOfferTier[],
  included: [
    "Custom mobile-first website design & development",
    "Responsive layout for phones, tablets, and desktops",
    "Direct WhatsApp enquiry button & lead capture form",
    "Basic on-page SEO setup & fast-loading pages",
    "SSL security & deployment setup",
    "Free maintenance period based on your tier (1–3 months)",
  ],
  excluded: [
    "Domain name registration fees",
    "Web hosting or third-party server charges",
    "Paid software licences, stock images, or premium plugins",
    "Third-party API or payment gateway charges",
    "Ongoing monthly maintenance after the free maintenance period",
  ],
} as const;
