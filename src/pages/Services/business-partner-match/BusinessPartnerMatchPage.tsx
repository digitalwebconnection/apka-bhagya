import { useEffect } from "react";
import HeroSection from "./sections/HeroSection";
import PartnerFormSection from "./sections/PartnerFormSection";
import HowItWorksSection from "./sections/HowItWorksSection";
import WhyPartnerMatchSection from "./sections/WhyPartnerMatchSection";

export default function BusinessPartnerMatchPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Business Partner Match — Co-founder Compatibility | Apka Bhagya";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <PartnerFormSection />
      <HowItWorksSection />
      <WhyPartnerMatchSection />
    </>
  );
}
