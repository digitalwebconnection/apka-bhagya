import BlurFade from "../../../components/ui/BlurFade";
import Section from "../../../components/ui/Section";
import { LIFE_AT_APKA_BHAGYA_DATA } from "../about.data";
import FeatureCard from "../components/FeatureCard";
import SectionHeading from "../components/SectionHeading";
import TeamCard from "../components/TeamCard";

export default function LifeAtApkaBhagya() {
  return (
    <Section
      surface="alt"
      aria-labelledby="life-at-apka-bhagya-heading"
      className="border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          heading={LIFE_AT_APKA_BHAGYA_DATA.heading}
          headingId="life-at-apka-bhagya-heading"
        />

        {/* Team grid on desktop/tablet, horizontal snap slider on mobile */}
        <div className="mt-12 -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
          {LIFE_AT_APKA_BHAGYA_DATA.team.map((member, idx) => (
            <BlurFade
              key={member.id}
              delay={idx * 0.06}
              className="w-[78vw] max-w-76 shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
            >
              <TeamCard member={member} />
            </BlurFade>
          ))}
        </div>

        {/* Culture & Values pillars (lighter editorial layout) */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LIFE_AT_APKA_BHAGYA_DATA.values.map((value, idx) => (
            <BlurFade key={value.id} delay={idx * 0.05}>
              <FeatureCard item={value} variant="minimal" />
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
