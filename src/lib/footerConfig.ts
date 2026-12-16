/**
 * Editable configuration for the Footer contact details, location, and social links.
 * Leave any social URL empty ("") to hide its icon in the Connect column.
 */
export const FOOTER_CONFIG = {
  brandName: "SLRJ Digital",
  tagline: "Learn. Build. Grow.",
  websiteUrl: "https://slrjdigital.in",
  websiteLabel: "slrjdigital.in",
  email: "slrj.digital@gmail.com",
  whatsappDisplay: "+91 84669 74408",
  whatsappDigits: "918466974408",
  location: "Andhra Pradesh & Telangana, India",
  socialLinks: {
    whatsapp:
      "https://wa.me/918466974408?text=Hi%20SLRJ%20Digital!%20I%20want%20to%20know%20more%20about%20the%20New%20Year%202027%20launch%20offers.",
    instagram: "https://www.instagram.com/slrj_digital",
    linkedin: "https://www.linkedin.com/in/slrj-digital-461868440",
    youtube: "",
  },
  consultationMessage:
    "Hi SLRJ Digital! I would like a free consultation for a website, UI/UX design, or AI solution for my business.",
} as const;
