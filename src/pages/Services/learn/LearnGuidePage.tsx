import { useEffect } from "react";
import LearnGuideSection from "./sections/LearnGuideSection";

export default function LearnGuidePage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Vedic Astrology Guide | Apka Bhagya";
    return () => {
      document.title = prev;
    };
  }, []);

  return <LearnGuideSection />;
}
