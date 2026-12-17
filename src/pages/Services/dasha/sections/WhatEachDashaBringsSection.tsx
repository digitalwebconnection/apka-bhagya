import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import DotPattern from "../../../../components/ui/DotPattern";
import MagicCard from "../../../../components/ui/MagicCard";
import Section from "../../../../components/ui/Section";
import {
  NINE_PLANETS_ORDERED,
  PLANET_DASHA_DATA,
} from "../data/dashaContent";
import type { DashaPlanetId } from "../types/dasha.types";

interface WhatEachDashaBringsSectionProps {
  currentPlanet: DashaPlanetId;
}

const PLANET_GLYPHS: Record<DashaPlanetId, string> = {
  Sun: "☉",
  Moon: "☽",
  Mars: "♂",
  Rahu: "☊",
  Jupiter: "♃",
  Saturn: "♄",
  Mercury: "☿",
  Ketu: "☋",
  Venus: "♀",
};

export default function WhatEachDashaBringsSection({
  currentPlanet,
}: WhatEachDashaBringsSectionProps) {
  const activeInfo = PLANET_DASHA_DATA[currentPlanet];
  const otherPlanets = NINE_PLANETS_ORDERED.filter(
    (item) => item.planet !== currentPlanet,
  );

  return (
    <Section surface="base" className="relative overflow-hidden py-14 sm:py-20">
      <DotPattern
        width={22}
        height={22}
        className="text-(--tone-border)/65 mask-[radial-gradient(640px_circle_at_50%_10%,white,transparent)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Planetary Themes</span>
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              What Each Dasha Brings
            </h2>
            <p className="mt-2 text-sm text-(--tone-body)">
              Your active planetary period highlighted first, followed by the
              core opportunities and watch-outs of the remaining 8 Mahadashas.
            </p>
          </div>
        </BlurFade>

        {/* Featured Bento Card: Current Active Planet */}
        <BlurFade delay={0.08}>
          <MagicCard
            className="mt-8 rounded-3xl"
            surfaceClassName="bg-(--tone-surface) p-6 sm:p-8"
            gradientFrom={activeInfo.accentHex}
            gradientTo="#F5C451"
            gradientColor={`${activeInfo.accentHex}1F`}
            borderColor="rgba(245, 196, 81, 0.75)"
          >
          

            <article className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl font-bold"
                    style={{
                      backgroundColor: `${activeInfo.accentHex}22`,
                      color: activeInfo.accentHex,
                    }}
                  >
                    {PLANET_GLYPHS[activeInfo.planet]}
                  </span>
                  <div>
                    <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-black uppercase">
                      Your Current Mahadasha
                    </span>
                    <h3 className="mt-1.5 font-heading text-2xl font-bold text-(--tone-text)">
                      {activeInfo.planet}{" "}
                      <span className="text-base font-semibold text-(--tone-body) tabular-nums">
                        ({activeInfo.years} Years)
                      </span>
                    </h3>
                    <p className="text-xs text-(--tone-body)">
                      {activeInfo.sanskritName} · {activeInfo.element} ·{" "}
                      {activeInfo.nature}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-(--tone-body)">
                  {activeInfo.summary}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                  <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                    Positive Themes
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-(--tone-body)">
                    {activeInfo.positiveEffects.map((eff) => (
                      <li key={eff} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{eff}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
                  <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-400">
                    Watch-Outs
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-(--tone-body)">
                    {activeInfo.challengingEffects.map((eff) => (
                      <li key={eff} className="flex items-start gap-2">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                        <span>{eff}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </MagicCard>
        </BlurFade>

        {/* Compact 8-Planet Bento Grid (4x2 on desktop) */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherPlanets.map((item, idx) => (
            <BlurFade
              key={item.planet}
              delay={0.06 + idx * 0.03}
              className="h-full"
            >
              <MagicCard
                className="h-full rounded-2xl"
                surfaceClassName="bg-(--tone-surface)/85 p-4 sm:p-5"
                gradientFrom={item.accentHex}
                gradientTo="#F5C451"
                gradientColor={`${item.accentHex}18`}
                borderColor="var(--tone-border)"
              >
                <article className="flex h-full flex-col justify-between gap-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold"
                          style={{
                            backgroundColor: `${item.accentHex}20`,
                            color: item.accentHex,
                          }}
                        >
                          {PLANET_GLYPHS[item.planet]}
                        </span>
                        <div>
                          <h3 className="font-heading text-base font-bold text-(--tone-text)">
                            {item.planet}
                          </h3>
                          <p className="text-[11px] text-(--tone-body)">
                            {item.sanskritName} · {item.nature}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md bg-(--tone-card) px-2 py-0.5 text-[11px] font-semibold text-(--tone-text) tabular-nums">
                        {item.years}y
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-(--tone-body)">
                      {item.summary}
                    </p>
                  </div>

                  <div className="space-y-2.5 border-t border-(--tone-border)/70 pt-3 text-[11px] leading-relaxed">
                    <div>
                      <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Positive
                      </p>
                      <ul className="mt-1 space-y-1 text-(--tone-body)">
                        {item.positiveEffects.slice(0, 2).map((eff) => (
                          <li key={eff} className="flex items-start gap-1.5">
                            <CheckCircle2
                              className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>{eff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-amber-700 dark:text-amber-400">
                        Watch-Out
                      </p>
                      <ul className="mt-1 space-y-1 text-(--tone-body)">
                        {item.challengingEffects.slice(0, 2).map((eff) => (
                          <li key={eff} className="flex items-start gap-1.5">
                            <AlertTriangle
                              className="mt-0.5 h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                            <span>{eff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
