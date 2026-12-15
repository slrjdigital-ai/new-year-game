"use client";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FireworksCanvas } from "@/components/FireworksCanvas";
import { WinnersRevealStage } from "@/components/WinnersRevealStage";

export default function ResultsPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <FireworksCanvas />
      <Navbar />
      <main className="relative z-10 flex-1 flex items-center">
        <WinnersRevealStage />
      </main>
      <Footer />
    </div>
  );
}
