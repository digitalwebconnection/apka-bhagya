import BlurFade from "../../../components/ui/BlurFade";
import Section from "../../../components/ui/Section";
import ShineBorder from "../../../components/ui/ShineBorder";
import { TiltGlowCard } from "../../../components/ui/TiltGlowCard";
import { MISSION_VISION_DATA } from "../about.data";
import SectionHeading from "../components/SectionHeading";

export default function MissionVision() {
  return (
    <Section
      surface="base"
      aria-labelledby="mission-vision-heading"
      className="border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          heading={MISSION_VISION_DATA.heading}
          headingId="mission-vision-heading"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {MISSION_VISION_DATA.items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <BlurFade key={item.id} delay={idx * 0.08} className="h-full">
                <TiltGlowCard
                  as="article"
                  padding="lg"
                  maxTilt={5}
                  glowColor="#FFB002"
                  className="relative h-full rounded-2xl border border-(--tone-border) bg-(--tone-card)/90 transition-transform duration-300 hover:-translate-y-1 hover:shadow-card"
                >
                  <ShineBorder
                    borderWidth={1.5}
                    duration={14}
                    shineColor={["#FFB002", "#FF8003", "#FFC122"]}
                    className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-primary/30 bg-(--tone-brown-soft) text-primary-text">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-bold text-(--tone-text)">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-(--tone-body)">
                    {item.description}
                  </p>
                </TiltGlowCard>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
