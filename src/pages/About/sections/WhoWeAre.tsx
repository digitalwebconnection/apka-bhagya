import BlurFade from "../../../components/ui/BlurFade";
import DotPattern from "../../../components/ui/DotPattern";
import Section from "../../../components/ui/Section";
import { WHO_WE_ARE_DATA } from "../about.data";
import SectionHeading from "../components/SectionHeading";

export default function WhoWeAre() {
  return (
    <Section
      surface="alt"
      aria-labelledby="who-we-are-heading"
      className="relative overflow-hidden border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Editorial intro + highlight chips */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.04}>
              <SectionHeading
                heading={WHO_WE_ARE_DATA.heading}
                align="left"
                headingId="who-we-are-heading"
              />

              <p className="mt-5 text-base leading-relaxed text-(--tone-body) sm:text-lg">
                {WHO_WE_ARE_DATA.intro}
              </p>

              <ul className="mt-7 flex flex-wrap gap-2.5">
                {WHO_WE_ARE_DATA.chips.map((chip) => {
                  const Icon = chip.icon;
                  return (
                    <li
                      key={chip.id}
                      className="inline-flex items-center gap-2 rounded-full border border-(--border) bg-(--tone-brown-soft) px-4 py-1.5 text-xs font-semibold text-(--tone-text)"
                    >
                      <Icon
                        className="h-3.5 w-3.5 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>{chip.label}</span>
                    </li>
                  );
                })}
              </ul>
            </BlurFade>
          </div>

          {/* Right: Layered illustration with dot constellation backdrop */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.1}>
              <div className="relative mx-auto max-w-lg">
                <DotPattern
                  width={22}
                  height={22}
                  cr={1.2}
                  className="-inset-4 opacity-45 mask-[radial-gradient(ellipse_70%_70%_at_50%_50%,white_45%,transparent_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-3xl bg-primary/12 blur-2xl"
                />
                <img
                  src={WHO_WE_ARE_DATA.imageSrc}
                  alt={WHO_WE_ARE_DATA.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 aspect-4/3 w-full rounded-3xl object-cover shadow-card"
                />
              </div>
            </BlurFade>
          </div>
        </div>
      </div>
    </Section>
  );
}
