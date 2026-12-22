import BlurFade from "../../../components/ui/BlurFade";
import Section from "../../../components/ui/Section";
import { WHY_APKA_BHAGYA_DATA } from "../about.data";
import FeatureCard from "../components/FeatureCard";
import SectionHeading from "../components/SectionHeading";

export default function WhyApkaBhagya() {
  return (
    <Section
      surface="alt"
      aria-labelledby="why-apka-bhagya-heading"
      className="border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          heading={WHY_APKA_BHAGYA_DATA.heading}
          headingId="why-apka-bhagya-heading"
        />

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_APKA_BHAGYA_DATA.items.map((item, idx) => (
            <BlurFade key={item.id} delay={idx * 0.05}>
              <FeatureCard item={item} variant="editorial" />
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
