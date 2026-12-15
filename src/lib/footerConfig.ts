/**
 * Editable configuration for the Footer contact details, location, and social links.
 * Leave any social URL empty ("") to hide its icon in the Connect column.
 */
export const FOOTER_CONFIG = {
  brandName: "SLRJ Digital",
  tagline: "Learn. Build. Grow.",
  websiteUrl: "https://slrjdigital.in",
  websiteLabel: "slrjdigital.in",
  email: "hello@slrjdigital.in",
  whatsappDisplay: "+91 98200 11223", // Placeholder — replace with your official WhatsApp number
  whatsappDigits: "919820011223", // Digits only for wa.me links (no + or spaces)
  location: "Vijayawada, Andhra Pradesh, India",
  socialLinks: {
    whatsapp: "https://wa.me/919820011223?text=Hi%20SLRJ%20Digital!%20I%20have%20a%20question%20about%20the%20New%20Year%202027%20Lucky%20Draw.",
    instagram: "https://instagram.com/slrjdigital", // Replace with real URL or "" to hide
    linkedin: "https://linkedin.com/company/slrjdigital", // Replace with real URL or "" to hide
    youtube: "https://youtube.com/@slrjdigital", // Replace with real URL or "" to hide
  },
  consultationMessage:
    "Hi SLRJ Digital! I would like a free consultation for a website, UI/UX design, or AI solution for my business.",
} as const;
