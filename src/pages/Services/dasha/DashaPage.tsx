import { useEffect } from "react";
import DashaHeroSection from "./sections/DashaHeroSection";
import FindRunningDashaSection from "./sections/FindRunningDashaSection";
import HowToKnowMahadashaSection from "./sections/HowToKnowMahadashaSection";

export default function DashaCalculatorPage() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Vimshottari Dasha Calculator Online | Apka Bhagya";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <div>
      <DashaHeroSection />
      <FindRunningDashaSection />
      <HowToKnowMahadashaSection />
    </div>
  );
}
