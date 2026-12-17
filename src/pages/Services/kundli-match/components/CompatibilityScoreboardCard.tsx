import { useCallback, useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import NumberTicker from "../../../../components/ui/NumberTicker";
import type {
  KootaResult,
  MatchResultData,
  ScoreTier,
} from "../types/matchResult";

interface CompatibilityScoreboardCardProps {
  data: MatchResultData;
  isNight: boolean;
}

interface TierThemeConfig {
  primaryHex: string;
  dotClass: string;
  deltaBgDay: string;
  deltaBgNight: string;
  thumbRing: string;
  beamFrom: string;
  beamTo: string;
}

const TIER_THEMES: Record<ScoreTier, TierThemeConfig> = {
  weak: {
    primaryHex: "#EF4444",
    dotClass: "bg-red-500",
    deltaBgDay: "border-red-200 bg-red-50 text-red-800",
    deltaBgNight: "border-red-500/40 bg-red-500/15 text-red-200",
    thumbRing: "ring-red-500/35",
    beamFrom: "#FB7185",
    beamTo: "#EF4444",
  },
  average: {
    primaryHex: "#F59E0B",
    dotClass: "bg-amber-500",
    deltaBgDay: "border-amber-300 bg-amber-50 text-amber-900",
    deltaBgNight: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    thumbRing: "ring-amber-500/35",
    beamFrom: "#FACC15",
    beamTo: "#D97706",
  },
  good: {
    primaryHex: "#D4AF37",
    dotClass: "bg-amber-400",
    deltaBgDay: "border-emerald-300 bg-emerald-50 text-emerald-900",
    deltaBgNight: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
    thumbRing: "ring-amber-400/40",
    beamFrom: "#FACC15",
    beamTo: "#D97706",
  },
  excellent: {
    primaryHex: "#10B981",
    dotClass: "bg-emerald-500",
    deltaBgDay: "border-emerald-300 bg-emerald-50 text-emerald-900",
    deltaBgNight: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
    thumbRing: "ring-emerald-400/40",
    beamFrom: "#34D399",
    beamTo: "#10B981",
  },
};

const BENCHMARK_TIERS: {
  tier: ScoreTier;
  label: string;
  widthStyle: string;
  colorClass: string;
}[] = [
    {
      tier: "weak",
      label: "Weak",
      widthStyle: "50%",
      colorClass: "bg-rose-500/85 dark:bg-rose-500/80",
    },
    {
      tier: "average",
      label: "Average",
      widthStyle: "19.4444%",
      colorClass: "bg-orange-400/95 dark:bg-orange-500/85",
    },
    {
      tier: "good",
      label: "Good",
      widthStyle: "19.4444%",
      colorClass: "bg-yellow-400 dark:bg-yellow-400/90",
    },
    {
      tier: "excellent",
      label: "Excellent",
      widthStyle: "11.1112%",
      colorClass: "bg-emerald-500/90 dark:bg-emerald-500/90",
    },
  ];

const SHORT_KOOTA_LABELS: Record<string, string> = {
  varna: "Var",
  vashya: "Vas",
  tara: "Tar",
  yoni: "Yon",
  maitri: "Mai",
  gana: "Gan",
  bhakoot: "Bha",
  nadi: "Nad",
};

function getKootaPerformance(
  koota: KootaResult,
  isNight: boolean
): {
  barHex: string;
  badgeClass: string;
  levelLabel: string;
} {
  const ratio = koota.maxScore > 0 ? koota.score / koota.maxScore : 0;
  if (ratio >= 0.999) {
    return {
      barHex: "#10B981",
      badgeClass: isNight
        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
        : "border-emerald-300 bg-emerald-50 text-emerald-800",
      levelLabel: "Full",
    };
  }
  if (ratio >= 0.5) {
    return {
      barHex: "#F59E0B",
      badgeClass: isNight
        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
        : "border-amber-300 bg-amber-50 text-amber-900",
      levelLabel: "Partial",
    };
  }
  return {
    barHex: "#EF4444",
    badgeClass: isNight
      ? "border-red-500/40 bg-red-500/15 text-red-200"
      : "border-red-300 bg-red-50 text-red-800",
    levelLabel: "Low",
  };
}

function getOneLineVerdict(tier: ScoreTier): string {
  switch (tier) {
    case "excellent":
      return "Excellent match. Highly auspicious and recommended to proceed.";
    case "good":
      return "Good match. Recommended to proceed.";
    case "average":
      return "Average match. Workable with mutual understanding and guidance.";
    case "weak":
      return "Low match. Consult an astrologer before proceeding.";
  }
}

const RADIAL_TICK_COUNT = 36;
const DIAL_SIZE = 136;
const DIAL_CENTER = DIAL_SIZE / 2;

export default function CompatibilityScoreboardCard({
  data,
  isNight,
}: CompatibilityScoreboardCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const theme = TIER_THEMES[data.tier];

  // Pointer-tracking MagicCard spotlight
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  const handlePointerLeave = useCallback(() => {
    mouseX.set(-220);
    mouseY.set(-220);
  }, [mouseX, mouseY]);

  const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, ${isNight ? "rgba(250, 204, 21, 0.14)" : "rgba(217, 119, 6, 0.09)"
    }, transparent 78%)`;

  const clampedScore = Math.max(0, Math.min(data.maxScore, data.totalScore));
  const hasDecimal = !Number.isInteger(clampedScore);
  const percentMatch = Math.max(
    0,
    Math.min(100, Math.round((clampedScore / data.maxScore) * 100))
  );
  const deltaFromMin = Number((clampedScore - 18).toFixed(1));
  const isAboveMin = deltaFromMin >= 0;
  const thumbLeftPercent = Math.max(
    1.5,
    Math.min(98.5, (clampedScore / data.maxScore) * 100)
  );

  // Default highlighted koota = Nadi or first highest-scoring koota
  const defaultActiveKey = useMemo(() => {
    let best = data.kootas[data.kootas.length - 1];
    let bestRatio = -1;
    for (const k of data.kootas) {
      const ratio = k.maxScore > 0 ? k.score / k.maxScore : 0;
      if (ratio >= bestRatio) {
        bestRatio = ratio;
        best = k;
      }
    }
    return best?.key ?? "nadi";
  }, [data.kootas]);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const activeKoota =
    data.kootas.find((k) => k.key === (hoveredKey ?? defaultActiveKey)) ??
    data.kootas[0];
  const activePerf = activeKoota
    ? getKootaPerformance(activeKoota, isNight)
    : null;

  const scrollToKootas = () => {
    document.getElementById("koota-breakdown")?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  // Precompute 36 radial ticks starting at 12 o'clock (-90 deg)
  const ticks = useMemo(() => {
    return Array.from({ length: RADIAL_TICK_COUNT }, (_, i) => {
      const deg = (i / RADIAL_TICK_COUNT) * 360 - 90;
      const rad = (deg * Math.PI) / 180;
      const isMajorTick = i % 9 === 0;
      const rInner = isMajorTick ? 46 : 49;
      const rOuter = 61;
      const x1 = DIAL_CENTER + Math.cos(rad) * rInner;
      const y1 = DIAL_CENTER + Math.sin(rad) * rInner;
      const x2 = DIAL_CENTER + Math.cos(rad) * rOuter;
      const y2 = DIAL_CENTER + Math.sin(rad) * rOuter;
      const isFullLit = i < Math.floor(clampedScore);
      const isHalfLit =
        !isFullLit && i === Math.floor(clampedScore) && clampedScore % 1 >= 0.25;
      return { i, x1, y1, x2, y2, isMajorTick, isFullLit, isHalfLit };
    });
  }, [clampedScore]);

  const milestonePos = {
    x: DIAL_CENTER,
    y: DIAL_CENTER + 65.5,
  };

  const labelContrastClass = isNight ? "text-[#D6CCBC]" : "text-[#4A3728]";
  const verdictText = getOneLineVerdict(data.tier);

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden ${isNight
          ? ""
          : ""
        }`}
    >
      {/* Magic UI Pointer-Tracking Spotlight Glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlightBg }}
      />


      <div className="relative z-10 space-y-3">
        {/* SECTION A: Split Score Hero (Numeric KPI + 36-Tick Precision Radial Dial) */}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${theme.dotClass} ${prefersReducedMotion ? "" : "animate-pulse"
                  }`}
                aria-hidden="true"
              />
              <span
                className={`text-xs font-semibold tracking-wider uppercase ${labelContrastClass}`}
              >
                Compatibility Score
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-heading text-4xl leading-none font-bold tracking-tight text-(--tone-text) tabular-nums sm:text-[3.1rem]">
                <NumberTicker
                  value={clampedScore}
                  decimalPlaces={hasDecimal ? 1 : 0}
                  delay={0.05}
                />
              </span>
              <span
                className={`font-heading text-lg font-semibold tabular-nums ${labelContrastClass}`}
              >
                / {data.maxScore}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${isAboveMin
                    ? isNight
                      ? theme.deltaBgNight
                      : theme.deltaBgDay
                    : isNight
                      ? "border-red-500/40 bg-red-500/15 text-red-200"
                      : "border-red-200 bg-red-50 text-red-800"
                  }`}
              >
                {isAboveMin ? (
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isAboveMin ? "+" : ""}
                  {deltaFromMin} {isAboveMin ? "above" : "below"} 18 min
                </span>
              </span>
            </div>
          </div>

          {/* 36-Tick Radial Dial (one tick per Guna) */}
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={data.maxScore}
            aria-valuenow={clampedScore}
            aria-valuetext={`${clampedScore} out of ${data.maxScore} Gunas — ${percentMatch}% Match`}
            aria-label="Ashtakoota Guna Milan compatibility score"
            className="relative flex size-32 shrink-0 items-center justify-center sm:size-34"
          >
            <svg
              viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
              className="size-full overflow-visible"
              aria-hidden="true"
            >
              <circle
                cx={DIAL_CENTER}
                cy={DIAL_CENTER}
                r={39}
                fill="none"
                stroke={
                  isNight ? "rgba(255,255,255,0.14)" : "rgba(124,77,43,0.16)"
                }
                strokeWidth={1.25}
              />

              {ticks.map((t) => {
                const targetOpacity = t.isFullLit
                  ? 1
                  : t.isHalfLit
                    ? 0.6
                    : isNight
                      ? 0.24
                      : 0.26;
                const strokeColor =
                  t.isFullLit || t.isHalfLit
                    ? theme.primaryHex
                    : isNight
                      ? "#FFFFFF"
                      : "#7C4D2B";

                return (
                  <motion.line
                    key={t.i}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={strokeColor}
                    strokeWidth={t.isMajorTick ? 2.6 : 2}
                    strokeLinecap="round"
                    initial={
                      prefersReducedMotion
                        ? { opacity: targetOpacity }
                        : { opacity: 0.14 }
                    }
                    animate={{ opacity: targetOpacity }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                          delay: 0.06 + t.i * 0.015,
                          duration: 0.25,
                          ease: "easeOut",
                        }
                    }
                  />
                );
              })}

              {/* 18-Guna threshold marker */}
              <circle
                cx={milestonePos.x}
                cy={milestonePos.y}
                r={2.8}
                fill="#D4AF37"
              />
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-heading text-xl leading-none font-bold text-(--tone-text) tabular-nums">
                {percentMatch}%
              </span>
              <span
                className={`mt-1 text-xs font-semibold tracking-wider uppercase ${labelContrastClass}`}
              >
                Match
              </span>
            </div>
          </div>
        </div>

        {/* SECTION B: 4-Tier Vedic Benchmark Spectrum Bar */}
        <div
          className={`rounded-2xl border px-3.5 py-3 ${isNight
              ? "border-(--tone-border) bg-(--tone-surface)/70"
              : "border-[#E6DDD0] bg-[#FAF6EE]"
            }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold uppercase">
            <span className={`tracking-wider ${labelContrastClass}`}>
              Vedic Benchmark
            </span>
            <div className="flex flex-wrap items-center gap-1 tracking-wide">
              {BENCHMARK_TIERS.map((seg) => {
                const isActive = seg.tier === data.tier;
                return (
                  <span
                    key={seg.tier}
                    className={`rounded-full px-2 py-0.5 transition-colors ${isActive
                        ? isNight
                          ? "bg-gold/25 text-gold"
                          : "bg-brown/15 text-[#4A2B13]"
                        : isNight
                          ? "text-[#BFB39F]"
                          : "text-[#634E3C]"
                      }`}
                  >
                    {seg.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-(--tone-border)/45">
            {BENCHMARK_TIERS.map((seg) => (
              <div
                key={seg.tier}
                style={{ width: seg.widthStyle }}
                className={`h-full border-r border-white/50 last:border-r-0 dark:border-black/40 ${seg.colorClass}`}
              />
            ))}
          </div>

          <div className="relative -mt-3.5 h-4 w-full">
            <motion.div
              initial={
                prefersReducedMotion
                  ? { left: `${thumbLeftPercent}%` }
                  : { left: "1.5%" }
              }
              animate={{ left: `${thumbLeftPercent}%` }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }
              }
              className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ring-4 dark:border-card-dark ${theme.thumbRing}`}
              style={{ backgroundColor: theme.primaryHex }}
            />
          </div>

          <div
            className={`relative mt-1 h-5 w-full text-xs font-semibold tabular-nums ${labelContrastClass}`}
          >
            <span className="absolute top-0 left-0">0</span>
            <span className="absolute top-0 left-[50%] -translate-x-1/2 whitespace-nowrap text-(--tone-text)">
              18 Min
            </span>
            <span className="absolute top-0 left-[69.444%] -translate-x-1/2">
              25
            </span>
            <span className="absolute top-0 left-[88.889%] -translate-x-1/2">
              32
            </span>
            <span className="absolute top-0 right-0">36</span>
          </div>
        </div>

        {/* SECTION C: Performance-Colored 8 Koota Pulse Bars + Tooltip Details */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`font-semibold tracking-wider uppercase ${labelContrastClass}`}
            >
              8 Koota Pulse
            </span>
            <div className="inline-flex items-center gap-2.5 text-xs font-medium">
              <span className="inline-flex items-center gap-1 text-(--tone-text)">
                <span
                  className="h-2 w-2 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                Full
              </span>
              <span className="inline-flex items-center gap-1 text-(--tone-text)">
                <span
                  className="h-2 w-2 rounded-full bg-[#F59E0B]"
                  aria-hidden="true"
                />
                Partial
              </span>
              <span className="inline-flex items-center gap-1 text-(--tone-text)">
                <span
                  className="h-2 w-2 rounded-full bg-[#EF4444]"
                  aria-hidden="true"
                />
                Low
              </span>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {data.kootas.map((koota, idx) => {
              const fillPct =
                koota.maxScore > 0
                  ? Math.round((koota.score / koota.maxScore) * 100)
                  : 0;
              const perf = getKootaPerformance(koota, isNight);
              const isSelected = activeKoota?.key === koota.key;

              return (
                <button
                  key={koota.key}
                  type="button"
                  onClick={scrollToKootas}
                  onMouseEnter={() => setHoveredKey(koota.key)}
                  onFocus={() => setHoveredKey(koota.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  aria-label={`${koota.title}: ${koota.score} out of ${koota.maxScore}. ${koota.description}`}
                  className={`group/bar relative flex flex-col items-center gap-1 rounded-xl border px-1 py-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${isSelected
                      ? isNight
                        ? "border-gold/55 bg-(--tone-surface)"
                        : "border-brown/40 bg-[#FEF6E6]"
                      : isNight
                        ? "border-(--tone-border)/50 bg-(--tone-surface)/60 hover:border-gold/40"
                        : "border-[#EDE6DA] bg-[#FAF6EE] hover:border-[#C7B79E]"
                    }`}
                >
                  <span className="text-xs leading-none font-bold text-(--tone-text) tabular-nums">
                    {koota.score}/{koota.maxScore}
                  </span>

                  <div className="relative flex h-7 w-2.5 items-end overflow-hidden rounded-full bg-(--tone-border)/45">
                    <motion.div
                      className="w-full rounded-full"
                      style={{ backgroundColor: perf.barHex }}
                      initial={
                        prefersReducedMotion
                          ? { height: `${Math.max(12, fillPct)}%` }
                          : { height: "0%" }
                      }
                      animate={{ height: `${Math.max(12, fillPct)}%` }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                            delay: 0.15 + idx * 0.04,
                            duration: 0.5,
                            ease: "easeOut",
                          }
                      }
                    />
                  </div>

                  <span
                    className={`max-w-full truncate text-xs leading-none font-semibold ${labelContrastClass} group-hover/bar:text-(--tone-text)`}
                  >
                    {SHORT_KOOTA_LABELS[koota.key] ?? koota.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Koota Meaning Tooltip Panel */}
          {activeKoota && activePerf && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeKoota.key}
                role="tooltip"
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.16 }}
                className={`mt-2.5 flex items-start gap-2 rounded-2xl border px-3 py-2 text-xs ${isNight
                    ? "border-(--tone-border) bg-(--tone-surface)/85 text-(--tone-text)"
                    : "border-[#E6DDD0] bg-[#FAF6EE] text-ink-light"
                  }`}
              >
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 leading-snug">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-(--tone-text)">
                      {activeKoota.title} ({activeKoota.score}/
                      {activeKoota.maxScore})
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs leading-none font-semibold ${activePerf.badgeClass}`}
                    >
                      {activePerf.levelLabel}
                    </span>
                  </div>
                  <p className={`mt-0.5 ${labelContrastClass}`}>
                    {activeKoota.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* One-Line Verdict Replacing Threshold & Nadi Cards */}
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold sm:text-sm ${data.tier === "weak"
              ? isNight
                ? "border-red-500/40 bg-red-500/12 text-red-200"
                : "border-red-200 bg-red-50/90 text-red-900"
              : isNight
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-200"
                : "border-emerald-200 bg-emerald-50/90 text-emerald-900"
            }`}
        >
          {data.tier === "weak" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{verdictText}</span>
        </div>
      </div>
    </motion.div>
  );
}
