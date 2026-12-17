import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Heart,
  MousePointerClick,
  Stars,
  TrendingUp,
} from "lucide-react";
import BlurFade from "../../../../../components/ui/BlurFade";
import NumberTicker from "../../../../../components/ui/NumberTicker";
import type { computeLoveScore } from "../../utils/loveScore";

type LoveReportData = ReturnType<typeof computeLoveScore>;

interface SynastryCompatibilitySectionProps {
  report: LoveReportData;
  onCheck36Gun: () => void;
}

const PLANET_TAGS = [
  "Moon · Mind",
  "Venus · Passion",
  "Mercury · Dialogue",
  "Saturn · Longevity",
];

export default function SynastryCompatibilitySection({
  report,
  onCheck36Gun,
}: SynastryCompatibilitySectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activePillarKey, setActivePillarKey] = useState<string | null>(null);

  const activeKey = activePillarKey ?? report.pillars[0]?.key;
  const selected =
    report.pillars.find((p) => p.key === activeKey) ?? report.pillars[0];

  return (
    <BlurFade delay={0.16} className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--tone-border) pb-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-rose-500 uppercase">
            Love &amp; Synastry Report
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
            Overall Love Compatibility
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-300">
          <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Select a pillar to inspect</span>
        </span>
      </div>

      {/* 4-Column Interactive Pillar Selector Strip */}
      <div
        role="tablist"
        aria-label="Love compatibility pillars"
        className="grid grid-cols-2 border-b border-(--tone-border) lg:grid-cols-4"
      >
        {report.pillars.map((pillar, idx) => {
          const isActive = pillar.key === activeKey;
          return (
            <button
              key={pillar.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActivePillarKey(pillar.key)}
              className={`group relative cursor-pointer px-4 py-5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-rose-500/60 focus-visible:ring-inset ${
                isActive
                  ? "bg-rose-500/6"
                  : "hover:bg-rose-500/4"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold tracking-[0.14em] text-(--tone-body) uppercase">
                  {PLANET_TAGS[idx] ?? "Synastry"}
                </span>
                {!isActive && (
                  <ChevronRight
                    className="h-3.5 w-3.5 text-(--tone-body)/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-rose-500"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span
                  className={`text-sm font-bold transition-colors ${
                    isActive
                      ? "text-rose-500"
                      : "text-(--tone-text) group-hover:text-rose-500"
                  }`}
                >
                  {pillar.label.split("&")[0]?.trim()}
                </span>
                <span className="font-heading text-xl font-bold text-(--tone-text) tabular-nums">
                  <NumberTicker value={pillar.score} />%
                </span>
              </div>

              {isActive && (
                <motion.span
                  layoutId="active-pillar-underline"
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-rose-500 via-pink-500 to-gold"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Focused Bottom Split: Selected Pillar Deep-Dive + Highlights */}
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
        {selected && (
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.key}
                initial={{
                  opacity: prefersReducedMotion ? 1 : 0,
                  y: prefersReducedMotion ? 0 : 6,
                }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: prefersReducedMotion ? 1 : 0,
                  y: prefersReducedMotion ? 0 : -4,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.22,
                  ease: "easeOut",
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
                    {selected.label}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-600 dark:text-rose-300">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {selected.score >= 78
                      ? "Strong Resonance"
                      : selected.score >= 60
                        ? "Balanced Flow"
                        : "Needs Mindful Care"}
                  </span>
                </div>

                <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-(--tone-border)">
                  <motion.div
                    initial={{
                      width: prefersReducedMotion ? `${selected.score}%` : "0%",
                    }}
                    animate={{ width: `${selected.score}%` }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.6,
                      ease: "easeOut",
                    }}
                    className={`h-full rounded-full bg-linear-to-r ${selected.barClass}`}
                  />
                </div>

                <p className="mt-5 text-sm leading-relaxed text-(--tone-body)">
                  {report.input.yourName}&apos;s Moon in{" "}
                  <strong className="text-(--tone-text)">
                    {report.yourProfile.moonSign}
                  </strong>{" "}
                  and {report.input.partnerName}&apos;s Venus in{" "}
                  <strong className="text-(--tone-text)">
                    {report.partnerProfile.venusSign}
                  </strong>{" "}
                  create{" "}
                  {selected.score >= 75
                    ? "a naturally supportive rhythm that deepens emotional trust and mutual warmth effortlessly."
                    : "a complementary dynamic that grows stronger with patience, curiosity, and open dialogue."}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between border-t border-(--tone-border) pt-4 text-xs">
              <span className="text-(--tone-body)">
                Want full 36-Guna Ashtakoota?
              </span>
              <button
                type="button"
                onClick={onCheck36Gun}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-rose-500/90 underline-offset-4 transition-colors hover:text-rose-500 hover:underline focus-visible:underline focus-visible:outline-none"
              >
                <span>Check 36 Gun Matching</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Right: Key Relationship Highlights */}
        <div className="border-t border-(--tone-border) pt-8 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-rose-500 uppercase">
            <Stars className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Synastry Insights</span>
          </p>
          <h3 className="mt-1 font-heading text-xl font-bold text-(--tone-text)">
            Key Relationship Highlights
          </h3>

          <ul className="mt-5 space-y-4">
            {report.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-(--tone-text)"
              >
                <Heart
                  className="mt-1 h-4 w-4 shrink-0 fill-rose-500 text-rose-500"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BlurFade>
  );
}
