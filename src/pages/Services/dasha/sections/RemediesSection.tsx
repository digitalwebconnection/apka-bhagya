import { HeartHandshake, Sparkles, Sun } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { NINE_PLANETS_ORDERED } from "../data/dashaContent";
import type { DashaPlanetId } from "../types/dasha.types";

interface RemediesSectionProps {
  currentPlanet: DashaPlanetId;
}

export default function RemediesSection({
  currentPlanet,
}: RemediesSectionProps) {
  return (
    <Section surface="base" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              Practical Alignment
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Remedies and Coping Tips
            </h2>
            <p className="mt-2 text-sm text-(--tone-body)">
              Simple, grounded mantras, charitable acts, and daily habits for
              each planetary period.
            </p>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {NINE_PLANETS_ORDERED.map((item, idx) => {
            const isCurrent = item.planet === currentPlanet;
            return (
              <BlurFade key={item.planet} delay={0.03 + idx * 0.04}>
                <article
                  className={`h-full rounded-2xl border p-5 ${
                    isCurrent
                      ? "border-gold bg-(--tone-surface) shadow-md"
                      : "border-(--tone-border) bg-(--tone-surface)"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                      {item.planet} Remedies
                    </h3>
                    {isCurrent && (
                      <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold text-black uppercase">
                        Active
                      </span>
                    )}
                  </div>

                  <dl className="mt-4 space-y-3 text-xs leading-relaxed">
                    <div className="flex items-start gap-2">
                      <Sparkles
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-(--tone-text)">
                          Mantra
                        </dt>
                        <dd className="text-(--tone-body)">
                          {item.remedies.mantra}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <HeartHandshake
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-(--tone-text)">
                          Charity
                        </dt>
                        <dd className="text-(--tone-body)">
                          {item.remedies.charity}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Sun
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-(--tone-text)">
                          Daily Habit
                        </dt>
                        <dd className="text-(--tone-body)">
                          {item.remedies.habit}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </article>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
