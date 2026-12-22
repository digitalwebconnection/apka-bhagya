import { useEffect } from "react";
import LearnListSection from "./sections/LearnListSection";

export default function LearnPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Learn Vedic Astrology | Apka Bhagya";
    return () => {
      document.title = prev;
    };
  }, []);

  return <LearnListSection />;
}
