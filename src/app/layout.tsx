import type { Metadata } from "next";
import { Outfit, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GlobalUXLayer } from "@/components/GlobalUXLayer";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://offer.slrjdigital.in"),
  title: "SLRJ Digital — New Year 2027 Website Launch Offers | Up to 50% OFF",
  description:
    "New Year. New Website. New Customers. Three New Year launch offers (50%, 35%, 25% off + free maintenance) for the first 3 confirmed business websites in Andhra Pradesh & Telangana.",
  openGraph: {
    title: "SLRJ Digital — New Year 2027 Website Launch Offers",
    description:
      "Gold (50% off), Silver (35% off), and Bronze (25% off) launch offers + free maintenance. Base price starts at ₹9,999.",
    url: "https://offer.slrjdigital.in",
    siteName: "SLRJ Digital",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SLRJ Digital — New Year 2027 Website Launch Offers",
    description:
      "Three New Year launch offers (up to 50% off + free maintenance) starting at ₹9,999.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${playfair.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-luxury-shift text-[#f8fafc] selection:bg-yellow-400/25 selection:text-yellow-100">
        <GlobalUXLayer>{children}</GlobalUXLayer>
      </body>
    </html>
  );
}
