import { useEffect } from "react";
import HeroSection from "./sections/HeroSection";
import HowItWorksSection from "./sections/HowItWorksSection";
import PartnerFormSection from "./sections/PartnerFormSection";
import WhatWeAnalyseSection from "./sections/WhatWeAnalyseSection";

export default function RelocationScorePage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Relocation Score — Vedic Astrocartography & Move Analysis | Apka Bhagya";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <PartnerFormSection />
      <HowItWorksSection />
      <WhatWeAnalyseSection />
    </>
  );
}
