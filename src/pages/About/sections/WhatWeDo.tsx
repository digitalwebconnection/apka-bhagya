import BlurFade from "../../../components/ui/BlurFade";
import Section from "../../../components/ui/Section";
import { useTheme } from "../../../hooks/useTheme";
import AstroConstellationBg from "../../Home/sections/services/AstroConstellationBg";
import { WHAT_WE_DO_DATA } from "../about.data";
import FeatureCard from "../components/FeatureCard";
import SectionHeading from "../components/SectionHeading";

export default function WhatWeDo() {
  const { isNight } = useTheme();

  return (
    <Section
      surface="alt"
      aria-labelledby="what-we-do-heading"
      className="relative overflow-hidden border-b border-(--border) py-16 sm:py-20"
    >
      <AstroConstellationBg isNight={isNight} />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <SectionHeading
          heading={WHAT_WE_DO_DATA.heading}
          headingId="what-we-do-heading"
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHAT_WE_DO_DATA.items.map((item, idx) => (
            <BlurFade key={item.id} delay={idx * 0.04} className="h-full">
              <FeatureCard item={item} variant="service" />
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
