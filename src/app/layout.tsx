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
  title: "SLRJ Digital – New Year 2027 Lucky Draw | Win Websites, UI/UX & AI",
  description:
    "Win Big This New Year 2027 with SLRJ Digital (slrjdigital.in). Register for free and claim your golden coupon ticket.",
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
