import Hero from "./sections/hero/Hero";
import ServicesGrid from "./sections/services/ServicesGrid";
import TodayPanchangSection from "./sections/panchang/TodayPanchangSection";
import DailyHoroscopeSection from "../Services/daily-horoscope/sections/DailyHoroscopeSection";
import AllToolsGridSection from "./sections/tools/AllToolsGridSection";
import TestimonialsSection from "./sections/testimonials/TestimonialsSection";
import FaqSection from "./sections/faq/FaqSection";


export default function Home() {
  return (
    <>
      <Hero />
      <ServicesGrid />
      <DailyHoroscopeSection />
      <TodayPanchangSection />
      <AllToolsGridSection />
      <TestimonialsSection />
      <FaqSection />

    </>
  );
}
