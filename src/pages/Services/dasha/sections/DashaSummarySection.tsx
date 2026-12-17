import { Calendar, Compass, Layers, Sparkles } from "lucide-react";
import AnimatedCircularProgressBar from "../../../../components/ui/AnimatedCircularProgressBar";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import MagicCard from "../../../../components/ui/MagicCard";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import {
  PLANET_DASHA_DATA,
  VIMSHOTTARI_ORDER,
} from "../data/dashaContent";
import type {
  DashaCalculationResult,
  DashaPlanetId,
} from "../types/dasha.types";

interface DashaSummarySectionProps {
  result: DashaCalculationResult;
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

export default function DashaSummarySection({
  result,
}: DashaSummarySectionProps) {
  const mahaInfo = PLANET_DASHA_DATA[result.currentMahadasha.planet];
  const antarInfo = PLANET_DASHA_DATA[result.currentAntardasha.planet];
  const pratInfo = PLANET_DASHA_DATA[result.currentPratyantar.planet];

  const completedCount = result.mahadashas.filter((m) => m.isCompleted).length;
  const remainingCount = Math.max(
    0,
    result.mahadashas.length - completedCount - 1,
  );
  const mahaProgress = Math.round(result.currentMahadasha.progressPercent);

  return (
    <Section surface="alt" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Overview</span>
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                Dasha Summary
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-2 self-start rounded-full border border-(--tone-border) bg-(--tone-surface) px-3.5 py-1.5 text-xs text-(--tone-body) sm:self-auto">
              <span className="font-semibold text-(--tone-text)">
                {result.birthNakshatra}
              </span>
              <span aria-hidden="true" className="text-(--tone-border)">
                ·
              </span>
              <span>{result.moonSign}</span>
            </div>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Featured Bento Card: Current Active Phase */}
          <BlurFade delay={0.06} className="lg:col-span-6">
            <MagicCard
              className="h-full rounded-3xl"
              surfaceClassName="bg-(--tone-card)/90 p-6 sm:p-7"
              gradientFrom={mahaInfo.accentHex}
              gradientTo="#F5C451"
              gradientColor={`${mahaInfo.accentHex}1F`}
              borderColor="var(--tone-border)"
            >
              <BorderBeam
                size={120}
                duration={8}
                colorFrom={mahaInfo.accentHex}
                colorTo="#F5C451"
              />

              <article className="flex h-full flex-col justify-between gap-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-black uppercase">
                        Active Phase
                      </span>
                      <span className="text-xs text-(--tone-body) tabular-nums">
                        Age {result.currentMahadasha.startAge}–
                        {result.currentMahadasha.endAge}
                      </span>
                    </div>

                    <h3 className="mt-3 font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
                      {result.currentMahadasha.planet} ·{" "}
                      {result.currentAntardasha.planet} ·{" "}
                      {result.currentPratyantar.planet}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                      {result.currentPhaseSummary}
                    </p>
                  </div>

                  <div className="shrink-0 self-start sm:self-center">
                    <AnimatedCircularProgressBar
                      value={mahaProgress}
                      gaugePrimaryColor={mahaInfo.accentHex}
                      gaugeSecondaryColor="rgba(148, 163, 184, 0.22)"
                      className="size-24 text-lg"
                      displayValue={`${mahaProgress}%`}
                      subLabel="Maha"
                    />
                  </div>
                </div>

                {/* 3-Tier Planetary Breakdown Strip */}
                <div className="grid grid-cols-1 gap-2.5 border-t border-(--tone-border) pt-4 sm:grid-cols-3">
                  {[
                    {
                      tier: "Mahadasha",
                      planet: result.currentMahadasha.planet,
                      accent: mahaInfo.accentHex,
                      meta: `${result.currentMahadasha.startDate} – ${result.currentMahadasha.endDate}`,
                    },
                    {
                      tier: "Antardasha",
                      planet: result.currentAntardasha.planet,
                      accent: antarInfo.accentHex,
                      meta: `${result.currentAntardasha.durationMonths}m window`,
                    },
                    {
                      tier: "Pratyantar",
                      planet: result.currentPratyantar.planet,
                      accent: pratInfo.accentHex,
                      meta: `${result.currentPratyantar.durationDays}d window`,
                    },
                  ].map((item) => (
                    <div
                      key={item.tier}
                      className="flex items-center gap-2.5 rounded-2xl border border-(--tone-border) bg-(--tone-surface)/80 px-3 py-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                        style={{
                          backgroundColor: `${item.accent}20`,
                          color: item.accent,
                        }}
                      >
                        {PLANET_GLYPHS[item.planet]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                          {item.tier}
                        </div>
                        <div className="truncate text-xs font-bold text-(--tone-text)">
                          {item.planet}
                        </div>
                        <div className="truncate text-[10px] text-(--tone-body) tabular-nums">
                          {item.meta}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </MagicCard>
          </BlurFade>

          {/* Bento Card 2: Total Mahadasha Periods */}
          <BlurFade delay={0.1} className="lg:col-span-3">
            <MagicCard
              className="h-full rounded-3xl"
              surfaceClassName="bg-(--tone-card)/90 p-6"
              borderColor="var(--tone-border)"
            >
              <article className="flex h-full flex-col justify-between gap-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-(--tone-body) uppercase">
                    Mahadasha Periods
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-gold"
                  >
                    <Layers className="h-4 w-4" />
                  </span>
                </div>

                <div>
                  <p className="font-heading text-4xl font-bold text-(--tone-text) tabular-nums">
                    <NumberTicker value={result.mahadashas.length} />
                  </p>
                  <p className="mt-1.5 text-xs text-(--tone-body)">
                    {completedCount} completed · 1 active · {remainingCount}{" "}
                    upcoming
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-2xl border border-(--tone-border) bg-(--tone-surface)/80 px-3.5 py-2.5 text-xs text-(--tone-body)">
                  <Calendar
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-(--tone-text)">
                      Opening balance:
                    </strong>{" "}
                    {result.balanceAtBirthText}
                  </span>
                </div>
              </article>
            </MagicCard>
          </BlurFade>

          {/* Bento Card 3: 120-Year Vimshottari Cycle */}
          <BlurFade delay={0.14} className="lg:col-span-3">
            <MagicCard
              className="h-full rounded-3xl"
              surfaceClassName="bg-(--tone-card)/90 p-6"
              borderColor="var(--tone-border)"
            >
              <article className="flex h-full flex-col justify-between gap-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-(--tone-body) uppercase">
                    Vimshottari Cycle
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-gold"
                  >
                    <Compass className="h-4 w-4" />
                  </span>
                </div>

                <div>
                  <p className="font-heading text-4xl font-bold text-gold tabular-nums">
                    <NumberTicker value={120} />{" "}
                    <span className="text-lg font-semibold text-(--tone-text)">
                      Years
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-(--tone-body)">
                    Classical 9-planet life span sequence
                  </p>
                </div>

                {/* 9-Planet Sequence Dots */}
                <div className="rounded-2xl border border-(--tone-border) bg-(--tone-surface)/80 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-1">
                    {VIMSHOTTARI_ORDER.map((planet) => {
                      const info = PLANET_DASHA_DATA[planet];
                      const isActive = planet === result.currentMahadasha.planet;
                      return (
                        <span
                          key={planet}
                          title={`${planet} (${info.years}y)`}
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-transform ${
                            isActive ? "scale-110 ring-2 ring-gold" : "opacity-80"
                          }`}
                          style={{
                            backgroundColor: `${info.accentHex}22`,
                            color: info.accentHex,
                          }}
                        >
                          {PLANET_GLYPHS[planet]}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </article>
            </MagicCard>
          </BlurFade>
        </div>
      </div>
    </Section>
  );
}
