import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import { useTheme } from "../../../../hooks/useTheme";
import { PLANET_DASHA_DATA } from "../data/dashaContent";
import type {
  DashaPlanetId,
  MahadashaPeriod,
} from "../types/dasha.types";

interface LifeTimelineSectionProps {
  mahadashas: MahadashaPeriod[];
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

export default function LifeTimelineSection({
  mahadashas,
}: LifeTimelineSectionProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const defaultSelectedId =
    mahadashas.find((m) => m.isCurrent)?.id ?? mahadashas[0]?.id ?? "";
  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  const selectedIndex = Math.max(
    0,
    mahadashas.findIndex((m) => m.id === selectedId),
  );
  const selectedPeriod = mahadashas[selectedIndex] ?? mahadashas[0];

  if (!selectedPeriod) return null;

  const selectedInfo = PLANET_DASHA_DATA[selectedPeriod.planet];
  const prevPeriod = selectedIndex > 0 ? mahadashas[selectedIndex - 1] : null;
  const nextPeriod =
    selectedIndex < mahadashas.length - 1
      ? mahadashas[selectedIndex + 1]
      : null;

  return (
    <section
      className={`relative overflow-hidden border-b py-16 transition-colors duration-200 sm:py-22 ${
        isNight
          ? "border-[#2E2419] bg-[#050711] text-[#FAF7F2]"
          : "border-[#E5DDD0] bg-[#FAF4E8] text-[#24160A]"
      }`}
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: isNight
            ? "radial-gradient(circle, rgba(245,196,81,0.08) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(201,138,18,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        {/* Section Header + Full Introductory Paragraph */}
        <BlurFade delay={0.04}>
          <div className="mx-auto max-w-3xl text-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase ${isNight
                  ? "border-[#F5C451]/30 bg-[#121728]/80 text-[#FDE68A]"
                  : "border-[#E3A82B]/45 bg-white/85 text-[#8A5A10]"
                }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>120-Year Vimshottari Map</span>
            </span>

            <h2
              className={`mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem] ${isNight ? "text-white" : "text-[#24160A]"
                }`}
            >
              Your Life{" "}
              <span
                className={`bg-linear-to-r bg-clip-text text-transparent ${isNight
                    ? "from-[#FFF3B0] via-[#F5C451] to-[#C98A12]"
                    : "from-[#E3A82B] via-[#C98A12] to-[#92400E]"
                  }`}
              >
                Timeline
              </span>
            </h2>


          </div>
        </BlurFade>

        {/* Master-Detail Timeline Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Interactive Chapter Rail */}
          <div className="lg:col-span-5">
            <div
              role="tablist"
              aria-label="Mahadasha life chapters"
              className="relative space-y-3"
            >
              {/* Vertical Connecting Line */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-6 bottom-6 left-5.75 w-px ${isNight ? "bg-[#F5C451]/22" : "bg-[#E2C89E]"
                  }`}
              />

              {mahadashas.map((period, idx) => {
                const isSelected = period.id === selectedPeriod.id;
                const info = PLANET_DASHA_DATA[period.planet];

                return (
                  <BlurFade key={period.id} delay={0.03 + idx * 0.03}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(period.id)}
                      className={`group relative flex w-full items-center gap-4 rounded-xl border p-2 text-left transition-all duration-200 ${isSelected
                          ? isNight
                            ? "border-[#F5C451]/70 bg-[#12182B]/95 shadow-[0_14px_34px_-14px_rgba(245,196,81,0.3)]"
                            : "border-[#C98A12] bg-[#FFFDF8] shadow-[0_14px_30px_-14px_rgba(146,92,24,0.25)]"
                          : isNight
                            ? "border-white/10 bg-[#0D111E]/70 hover:border-[#F5C451]/40 hover:bg-[#111626]"
                            : "border-[#E8CFA5]/80 bg-[#FFFBF2]/75 hover:border-[#C98A12]/55 hover:bg-[#FFFDF8]"
                        }`}
                    >
                      {/* Planet Node Emblem */}
                      <span
                        aria-hidden="true"
                        className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-lg font-bold transition-transform duration-200 group-hover:scale-105"
                        style={{
                          borderColor: isSelected
                            ? "#F5C451"
                            : `${info.accentHex}66`,
                          backgroundColor: isNight
                            ? `${info.accentHex}22`
                            : `${info.accentHex}18`,
                          color: isSelected
                            ? isNight
                              ? "#FDE68A"
                              : "#92400E"
                            : info.accentHex,
                        }}
                      >
                        {PLANET_GLYPHS[period.planet]}
                      </span>

                      {/* Chapter Summary */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-heading text-lg font-bold ${isNight ? "text-white" : "text-[#24160A]"
                              }`}
                          >
                            {period.planet} Mahadasha
                          </span>

                          {period.isCurrent && (
                            <span className="rounded-full bg-[#F5C451] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#0B0907] uppercase">
                              Active Now
                            </span>
                          )}

                          {period.isCompleted && !period.isCurrent && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${isNight
                                  ? "border-white/15 text-[#B8ADA0]"
                                  : "border-[#E2C89E] text-[#6B5A49]"
                                }`}
                            >
                              <CheckCircle2
                                className="h-2.5 w-2.5"
                                aria-hidden="true"
                              />
                              Completed
                            </span>
                          )}
                        </div>

                        <div
                          className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums ${isNight ? "text-[#B8ADA0]" : "text-[#5C4B3B]"
                            }`}
                        >
                          <span>
                            {period.startDate} – {period.endDate}
                          </span>
                          <span aria-hidden="true">•</span>
                          <span>
                            Age {period.startAge}–{period.endAge} ({period.years}
                            y)
                          </span>
                        </div>
                      </div>

                      <ArrowRight
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isSelected
                            ? "translate-x-0.5 text-[#F5C451]"
                            : isNight
                              ? "text-white/30 group-hover:translate-x-0.5 group-hover:text-[#F5C451]"
                              : "text-[#8A5A10]/40 group-hover:translate-x-0.5 group-hover:text-[#C98A12]"
                          }`}
                      />
                    </button>
                  </BlurFade>
                );
              })}
            </div>
          </div>

          {/* Right Column: Sticky Full-Paragraph Reading Card */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.article
                key={selectedPeriod.id}
                role="tabpanel"
                aria-label={`${selectedPeriod.planet} Mahadasha full reading`}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.22,
                  ease: "easeOut",
                }}
                className={`relative overflow-hidden rounded-xl border p-6 sm:p-8 ${isNight
                    ? "border-[#F5C451]/35 bg-[#0D111E]/90 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
                    : "border-[#E8CFA5] bg-[#FFFDF8] shadow-[0_20px_48px_-18px_rgba(146,92,24,0.2)]"
                  }`}
              >
                {/* Top Accent Strip */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1"
                  style={{
                    background: `linear-gradient(90deg, ${selectedInfo.accentHex}, #F5C451, transparent)`,
                  }}
                />

                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-2xl font-bold"
                      style={{
                        borderColor: `${selectedInfo.accentHex}66`,
                        backgroundColor: isNight
                          ? `${selectedInfo.accentHex}22`
                          : `${selectedInfo.accentHex}16`,
                        color: isNight ? "#FDE68A" : selectedInfo.accentHex,
                      }}
                    >
                      {PLANET_GLYPHS[selectedPeriod.planet]}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-semibold tracking-[0.14em] uppercase ${isNight ? "text-[#F5C451]" : "text-[#92400E]"
                            }`}
                        >
                          {selectedInfo.sanskritName} • {selectedInfo.element}{" "}
                          Element
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${isNight
                              ? "border-white/15 bg-white/5 text-[#D4CEC3]"
                              : "border-[#E2C89E] bg-[#FFF6E5] text-[#5C4B3B]"
                            }`}
                        >
                          {selectedInfo.nature}
                        </span>
                      </div>

                      <h3
                        className={`mt-1 font-heading text-2xl font-bold sm:text-3xl ${isNight ? "text-white" : "text-[#24160A]"
                          }`}
                      >
                        {selectedPeriod.planet} Mahadasha
                      </h3>
                    </div>
                  </div>

                  {selectedPeriod.isCurrent && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C451] px-3 py-1 text-xs font-bold text-[#0B0907] uppercase">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Active Chapter
                    </span>
                  )}
                </div>

                {/* Date & Age Metadata Row */}
                <div
                  className={`mt-5 flex flex-wrap gap-3 rounded-xl border px-4 py-3 text-xs font-medium tabular-nums sm:text-sm ${isNight
                      ? "border-white/10 bg-white/[0.03] text-[#D4CEC3]"
                      : "border-[#E8CFA5] bg-[#FAF4E8]/70 text-[#5C4B3B]"
                    }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className={`h-3.5 w-3.5 ${isNight ? "text-[#F5C451]" : "text-[#C98A12]"
                        }`}
                      aria-hidden="true"
                    />
                    <strong
                      className={isNight ? "text-white" : "text-[#24160A]"}
                    >
                      {selectedPeriod.startDate} – {selectedPeriod.endDate}
                    </strong>
                  </span>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock
                      className={`h-3.5 w-3.5 ${isNight ? "text-[#F5C451]" : "text-[#C98A12]"
                        }`}
                      aria-hidden="true"
                    />
                    Age{" "}
                    <strong
                      className={isNight ? "text-white" : "text-[#24160A]"}
                    >
                      {selectedPeriod.startAge} – {selectedPeriod.endAge} yrs
                    </strong>{" "}
                    ({selectedPeriod.years} years)
                  </span>
                </div>

                {/* Active Progress Bar (when current) */}
                {selectedPeriod.isCurrent && (
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span
                        className={
                          isNight ? "text-[#D4CEC3]" : "text-[#5C4B3B]"
                        }
                      >
                        Chapter Progress
                      </span>
                      <span
                        className={`tabular-nums ${isNight ? "text-[#FDE68A]" : "text-[#92400E]"
                          }`}
                      >
                        {selectedPeriod.progressPercent}% Complete
                      </span>
                    </div>
                    <div
                      className={`h-2 w-full overflow-hidden rounded-full ${isNight ? "bg-white/12" : "bg-[#E7DAC5]"
                        }`}
                    >
                      <div
                        className="h-full rounded-full bg-linear-to-r from-[#D97706] via-[#F5C451] to-[#FFF3B0]"
                        style={{
                          width: `${Math.max(0, Math.min(100, selectedPeriod.progressPercent))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Full-Paragraph Editorial Narrative */}
                <div
                  className={`mt-6 space-y-4 border-l-2 pl-4 sm:pl-5 ${isNight ? "border-[#F5C451]/60" : "border-[#C98A12]/70"
                    }`}
                >
                  <p
                    className={`text-sm leading-[1.8] sm:text-[15.5px] ${isNight ? "text-[#FAF7F2]" : "text-[#24160A]"
                      }`}
                  >
                    {selectedPeriod.reading}
                  </p>
                  <p
                    className={`text-sm leading-[1.8] sm:text-[15px] ${isNight ? "text-[#D4CEC3]" : "text-[#4D3D2E]"
                      }`}
                  >
                    Spanning {selectedPeriod.years} years from age{" "}
                    {selectedPeriod.startAge} to {selectedPeriod.endAge},{" "}
                    {selectedPeriod.planet} Mahadasha{" "}
                    {selectedInfo.summary.charAt(0).toLowerCase() +
                      selectedInfo.summary.slice(1)}{" "}
                    During this chapter, aligning your daily habits and major
                    decisions with {selectedPeriod.planet}&apos;s{" "}
                    {selectedInfo.element.toLowerCase()} temperament helps
                    channel its momentum into lasting stability and personal
                    growth.
                  </p>
                </div>

                {/* Key Themes & Watchouts */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div
                    className={`rounded-2xl border p-4 ${isNight
                        ? "border-emerald-500/20 bg-emerald-500/[0.05]"
                        : "border-emerald-700/15 bg-emerald-50/70"
                      }`}
                  >
                    <p
                      className={`text-xs font-bold tracking-wider uppercase ${isNight ? "text-emerald-300" : "text-emerald-800"
                        }`}
                    >
                      Key Opportunities
                    </p>
                    <ul
                      className={`mt-2.5 space-y-1.5 text-xs leading-relaxed sm:text-[13px] ${isNight ? "text-[#D4CEC3]" : "text-[#3F352B]"
                        }`}
                    >
                      {selectedInfo.positiveEffects.slice(0, 2).map((item) => (
                        <li key={item} className="flex gap-2">
                          <span
                            aria-hidden="true"
                            className={
                              isNight ? "text-emerald-400" : "text-emerald-700"
                            }
                          >
                            ✦
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`rounded-2xl border p-4 ${isNight
                        ? "border-amber-500/20 bg-amber-500/[0.05]"
                        : "border-amber-700/15 bg-amber-50/80"
                      }`}
                  >
                    <p
                      className={`text-xs font-bold tracking-wider uppercase ${isNight ? "text-[#FDE68A]" : "text-[#92400E]"
                        }`}
                    >
                      Mindful Watchouts
                    </p>
                    <ul
                      className={`mt-2.5 space-y-1.5 text-xs leading-relaxed sm:text-[13px] ${isNight ? "text-[#D4CEC3]" : "text-[#3F352B]"
                        }`}
                    >
                      {selectedInfo.challengingEffects
                        .slice(0, 2)
                        .map((item) => (
                          <li key={item} className="flex gap-2">
                            <span
                              aria-hidden="true"
                              className={
                                isNight ? "text-[#F5C451]" : "text-[#C98A12]"
                              }
                            >
                              •
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>

                {/* Chapter Stepper Footer */}
                <div
                  className={`mt-6 flex items-center justify-between border-t pt-4 ${isNight ? "border-white/10" : "border-[#E8CFA5]"
                    }`}
                >
                  <button
                    type="button"
                    disabled={!prevPeriod}
                    onClick={() => prevPeriod && setSelectedId(prevPeriod.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${isNight
                        ? "border-white/15 bg-white/5 text-[#FAF7F2] hover:border-[#F5C451]/60"
                        : "border-[#E2C89E] bg-[#FAF4E8] text-[#24160A] hover:border-[#C98A12]"
                      }`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {prevPeriod ? prevPeriod.planet : "Start of Cycle"}
                    </span>
                  </button>

                  <span
                    className={`text-xs font-medium tabular-nums ${isNight ? "text-[#B8ADA0]" : "text-[#6B5A49]"
                      }`}
                  >
                    Chapter {selectedIndex + 1} of {mahadashas.length}
                  </span>

                  <button
                    type="button"
                    disabled={!nextPeriod}
                    onClick={() => nextPeriod && setSelectedId(nextPeriod.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${isNight
                        ? "border-white/15 bg-white/5 text-[#FAF7F2] hover:border-[#F5C451]/60"
                        : "border-[#E2C89E] bg-[#FAF4E8] text-[#24160A] hover:border-[#C98A12]"
                      }`}
                  >
                    <span>
                      {nextPeriod ? nextPeriod.planet : "End of Cycle"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
