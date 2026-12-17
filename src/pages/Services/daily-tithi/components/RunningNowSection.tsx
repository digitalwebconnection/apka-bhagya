import { useId, useState } from "react";
import Loader from "../../../../components/common/Loader";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Info,
  Moon,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Ripple from "../../../../components/ui/Ripple";
import SectionHeader from "./shared/SectionHeader";
import type {
  ChoghadiyaSlotItem,
  LiveRunningNowItem,
  TransitQuality,
} from "../types/panchang.types";

interface RunningNowSectionProps {
  items: LiveRunningNowItem[];
  isLoading: boolean;
  isNight?: boolean;
}

interface QualityPalette {
  primary: string;
  secondary: string;
  track: string;
  tickActive: string;
  tickMuted: string;
  textAccent: string;
  badgeClasses: string;
  dot: string;
  ripple: string;
  underlineGradient: string;
  slotRing: string;
  slotBg: string;
}

const QUALITY_PALETTES: Record<
  TransitQuality,
  { day: QualityPalette; night: QualityPalette }
> = {
  good: {
    day: {
      primary: "#059669",
      secondary: "#10B981",
      track: "rgba(5, 150, 105, 0.14)",
      tickActive: "#059669",
      tickMuted: "rgba(5, 150, 105, 0.18)",
      textAccent: "text-emerald-800",
      badgeClasses:
        "bg-emerald-500/12 text-emerald-900 border border-emerald-600/25",
      dot: "bg-emerald-600",
      ripple: "#10B981",
      underlineGradient: "from-transparent via-emerald-600 to-transparent",
      slotRing: "border-emerald-600/35",
      slotBg: "bg-emerald-500/10 hover:bg-emerald-500/16 text-emerald-950",
    },
    night: {
      primary: "#34D399",
      secondary: "#10B981",
      track: "rgba(52, 211, 153, 0.15)",
      tickActive: "#34D399",
      tickMuted: "rgba(52, 211, 153, 0.18)",
      textAccent: "text-emerald-300",
      badgeClasses:
        "bg-emerald-400/12 text-emerald-200 border border-emerald-400/30",
      dot: "bg-emerald-400",
      ripple: "#34D399",
      underlineGradient: "from-transparent via-emerald-400 to-transparent",
      slotRing: "border-emerald-400/40",
      slotBg: "bg-emerald-400/10 hover:bg-emerald-400/18 text-emerald-100",
    },
  },
  neutral: {
    day: {
      primary: "#D97706",
      secondary: "#F59E0B",
      track: "rgba(217, 119, 6, 0.14)",
      tickActive: "#D97706",
      tickMuted: "rgba(180, 83, 9, 0.18)",
      textAccent: "text-amber-800",
      badgeClasses:
        "bg-amber-500/12 text-amber-950 border border-amber-600/25",
      dot: "bg-amber-600",
      ripple: "#D97706",
      underlineGradient: "from-transparent via-amber-600 to-transparent",
      slotRing: "border-amber-600/35",
      slotBg: "bg-amber-500/10 hover:bg-amber-500/16 text-amber-950",
    },
    night: {
      primary: "#FBBF24",
      secondary: "#F59E0B",
      track: "rgba(251, 191, 36, 0.15)",
      tickActive: "#FBBF24",
      tickMuted: "rgba(251, 191, 36, 0.18)",
      textAccent: "text-amber-300",
      badgeClasses:
        "bg-amber-400/12 text-amber-200 border border-amber-400/30",
      dot: "bg-amber-400",
      ripple: "#FBBF24",
      underlineGradient: "from-transparent via-amber-400 to-transparent",
      slotRing: "border-amber-400/40",
      slotBg: "bg-amber-400/10 hover:bg-amber-400/18 text-amber-100",
    },
  },
  avoid: {
    day: {
      primary: "#E11D48",
      secondary: "#F43F5E",
      track: "rgba(225, 29, 72, 0.14)",
      tickActive: "#E11D48",
      tickMuted: "rgba(225, 29, 72, 0.18)",
      textAccent: "text-rose-800",
      badgeClasses:
        "bg-rose-500/12 text-rose-950 border border-rose-600/25",
      dot: "bg-rose-600",
      ripple: "#F43F5E",
      underlineGradient: "from-transparent via-rose-600 to-transparent",
      slotRing: "border-rose-600/35",
      slotBg: "bg-rose-500/10 hover:bg-rose-500/16 text-rose-950",
    },
    night: {
      primary: "#FB7185",
      secondary: "#F43F5E",
      track: "rgba(251, 113, 133, 0.16)",
      tickActive: "#FB7185",
      tickMuted: "rgba(251, 113, 133, 0.2)",
      textAccent: "text-rose-300",
      badgeClasses:
        "bg-rose-400/12 text-rose-200 border border-rose-400/30",
      dot: "bg-rose-400",
      ripple: "#FB7185",
      underlineGradient: "from-transparent via-rose-400 to-transparent",
      slotRing: "border-rose-400/40",
      slotBg: "bg-rose-400/10 hover:bg-rose-400/18 text-rose-100",
    },
  },
};

const URGENT_WARNING_COLORS = {
  day: {
    primary: "#EA580C",
    secondary: "#F97316",
    textAccent: "text-orange-700",
  },
  night: {
    primary: "#FB923C",
    secondary: "#FDBA74",
    textAccent: "text-orange-300",
  },
};

const STREAM_CODES: Record<LiveRunningNowItem["id"], string> = {
  tithi: "01",
  choghadiya: "02",
  hora: "03",
};

const BEGINNER_HELP: Record<
  LiveRunningNowItem["id"],
  { title: string; body: string }
> = {
  tithi: {
    title: "What is Tithi?",
    body: "A lunar day based on the Moon's angle from the Sun. Each fortnight (Paksha) has 15 Tithis.",
  },
  choghadiya: {
    title: "What is Choghadiya?",
    body: "Eight day and eight night time blocks used to pick supportive windows for travel, work, or new starts.",
  },
  hora: {
    title: "What is Hora?",
    body: "A planetary hour ruled by one of the seven classical planets, shaping the tone of actions begun then.",
  },
};

const DIAL_CX = 110;
const DIAL_CY = 110;
const RING_R = 76;

const CHRONO_TICKS = Array.from({ length: 36 }, (_, idx) => {
  const angleRad = (((idx / 36) * 360 - 90) * Math.PI) / 180;
  const major = idx % 3 === 0;
  const rInner = major ? 90 : 93;
  const rOuter = 101;
  return {
    x1: DIAL_CX + Math.cos(angleRad) * rInner,
    y1: DIAL_CY + Math.sin(angleRad) * rInner,
    x2: DIAL_CX + Math.cos(angleRad) * rOuter,
    y2: DIAL_CY + Math.sin(angleRad) * rOuter,
    major,
  };
});

function StreamGlyph({
  id,
  className,
}: {
  id: LiveRunningNowItem["id"];
  className?: string;
}) {
  switch (id) {
    case "tithi":
      return <Moon className={className} aria-hidden="true" />;
    case "choghadiya":
      return <Sparkles className={className} aria-hidden="true" />;
    case "hora":
    default:
      return <Clock className={className} aria-hidden="true" />;
  }
}

export default function RunningNowSection({
  items,
  isLoading,
  isNight = false,
}: RunningNowSectionProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [focusedId, setFocusedId] =
    useState<LiveRunningNowItem["id"]>("choghadiya");
  const [openHelpId, setOpenHelpId] = useState<LiveRunningNowItem["id"] | null>(
    null,
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const activeItem = items.find((i) => i.id === focusedId) ?? items[0];
  const choghadiyaItem = items.find((i) => i.id === "choghadiya");
  const choghadiyaTimeline: ChoghadiyaSlotItem[] =
    choghadiyaItem?.choghadiyaTimeline ?? [];

  const inspectedSlot =
    choghadiyaTimeline.find((s) => s.id === selectedSlotId) ??
    choghadiyaTimeline[0] ??
    null;

  const verdictItem = items.find((i) => i.verdictText) ?? items[0];
  const verdictQuality: TransitQuality =
    verdictItem?.verdictQuality ?? "neutral";
  const verdictPalette = isNight
    ? QUALITY_PALETTES[verdictQuality].night
    : QUALITY_PALETTES[verdictQuality].day;

  const minuteSpeechSummary = items
    .map((i) => `${i.label} ${i.badge}, ${i.remainingMinutes} minutes left`)
    .join(". ");

  return (
    <section
      id="running-now"
      aria-labelledby="running-now-heading"
      className="scroll-mt-32"
    >
      <SectionHeader
        id="running-now-heading"
        eyebrow="Live Transits"
        title="Running Right Now"
        subtitle="Real-time Tithi, Choghadiya and Hora active at this moment."
        icon={Timer}
        isNight={isNight}
        rightSlot={
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${isNight ? "text-emerald-300" : "text-emerald-800"}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${isNight ? "bg-emerald-400" : "bg-emerald-600"} ${prefersReducedMotion ? "" : "animate-pulse"}`}
            />
            Live
          </span>
        }
      />

      {isLoading ? (
        <Loader variant="section" label="Loading running muhurat…" className="mt-8" />
      ) : (
        <BlurFade delay={0.04} inView>
          {/* Throttled minute-level screen-reader announcement */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {verdictItem?.verdictText ? `${verdictItem.verdictText} ` : ""}
            {minuteSpeechSummary}
          </div>

          {/* 1. Plain-Language Verdict Banner above the 3 rings */}
          {verdictItem?.verdictText && (
            <div className="mt-5 flex justify-center">
              <div
                className={`inline-flex max-w-5xl items-center gap-2.5 rounded-full px-4 py-2 text-center text-[13px] leading-snug font-medium sm:text-sm ${verdictPalette.badgeClasses}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${verdictPalette.dot}`}
                />
                <span>{verdictItem.verdictText}</span>
              </div>
            </div>
          )}

          {/* 2. Open Chronometers Stage (swipeable snap carousel on mobile, 3-col grid on md+) */}
          <div className="relative mt-7">
            <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-3 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0 lg:gap-10">
              {items.map((item, idx) => {
                const quality: TransitQuality = item.quality ?? "neutral";
                const basePalette = isNight
                  ? QUALITY_PALETTES[quality].night
                  : QUALITY_PALETTES[quality].day;
                const isUrgent = Boolean(item.isUrgent);
                const urgentColors = isNight
                  ? URGENT_WARNING_COLORS.night
                  : URGENT_WARNING_COLORS.day;

                const ringPrimary = isUrgent
                  ? urgentColors.primary
                  : basePalette.primary;
                const ringSecondary = isUrgent
                  ? urgentColors.secondary
                  : basePalette.secondary;
                const heroColorClass = isUrgent
                  ? urgentColors.textAccent
                  : basePalette.textAccent;

                const isFocused = activeItem?.id === item.id;
                const isHelpOpen = openHelpId === item.id;
                const helpCopy = BEGINNER_HELP[item.id];

                const clampedProgress = Math.max(
                  2,
                  Math.min(100, item.progressPercent),
                );
                const litTickCount = Math.round((clampedProgress / 100) * 36);
                const tipAngleRad =
                  (((clampedProgress / 100) * 360 - 90) * Math.PI) / 180;
                const tipX = DIAL_CX + Math.cos(tipAngleRad) * RING_R;
                const tipY = DIAL_CY + Math.sin(tipAngleRad) * RING_R;
                const gradId = `grad-${uid}-${item.id}`;
                const heroText = item.heroCountdown ?? item.remainingLabel;
                const heroUnit = item.heroUnit ?? "";
                const qualityText =
                  item.qualityLabel ??
                  (quality === "good"
                    ? "Good"
                    : quality === "avoid"
                      ? "Avoid"
                      : "Neutral");

                return (
                  <article
                    key={item.id}
                    onMouseEnter={() => setFocusedId(item.id)}
                    onClick={() => setFocusedId(item.id)}
                    className="group relative flex min-w-[82%] shrink-0 snap-center cursor-pointer flex-col items-center text-center sm:min-w-[62%] md:min-w-0"
                  >
                    {/* Top Eyebrow + Semantic Quality Badge + Beginner Info Button */}
                    <div className="relative flex flex-col items-center gap-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] uppercase ${basePalette.textAccent}`}
                        >
                          <StreamGlyph id={item.id} className="h-3.5 w-3.5" />
                          <span>
                            {STREAM_CODES[item.id]} • {item.label}
                          </span>
                        </span>

                        <button
                          type="button"
                          aria-label={`What is ${item.label}?`}
                          aria-expanded={isHelpOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenHelpId((prev) =>
                              prev === item.id ? null : item.id,
                            );
                          }}
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
                            isNight
                              ? "border-white/20 text-[#CFC5B8] hover:border-white/40 hover:text-white"
                              : "border-[#1E1510]/20 text-[#5C4B40] hover:border-[#1E1510]/45 hover:text-[#1E1510]"
                          }`}
                        >
                          <Info className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Accessible Quality Pill (text + dot, never color alone) */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${basePalette.badgeClasses}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${basePalette.dot}`}
                          />
                          <span>{qualityText}</span>
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isNight ? "text-[#EFE6D8]" : "text-[#2D211A]"
                          }`}
                        >
                          {item.badge}
                          {item.id !== "tithi" && item.badgeSubtext
                            ? ` · ${item.badgeSubtext}`
                            : ""}
                        </span>
                      </div>

                      {/* Beginner Help Popover */}
                      {isHelpOpen && (
                        <div
                          role="dialog"
                          aria-label={helpCopy.title}
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute top-full z-30 mt-2 w-64 rounded-xl border p-3 text-left shadow-lg ${
                            isNight
                              ? "border-white/15 bg-[#19140F] text-[#FAF7F2]"
                              : "border-[#E3D4BC] bg-[#FFFDF9] text-[#1E1510]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold">{helpCopy.title}</p>
                            <button
                              type="button"
                              aria-label="Close help"
                              onClick={() => setOpenHelpId(null)}
                              className="rounded p-0.5 opacity-70 hover:opacity-100"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              isNight ? "text-[#CFC5B8]" : "text-[#4A3B31]"
                            }`}
                          >
                            {helpCopy.body}
                          </p>
                          <a
                            href="#panchang-details"
                            onClick={() => setOpenHelpId(null)}
                            className={`mt-2 inline-flex items-center gap-1 text-[11px] font-semibold underline-offset-2 hover:underline ${basePalette.textAccent}`}
                          >
                            <span>Learn Panchang basics</span>
                            <ArrowRight
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Circular 36-Tick Chronometer Gauge */}
                    <div
                      role="progressbar"
                      aria-label={`${item.label} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progressPercent}
                      className="relative mt-3 flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56"
                    >
                      {/* Gentle Ripple on Focused or Urgent Stream */}
                      {(isFocused || isUrgent) && !prefersReducedMotion && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                        >
                          <Ripple
                            mainCircleSize={108}
                            numCircles={3}
                            mainCircleOpacity={
                              isUrgent
                                ? isNight
                                  ? 0.3
                                  : 0.22
                                : isNight
                                  ? 0.22
                                  : 0.16
                            }
                            ringColor={ringPrimary}
                            fillTint="transparent"
                            className="[&>div]:top-1/2!"
                          />
                        </div>
                      )}

                      <motion.svg
                        aria-hidden="true"
                        viewBox="0 0 220 220"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        animate={
                          isUrgent && !prefersReducedMotion
                            ? { scale: [1, 1.018, 1] }
                            : undefined
                        }
                        transition={
                          isUrgent && !prefersReducedMotion
                            ? {
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }
                            : undefined
                        }
                      >
                        <defs>
                          <linearGradient
                            id={gradId}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor={ringPrimary} />
                            <stop offset="100%" stopColor={ringSecondary} />
                          </linearGradient>
                        </defs>

                        {/* 36 Radial Chronometer Ticks */}
                        {CHRONO_TICKS.map((tick, tickIdx) => {
                          const isLit = tickIdx < litTickCount;
                          return (
                            <line
                              key={tickIdx}
                              x1={tick.x1}
                              y1={tick.y1}
                              x2={tick.x2}
                              y2={tick.y2}
                              stroke={
                                isLit ? ringPrimary : basePalette.tickMuted
                              }
                              strokeOpacity={
                                isLit ? (tick.major ? 0.92 : 0.68) : 1
                              }
                              strokeWidth={tick.major ? 2 : 1.4}
                              strokeLinecap="round"
                            />
                          );
                        })}

                        {/* Base Subtle Circle Track */}
                        <circle
                          cx={DIAL_CX}
                          cy={DIAL_CY}
                          r={RING_R}
                          fill="none"
                          stroke={basePalette.track}
                          strokeWidth={5}
                        />

                        {/* Animated Circular Sweep Arc */}
                        <motion.circle
                          cx={DIAL_CX}
                          cy={DIAL_CY}
                          r={RING_R}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          transform={`rotate(-90 ${DIAL_CX} ${DIAL_CY})`}
                          initial={
                            prefersReducedMotion ? false : { pathLength: 0 }
                          }
                          animate={{ pathLength: clampedProgress / 100 }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { duration: 0.9, ease: "easeOut" }
                          }
                        />

                        {/* Slowly Rotating Inner Astrolabe Dashed Orbit */}
                        <motion.g
                          style={{
                            transformOrigin: `${DIAL_CX}px ${DIAL_CY}px`,
                          }}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { rotate: idx % 2 === 0 ? 360 : -360 }
                          }
                          transition={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  duration: 84,
                                  repeat: Infinity,
                                  ease: "linear",
                                }
                          }
                        >
                          <circle
                            cx={DIAL_CX}
                            cy={DIAL_CY}
                            r={62}
                            fill="none"
                            stroke={basePalette.tickMuted}
                            strokeWidth={1.1}
                            strokeDasharray="3 6"
                          />
                        </motion.g>

                        {/* Glowing Comet Tip Marker */}
                        {!prefersReducedMotion && (
                          <motion.circle
                            cx={tipX}
                            cy={tipY}
                            r={7.5}
                            fill={ringPrimary}
                            animate={{
                              scale: [0.9, 1.35, 0.9],
                              opacity: [0.32, 0.12, 0.32],
                            }}
                            transition={{
                              duration: 2.4,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        )}
                        <circle
                          cx={tipX}
                          cy={tipY}
                          r={3.8}
                          fill={isNight ? "#0B0907" : "#FFFBF4"}
                          stroke={ringPrimary}
                          strokeWidth={2}
                        />
                      </motion.svg>

                      {/* Center Hub: Countdown is Hero, Percentage is Secondary */}
                      <div
                        aria-live="off"
                        className={`relative z-10 flex h-29 w-29 flex-col items-center justify-center rounded-full transition-transform duration-300 ${
                          isFocused
                            ? "scale-[1.03]"
                            : "group-hover:scale-[1.02]"
                        } ${
                          isNight
                            ? "bg-radial from-[#1A140F] via-[#110D09] to-black"
                            : "bg-radial from-[#FFFDF9] via-[#FFFBF4] to-[#FDF5E6]"
                        }`}
                      >
                        <span
                          className={`font-heading text-2xl font-bold tracking-tight tabular-nums sm:text-[1.6rem] ${
                            isUrgent
                              ? heroColorClass
                              : isNight
                                ? "text-[#FAF7F2]"
                                : "text-[#1E1510]"
                          }`}
                        >
                          {heroText}
                        </span>
                        {heroUnit && (
                          <span
                            className={`text-[10px] font-semibold tracking-wider uppercase ${heroColorClass}`}
                          >
                            {heroUnit}
                          </span>
                        )}
                        <span
                          className={`mt-1 text-[11px] font-semibold tabular-nums ${
                            isNight ? "text-[#A79B8D]" : "text-[#6D5A4C]"
                          }`}
                        >
                          {item.progressPercent}% elapsed
                        </span>
                      </div>
                    </div>

                    {/* Bottom Open Typography Readout */}
                    <h3
                      className={`mt-3 font-heading text-lg leading-snug font-bold tabular-nums sm:text-xl ${
                        isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                      }`}
                    >
                      {item.title}
                    </h3>

                    {/* Tithi: Show end date + 15-dot Paksha progress; Others: subtitle */}
                    {item.id === "tithi" && item.pakshaStep ? (
                      <div className="mt-1 flex flex-col items-center gap-1.5">
                        {item.endDateLabel && (
                          <p
                            className={`text-[13px] font-medium tabular-nums ${
                              isNight ? "text-muted-dark" : "text-[#4A3B31]"
                            }`}
                          >
                            {item.endDateLabel}
                          </p>
                        )}
                        <div
                          role="img"
                          aria-label={`${item.badge} Paksha progress: ${item.pakshaStep} of 15`}
                          className="flex items-center gap-1"
                        >
                          {Array.from({ length: 15 }, (_, dotIdx) => {
                            const filled = dotIdx < (item.pakshaStep ?? 0);
                            return (
                              <span
                                key={dotIdx}
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                  filled
                                    ? basePalette.dot
                                    : isNight
                                      ? "bg-white/15"
                                      : "bg-[#1E1510]/15"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`mt-0.5 text-[13px] font-medium ${
                          isNight ? "text-muted-dark" : "text-[#4A3B31]"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    )}

                    {/* "Next up" Line on Every Card */}
                    {item.nextUpText && (
                      <p
                        className={`mt-1.5 text-xs font-medium tabular-nums ${
                          isNight ? "text-[#BDB1A3]" : "text-[#5C4B40]"
                        }`}
                      >
                        {item.nextUpText}
                      </p>
                    )}

                    <motion.span
                      aria-hidden="true"
                      animate={{
                        width: isFocused ? 72 : 36,
                        opacity: isFocused ? 0.95 : 0.4,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 320, damping: 28 }
                      }
                      className={`mt-3 block h-px rounded-full bg-linear-to-r ${basePalette.underlineGradient}`}
                    />
                  </article>
                );
              })}
            </div>
          </div>

          {/* 3. Color-Coded Upcoming Choghadiya Timeline Strip (replaces "Focused stream" tabs) */}
          {choghadiyaTimeline.length > 0 && (
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3" aria-hidden="true">
                <div
                  className={`h-px flex-1 bg-linear-to-r from-transparent ${
                    isNight
                      ? "via-[#3A2C1E] to-[#3A2C1E]"
                      : "via-[#DFC8A6] to-[#DFC8A6]"
                  }`}
                />
                <span
                  className={`text-xs font-semibold tracking-wider uppercase ${
                    isNight ? "text-[#B5A695]" : "text-[#6D5A4C]"
                  }`}
                >
                  Upcoming Choghadiya
                </span>
                <div
                  className={`h-px flex-1 bg-linear-to-r to-transparent ${
                    isNight
                      ? "from-[#3A2C1E] via-[#3A2C1E]"
                      : "from-[#DFC8A6] via-[#DFC8A6]"
                  }`}
                />
              </div>

              <div
                role="group"
                aria-label="Upcoming Choghadiya windows"
                className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible"
              >
                {choghadiyaTimeline.map((slot) => {
                  const slotPalette = isNight
                    ? QUALITY_PALETTES[slot.quality].night
                    : QUALITY_PALETTES[slot.quality].day;
                  const isSelected = inspectedSlot?.id === slot.id;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      aria-pressed={isSelected}
                      className={`flex min-w-35 shrink-0 flex-col items-start rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:min-w-0 ${
                        slotPalette.slotBg
                      } ${
                        isSelected
                          ? `${slotPalette.slotRing} ring-1 ${
                              isNight ? "ring-white/30" : "ring-[#1E1510]/20"
                            }`
                          : "border-transparent opacity-85 hover:opacity-100"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${slotPalette.dot}`}
                          />
                          <span>{slot.name}</span>
                        </span>
                        <span className="text-[10px] font-semibold uppercase opacity-80">
                          {slot.isCurrent
                            ? "Now"
                            : slot.isNight
                              ? "Night"
                              : "Day"}
                        </span>
                      </div>
                      <span className="mt-1 text-[11px] font-medium tabular-nums opacity-85">
                        {slot.startTimeLabel}
                      </span>
                      <span className="mt-0.5 text-[10px] font-semibold uppercase opacity-75">
                        {slot.qualityLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Slot Meaning Readout */}
              {inspectedSlot && (
                <p
                  className={`text-center text-[13px] ${
                    isNight ? "text-[#CFC5B8]" : "text-[#4A3B31]"
                  }`}
                >
                  <span
                    className={`font-semibold ${
                      isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                    }`}
                  >
                    {inspectedSlot.name} ({inspectedSlot.meaning})
                  </span>
                  <span aria-hidden="true" className="mx-1.5 opacity-60">
                    ·
                  </span>
                  <span className="tabular-nums">{inspectedSlot.timeRange}</span>
                  <span aria-hidden="true" className="mx-1.5 opacity-60">
                    ·
                  </span>
                  <span className="capitalize">{inspectedSlot.advice}</span>
                </p>
              )}
            </div>
          )}
        </BlurFade>
      )}
    </section>
  );
}
