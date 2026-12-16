import { Navbar } from "@/components/Navbar";
import { WinnersRevealStage } from "@/components/WinnersRevealStage";
import { Footer } from "@/components/Footer";

export default function ResultsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col justify-center">
        <WinnersRevealStage />
      </main>
      <Footer />
    </div>
  );
}
