import BlurFade from "../../../components/ui/BlurFade";
import Section from "../../../components/ui/Section";
import { OUR_STORY_DATA } from "../about.data";
import SectionHeading from "../components/SectionHeading";

export default function OurStory() {
  return (
    <Section
      surface="base"
      aria-labelledby="our-story-heading"
      className="border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Story narrative + highlighted editorial quote */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.04}>
              <SectionHeading
                heading={OUR_STORY_DATA.heading}
                align="left"
                headingId="our-story-heading"
              />

              <div className="mt-6 space-y-4 text-base leading-relaxed text-(--tone-body)">
                {OUR_STORY_DATA.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <blockquote className="mt-7 border-l-2 border-primary pl-5 font-heading text-lg font-medium text-(--tone-text) italic sm:text-xl">
                {OUR_STORY_DATA.quote}
              </blockquote>
            </BlurFade>
          </div>

          {/* Right: Vertical milestone timeline */}
          <div className="lg:col-span-6">
            <ol className="relative space-y-8 pl-8 before:absolute before:top-2 before:bottom-2 before:left-3 before:w-px before:bg-linear-to-b before:from-primary before:via-primary/45 before:to-transparent">
              {OUR_STORY_DATA.milestones.map((milestone, idx) => (
                <li key={milestone.id} className="relative">
                  <BlurFade delay={idx * 0.07}>
                    {/* Timeline node */}
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-8 flex h-6 w-6 items-center justify-center rounded-full border border-primary bg-(--surface) text-[10px] font-bold text-primary-text shadow-sm"
                    >
                      {milestone.step}
                    </span>

                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-bold tracking-[0.14em] uppercase text-primary-text">
                        {milestone.phase}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 max-w-14 bg-(--border)"
                      />
                    </div>
                    <h3 className="mt-1 font-heading text-lg font-bold text-(--tone-text)">
                      {milestone.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-(--tone-body)">
                      {milestone.summary}
                    </p>
                  </BlurFade>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Section>
  );
}
