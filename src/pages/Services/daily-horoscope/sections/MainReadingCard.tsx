import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Briefcase, Heart, HeartPulse, Sparkles } from "lucide-react";
import type { HoroscopeResult } from "../../../../lib/horoscopeService";
import { useTheme } from "../../../../hooks/useTheme";
import MonthlyBreakdown from "./MonthlyBreakdown";
import YearlyBreakdown from "./YearlyBreakdown";

interface MainReadingCardProps {
  data: HoroscopeResult;
}

type PillarKey = "love" | "career" | "health";

export default function MainReadingCard({ data }: MainReadingCardProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<PillarKey>("love");
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  const avgScore = Math.round(
    (data.scores.love + data.scores.career + data.scores.health) / 3,
  );

  const periodHeading =
    data.period === "monthly"
      ? "Month Energy Balance"
      : data.period === "yearly"
        ? "Year Energy Balance"
        : "Cosmic Energy Balance";

  const pillars = [
    {
      key: "love" as const,
      label: "Love",
      fullLabel: "Love & Harmony",
      score: data.scores.love,
      color: "#F43F5E",
      glow: "rgba(244, 63, 94, 0.45)",
      icon: Heart,
      highlight: data.areas.love.summary,
    },
    {
      key: "career" as const,
      label: "Career",
      fullLabel: "Career & Focus",
      score: data.scores.career,
      color: "#FACC15",
      glow: "rgba(250, 204, 21, 0.45)",
      icon: Briefcase,
      highlight: data.areas.career.summary,
    },
    {
      key: "health" as const,
      label: "Vitality",
      fullLabel: "Vitality & Health",
      score: data.scores.health,
      color: "#10B981",
      glow: "rgba(16, 185, 129, 0.45)",
      icon: HeartPulse,
      highlight: data.areas.health.summary,
    },
  ];

  const activePillar =
    pillars.find((p) => p.key === selected) ?? pillars[0];

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Open Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--tone-border)] pb-4">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] uppercase ${goldText}`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Planetary Alignment
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[var(--tone-text)] sm:text-3xl">
              {periodHeading}
            </h2>
          </div>

          <div className="text-right">
            <span className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--tone-body)]">
              Overall Harmony
            </span>
            <span className={`font-heading text-2xl font-bold leading-none ${goldText}`}>
              {avgScore}%
            </span>
          </div>
        </div>

        {/* Interactive 3D Crystal Energy Bars + Live Transit Highlights */}
        <div className="mt-8 grid items-stretch gap-8 sm:grid-cols-12">
          {/* Left: 3 Interactive Frosted-Glass 3D Crystal Columns */}
          <div className="flex items-end justify-center gap-5 sm:col-span-6 sm:justify-start sm:gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = pillar.key === selected;

              return (
                <button
                  key={pillar.key}
                  type="button"
                  onClick={() => setSelected(pillar.key)}
                  onMouseEnter={() => setSelected(pillar.key)}
                  aria-pressed={isActive}
                  className="group flex cursor-pointer flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  <span
                    className={`mb-2 font-mono text-sm font-bold transition-colors ${
                      isActive ? "text-[var(--tone-text)]" : "text-[var(--tone-body)]"
                    }`}
                  >
                    {pillar.score}%
                  </span>

                  {/* 3D Crystal Glass Vessel */}
                  <div
                    className={`relative flex h-44 w-14 items-end overflow-hidden rounded-2xl border p-1 backdrop-blur-md transition-all duration-200 sm:h-48 sm:w-16 ${
                      isActive
                        ? isNight
                          ? "border-white/30 bg-white/[0.07] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.8)] -translate-y-1"
                          : "border-[#CA8A04]/45 bg-white/80 shadow-[0_18px_34px_-10px_rgba(202,138,4,0.22)] -translate-y-1"
                        : isNight
                          ? "border-white/10 bg-white/[0.03] opacity-80 hover:opacity-100"
                          : "border-[var(--tone-border)] bg-white/50 opacity-85 hover:opacity-100"
                    }`}
                  >
                    {/* Specular glass reflection streak */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-2 left-1.5 z-20 w-1 rounded-full bg-gradient-to-b from-white/40 via-white/10 to-transparent"
                    />

                    {/* Rising Luminous Crystal Bar */}
                    <motion.div
                      className="relative w-full rounded-xl"
                      style={{
                        background: `linear-gradient(180deg, ${pillar.color} 0%, ${pillar.color}99 55%, ${pillar.color}40 100%)`,
                        boxShadow: isActive ? `0 0 24px ${pillar.glow}` : "none",
                      }}
                      initial={
                        prefersReducedMotion
                          ? { height: `${pillar.score}%` }
                          : { height: "12%" }
                      }
                      animate={{ height: `${pillar.score}%` }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.65,
                        ease: "easeOut",
                      }}
                    >
                      {/* Top crystal meniscus highlight */}
                      <div
                        aria-hidden="true"
                        className="h-1.5 w-full rounded-t-xl bg-white/50"
                      />
                    </motion.div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{ color: pillar.color }}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-xs font-semibold ${
                        isActive
                          ? "text-[var(--tone-text)]"
                          : "text-[var(--tone-body)]"
                      }`}
                    >
                      {pillar.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Key Transit Highlight for Selected Pillar */}
          <div className="flex flex-col justify-between border-t border-[var(--tone-border)] pt-6 sm:col-span-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.key}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: activePillar.color,
                      boxShadow: `0 0 10px ${activePillar.glow}`,
                    }}
                  />
                  <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--tone-body)]">
                    Transit Highlight
                  </span>
                </div>

                <h3 className="mt-2 font-heading text-xl font-bold text-[var(--tone-text)]">
                  {activePillar.fullLabel}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[var(--tone-body)]">
                  {activePillar.highlight}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Sign Keywords Strip */}
            <div className="mt-6 border-t border-[var(--tone-border)] pt-4">
              <span className="block text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--tone-body)]">
                Key Themes
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {data.signInfo.keywords.map((kw) => (
                  <span
                    key={kw}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      isNight
                        ? "border-white/12 bg-white/[0.04] text-[var(--tone-text)]"
                        : "border-[var(--tone-border)] bg-[var(--tone-surface)] text-[var(--tone-text)]"
                    }`}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Period-specific breakdowns */}
        {data.period === "monthly" && data.weeks && (
          <MonthlyBreakdown weeks={data.weeks} />
        )}
        {data.period === "yearly" && data.quarters && (
          <YearlyBreakdown
            quarters={data.quarters}
            bestMonths={data.bestMonths}
            carefulMonths={data.carefulMonths}
          />
        )}
      </div>
    </div>
  );
}
