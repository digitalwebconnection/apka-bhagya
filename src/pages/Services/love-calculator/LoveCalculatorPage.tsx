import { useEffect } from "react";
import LoveFormSection from "./sections/LoveFormSection";
import LoveHero from "./sections/LoveHero";
import ZodiacCompatibility from "./sections/ZodiacCompatibility";

export default function LoveCalculatorPage() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Love Calculator — Check Compatibility | Apka Bhagya";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <div>
      <LoveHero />
      <LoveFormSection />
      <ZodiacCompatibility />
    </div>
  );
}
