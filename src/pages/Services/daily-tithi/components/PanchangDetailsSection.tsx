import { useEffect, useId, useState } from "react";
import Loader from "../../../../components/common/Loader";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  CalendarRange,
  Compass,
  Feather,
  Flame,
  History,
  Leaf,
  Moon,
  MoonStar,
  Pause,
  Play,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  type LucideIcon,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import OrbitingCircles from "../../../../components/ui/OrbitingCircles";
import SectionHeader from "./shared/SectionHeader";
import type {
  PanchangData,
  PanchangDetailItem,
} from "../types/panchang.types";

interface PanchangDetailsSectionProps {
  data: PanchangData;
  isLoading: boolean;
  isNight?: boolean;
}

interface CoreLimbConfig {
  code: string;
  key: string;
  label: string;
  descriptor: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  angleDeg: number;
}

const TWILIGHT_STARS = [
  { cx: 88, cy: 76, r: 1.4 },
  { cx: 126, cy: 48, r: 1.7 },
  { cx: 174, cy: 34, r: 1.3 },
  { cx: 218, cy: 42, r: 1.6 },
  { cx: 256, cy: 64, r: 1.4 },
  { cx: 294, cy: 96, r: 1.2 },
] as const;

const SUN_RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function parseTime12hToMinutes(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function formatDurationHm(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function computeArcPoint(progress: number): {
  x: number;
  y: number;
  progressPath: string;
} {
  const cx = 180;
  const cy = 126;
  const rx = 144;
  const ry = 102;
  const clamped = Math.max(0.14, Math.min(0.86, progress));
  const theta = Math.PI * (1 - clamped);
  const x = cx + rx * Math.cos(theta);
  const y = cy - ry * Math.sin(theta);
  return {
    x,
    y,
    progressPath: `M 36 126 A ${rx} ${ry} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`,
  };
}

const EPOCH_META: ReadonlyArray<{
  key: string;
  shortLabel: string;
  icon: LucideIcon;
}> = [
  { key: "vikram", shortLabel: "Vikram Samvat", icon: CalendarRange },
  { key: "shaka", shortLabel: "Shaka Samvat", icon: History },
  { key: "ritu", shortLabel: "Ritu (Season)", icon: Leaf },
  { key: "amanta", shortLabel: "Maasa (Amanta)", icon: Flame },
  { key: "purnimanta", shortLabel: "Maasa (Purnimanta)", icon: Sun },
];

const NAKSHATRA_TICKS = Array.from({ length: 27 }, (_, idx) => {
  const angle = (idx / 27) * Math.PI * 2;
  const rInner = idx % 3 === 0 ? 132 : 136;
  const rOuter = 142;
  return {
    x1: 160 + Math.cos(angle) * rInner,
    y1: 160 + Math.sin(angle) * rInner,
    x2: 160 + Math.cos(angle) * rOuter,
    y2: 160 + Math.sin(angle) * rOuter,
    major: idx % 3 === 0,
  };
});

const PENTAGON_ANGLES_DEG = [-90, -18, 54, 126, 198] as const;

function findDetail(
  details: PanchangDetailItem[],
  key: string,
  fallbackLabel: string,
): PanchangDetailItem {
  return (
    details.find((item) => item.key === key) ?? {
      key,
      label: fallbackLabel,
      value: "—",
      icon: "tithi",
    }
  );
}

export default function PanchangDetailsSection({
  data,
  isLoading,
  isNight = false,
}: PanchangDetailsSectionProps) {
  const svgId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [isDialPaused, setIsDialPaused] = useState<boolean>(false);

  const tithi = findDetail(data.details, "tithi", "Tithi");
  const nakshatra = findDetail(data.details, "nakshatra", "Nakshatra");
  const yoga = findDetail(data.details, "yoga", "Yoga");
  const karana = findDetail(data.details, "karana", "Karana");
  const paksha = findDetail(data.details, "paksha", "Paksha");
  const weekday = findDetail(data.details, "weekday", "Weekday");

  const coreLimbs: CoreLimbConfig[] = [
    {
      code: "01",
      key: "tithi",
      label: "Tithi",
      descriptor: `Lunar day • ${paksha.value}`,
      value: tithi.value,
      subtext: tithi.subtext,
      icon: Moon,
      angleDeg: PENTAGON_ANGLES_DEG[0],
    },
    {
      code: "02",
      key: "nakshatra",
      label: "Nakshatra",
      descriptor: "Lunar constellation mansion",
      value: nakshatra.value,
      subtext: nakshatra.subtext,
      icon: Sparkles,
      angleDeg: PENTAGON_ANGLES_DEG[1],
    },
    {
      code: "03",
      key: "yoga",
      label: "Yoga",
      descriptor: "Luni-solar alignment",
      value: yoga.value,
      subtext: yoga.subtext,
      icon: Compass,
      angleDeg: PENTAGON_ANGLES_DEG[2],
    },
    {
      code: "04",
      key: "karana",
      label: "Karana",
      descriptor: "Half-tithi division",
      value: karana.value,
      subtext: karana.subtext,
      icon: Feather,
      angleDeg: PENTAGON_ANGLES_DEG[3],
    },
    {
      code: "05",
      key: "weekday",
      label: "Vara (Weekday)",
      descriptor: paksha.label,
      value: weekday.value,
      subtext: paksha.value,
      icon: CalendarDays,
      angleDeg: PENTAGON_ANGLES_DEG[4],
    },
  ];

  // Auto-cycle the 5 limbs cleanly on the dial when idle
  useEffect(() => {
    if (prefersReducedMotion || isInteracting || isDialPaused || isLoading) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % coreLimbs.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [
    prefersReducedMotion,
    isInteracting,
    isDialPaused,
    isLoading,
    coreLimbs.length,
  ]);

  const activeLimb = coreLimbs[activeIndex] ?? coreLimbs[0];
  const activeAngleRad = (activeLimb.angleDeg * Math.PI) / 180;
  const rayTargetX = 160 + Math.cos(activeAngleRad) * 112;
  const rayTargetY = 160 + Math.sin(activeAngleRad) * 112;

  // Compute Solar & Lunar horizon positions for the Dual Astronomical Horizon Domes
  const daylightSpan = Math.max(60, data.sunsetMinutes - data.sunriseMinutes);
  const solarProgressRaw =
    (data.referenceTimeMinutes - data.sunriseMinutes) / daylightSpan;
  const solarArc = computeArcPoint(solarProgressRaw);
  const daylightDuration = formatDurationHm(daylightSpan);

  const moonriseMins = parseTime12hToMinutes(data.moonrise);
  const moonsetMins = parseTime12hToMinutes(data.moonset);
  const lunarSpan =
    moonriseMins !== null && moonsetMins !== null
      ? moonsetMins >= moonriseMins
        ? moonsetMins - moonriseMins
        : moonsetMins + 1440 - moonriseMins
      : 615;
  const lunarProgressRaw =
    moonriseMins !== null
      ? ((data.referenceTimeMinutes >= moonriseMins
          ? data.referenceTimeMinutes
          : data.referenceTimeMinutes + 1440) -
          moonriseMins) /
        Math.max(60, lunarSpan)
      : 0.62;
  const lunarArc = computeArcPoint(lunarProgressRaw);
  const lunarDuration = formatDurationHm(lunarSpan);

  const isWaning = paksha.value.toLowerCase().includes("krishna");
  const pakshaPhaseLabel = isWaning ? "Krishna • Waning" : "Shukla • Waxing";

  return (
    <section
      id="panchang-details"
      tabIndex={-1}
      aria-labelledby="panchang-details-heading"
      className="panchang-section-anchor py-2 sm:py-4"
    >
      {/* Open Editorial Header (zero enclosing box) */}
      <SectionHeader
        id="panchang-details-heading"
        eyebrow="Core Five Limbs"
        title="Today's Panchang Details"
        subtitle="Tithi, Nakshatra, Yoga, Karana, lunar calendar epochs, and daily rise/set timings."
        icon={CalendarDays}
        isNight={isNight}
        rightSlot={
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isNight ? "text-[#B8ADA0]" : "text-[#7C4D2B]"
            }`}
          >
            <CalendarDays
              className={`h-3.5 w-3.5 ${isNight ? "text-[#FACC15]" : "text-amber-700"}`}
              aria-hidden="true"
            />
            <span
              className={`tabular-nums ${isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"}`}
            >
              {data.formattedShortDate}
            </span>
          </div>
        }
      />

      {/* Delicate tapered golden divider */}
      <div
        aria-hidden="true"
        className={`mt-5 h-px w-full bg-linear-to-r to-transparent ${
          isNight
            ? "from-[#FACC15]/40 via-[#3A2C1E]"
            : "from-amber-500/40 via-[#DFC8A6]"
        }`}
      />

      {isLoading ? (
        <Loader variant="section" label="Loading Panchang details…" className="mt-8" />
      ) : (
        <div className="mt-8 space-y-10">
          {/* Part 1: Interactive Animated Panch-Anga Celestial Dial + Boxless Editorial Ledger */}
          <BlurFade delay={0} offset={10}>
            <div
              onMouseEnter={() => setIsInteracting(true)}
              onMouseLeave={() => setIsInteracting(false)}
              onFocus={() => setIsInteracting(true)}
              onBlur={() => setIsInteracting(false)}
              className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10"
            >
              {/* Left: Animated Circular Panch-Anga Dial */}
              <div className="relative flex flex-col items-center justify-center lg:col-span-5">
                <div className="relative flex h-75 w-75 items-center justify-center sm:h-[336px] sm:w-[336px]">
                  {/* Soft ambient warm golden glow */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-6 rounded-full bg-radial to-transparent blur-xl ${
                      isNight
                        ? "from-[#FACC15]/16 via-amber-500/8"
                        : "from-amber-300/30 via-amber-200/12"
                    }`}
                  />

                  {/* Magic UI Orbiting Celestial Star Dots */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <OrbitingCircles
                      radius={144}
                      duration={38}
                      iconSize={10}
                      pathColor={
                        isNight
                          ? "rgba(250, 204, 21, 0.2)"
                          : "rgba(180, 83, 9, 0.16)"
                      }
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isNight
                            ? "bg-[#FACC15] shadow-[0_0_8px_rgba(250,204,21,0.85)]"
                            : "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                        }`}
                      />
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400/80" />
                      <span className="h-2 w-2 rounded-full bg-orange-400/85" />
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-600/75" />
                    </OrbitingCircles>
                  </div>

                  {/* Rotating 27-Nakshatra SVG Tick Ring + Active Radial Beam */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 320 320"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <g className="orbit-ring-spin-reverse">
                      {NAKSHATRA_TICKS.map((tick, idx) => (
                        <line
                          key={idx}
                          x1={tick.x1}
                          y1={tick.y1}
                          x2={tick.x2}
                          y2={tick.y2}
                          stroke={
                            isNight
                              ? tick.major
                                ? "#FACC15"
                                : "#FDE68A"
                              : tick.major
                                ? "#B45309"
                                : "#D97706"
                          }
                          strokeOpacity={tick.major ? 0.42 : 0.2}
                          strokeWidth={tick.major ? 1.5 : 1}
                          strokeLinecap="round"
                        />
                      ))}
                    </g>

                    {/* Inner orbital track */}
                    <circle
                      cx="160"
                      cy="160"
                      r="112"
                      fill="none"
                      stroke={isNight ? "#4B3B28" : "#DFC8A6"}
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />

                    {/* Animated radial ray connecting center medallion to active orb */}
                    <motion.line
                      x1="160"
                      y1="160"
                      animate={{ x2: rayTargetX, y2: rayTargetY }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 220, damping: 26 }
                      }
                      stroke={isNight ? "#FACC15" : "#D97706"}
                      strokeOpacity="0.48"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* 5 Interactive Orbital Limb Orbs */}
                  {coreLimbs.map((limb, idx) => {
                    const LimbIcon = limb.icon;
                    const isActive = idx === activeIndex;
                    const rad = (limb.angleDeg * Math.PI) / 180;
                    // Percentage position inside the 320-unit coordinate circle (112 / 320 = 35%)
                    const leftPct = 50 + Math.cos(rad) * 35;
                    const topPct = 50 + Math.sin(rad) * 35;

                    return (
                      <motion.button
                        key={limb.key}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        aria-label={`${limb.label}: ${limb.value}`}
                        aria-pressed={isActive}
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                        }}
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { scale: isActive ? 1.18 : 1 }
                        }
                        transition={{ type: "spring", stiffness: 320, damping: 22 }}
                        className={`absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:h-12 sm:w-12 ${
                          isActive
                            ? isNight
                              ? "border-[#FACC15] bg-linear-to-br from-[#FACC15] to-[#D97706] text-[#140E08] shadow-[0_8px_22px_-4px_rgba(250,204,21,0.5)]"
                              : "border-amber-500 bg-linear-to-br from-amber-500 to-amber-700 text-white shadow-[0_8px_22px_-4px_rgba(217,119,6,0.55)]"
                            : isNight
                              ? "border-[#3A2C1E] bg-[#18120D] text-[#FACC15] shadow-xs hover:border-[#FACC15]/60 hover:bg-[#221A12]"
                              : "border-[#DFC8A6] bg-[#FFFDF9] text-amber-800 shadow-xs hover:border-amber-400 hover:bg-amber-50"
                        }`}
                      >
                        <LimbIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </motion.button>
                    );
                  })}

                  {/* Central Luminous Circular Medallion */}
                  <div
                    className={`relative z-10 flex h-38 w-38 flex-col items-center justify-center rounded-full border p-4 text-center sm:h-42 sm:w-42 ${
                      isNight
                        ? "border-[#4B3A26] bg-radial from-[#251C13] via-[#17120D] to-[#0E0B08] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85)]"
                        : "border-[#DFC8A6] bg-radial from-white via-[#FFF9EE] to-[#FAE9C8] shadow-[0_14px_34px_-12px_rgba(124,77,43,0.28)]"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-1.5 rounded-full border border-dashed ${
                        isNight ? "border-[#FACC15]/25" : "border-amber-600/25"
                      }`}
                    />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeLimb.key}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, scale: 0.92, y: 5 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0.9 }
                            : { opacity: 0, scale: 0.92, y: -5 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.24,
                          ease: "easeOut",
                        }}
                        className="relative z-10 flex flex-col items-center"
                      >
                        <span
                          className={`text-[10px] font-bold tracking-[0.16em] uppercase ${
                            isNight ? "text-[#FACC15]" : "text-amber-800"
                          }`}
                        >
                          {activeLimb.code} • {activeLimb.label.split(" ")[0]}
                        </span>
                        <span
                          className={`mt-1 font-heading text-lg leading-snug font-bold sm:text-xl ${
                            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                          }`}
                        >
                          {activeLimb.value}
                        </span>
                        {activeLimb.subtext && (
                          <span
                            className={`mt-1 text-[11px] font-semibold ${
                              isNight ? "text-[#FDE68A]" : "text-amber-700"
                            }`}
                          >
                            {activeLimb.subtext}
                          </span>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Minimal circular Pause/Play toggle for WCAG 2.2.2 auto-cycling control */}
                {!prefersReducedMotion && (
                  <button
                    type="button"
                    onClick={() => setIsDialPaused((p) => !p)}
                    aria-label={
                      isDialPaused
                        ? "Play dial rotation"
                        : "Pause dial rotation"
                    }
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      isNight
                        ? "text-[#B8ADA0] hover:bg-[#1E1710] hover:text-[#FAF7F2]"
                        : "text-[#7C6A5C] hover:bg-amber-100/60 hover:text-[#1E1510]"
                    }`}
                  >
                    {isDialPaused ? (
                      <>
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>Resume cycle</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" aria-hidden="true" />
                        <span>Pause cycle</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Right: Boxless Interactive Editorial Limb Ledger (hairlines only, zero boxes) */}
              <div className="min-w-0 lg:col-span-7">
                <div
                  className={`divide-y ${
                    isNight ? "divide-[#2E2419]" : "divide-[#EBDCC4]"
                  }`}
                >
                  {coreLimbs.map((limb, idx) => {
                    const LimbIcon = limb.icon;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={limb.key}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className="group relative flex w-full items-center justify-between gap-2.5 py-3.5 pr-1 pl-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:gap-4 sm:py-4 sm:pr-2 sm:pl-4"
                      >
                        {/* Soft organic gradient wash behind active row (zero border box) */}
                        {isActive && (
                          <motion.span
                            layoutId="panchang-active-limb-wash"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 320, damping: 30 }
                            }
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 -z-10 bg-linear-to-r to-transparent ${
                              isNight
                                ? "from-[#FACC15]/14 via-[#FACC15]/5"
                                : "from-amber-200/35 via-amber-100/15"
                            }`}
                          />
                        )}

                        {/* Sliding vertical amber indicator bar */}
                        {isActive && (
                          <motion.span
                            layoutId="panchang-active-limb-bar"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 380, damping: 32 }
                            }
                            aria-hidden="true"
                            className={`absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full ${
                              isNight ? "bg-[#FACC15]" : "bg-amber-600"
                            }`}
                          />
                        )}

                        <div className="flex min-w-0 items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all ${
                              isActive
                                ? isNight
                                  ? "border-[#FACC15] bg-[#FACC15] text-[#140E08] shadow-xs"
                                  : "border-amber-500 bg-amber-600 text-white shadow-xs"
                                : isNight
                                  ? "border-[#3A2C1E] bg-[#18120D] text-[#FACC15] group-hover:border-[#FACC15]/55"
                                  : "border-[#E5D3B3] bg-[#FFFDF9] text-amber-800 group-hover:border-amber-400"
                            }`}
                          >
                            <LimbIcon className="h-4 w-4" aria-hidden="true" />
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-bold tracking-widest tabular-nums ${
                                  isNight ? "text-[#FACC15]/85" : "text-amber-800/80"
                                }`}
                              >
                                {limb.code}
                              </span>
                              <span
                                className={`text-xs font-bold tracking-[0.12em] uppercase transition-colors ${
                                  isActive
                                    ? isNight
                                      ? "text-[#FACC15]"
                                      : "text-amber-900"
                                    : isNight
                                      ? "text-[#B8ADA0] group-hover:text-[#FAF7F2]"
                                      : "text-[#615247] group-hover:text-[#1E1510]"
                                }`}
                              >
                                {limb.label}
                              </span>
                            </div>
                            <p
                              className={`mt-0.5 truncate text-[13px] ${
                                isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                              }`}
                            >
                              {limb.descriptor}
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 max-w-[46%] text-right sm:max-w-none sm:shrink-0">
                      <span
                        className={`block font-heading text-base font-bold tracking-tight transition-colors sm:text-xl ${
                          isActive
                            ? isNight
                              ? "text-[#FAF7F2]"
                              : "text-[#1E1510]"
                            : isNight
                              ? "text-[#DDD2C5]"
                              : "text-[#3B2B1E]"
                        }`}
                      >
                        {limb.value}
                      </span>
                      {limb.subtext && (
                        <span
                          className={`mt-0.5 block text-[13px] font-semibold ${
                            isNight ? "text-[#FDE68A]" : "text-amber-800"
                          }`}
                        >
                          {limb.subtext}
                        </span>
                      )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </BlurFade>

          {/* Part 2: Boxless Dual Astronomical Horizon Domes (Solar & Lunar Journeys) */}
          <BlurFade delay={0.08} offset={10}>
            <div className="pt-2">
              <div
                className={`grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0 md:divide-x ${
                  isNight ? "md:divide-[#2E2419]" : "md:divide-[#EBDCC4]"
                }`}
              >
                {/* Left Dome: Solar Journey (Sunrise -> Sunset) */}
                <div className="md:pr-8 lg:pr-10">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)]"
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[11px] font-bold tracking-[0.16em] uppercase ${
                          isNight ? "text-[#FACC15]" : "text-amber-800"
                        }`}
                      >
                        Solar Journey • Surya
                      </span>
                    </div>
                    <span
                      className={`text-[13px] font-semibold tabular-nums ${
                        isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                      }`}
                    >
                      {daylightDuration} daylight
                    </span>
                  </div>

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 144"
                    className="w-full overflow-visible"
                    fill="none"
                  >
                    <defs>
                      <radialGradient id={`${svgId}-sun-glow`} cx="50%" cy="100%" r="75%">
                        <stop offset="0%" stopColor="#F59E0B" stopOpacity={isNight ? "0.22" : "0.18"} />
                        <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.06" />
                        <stop offset="100%" stopColor={isNight ? "#0B0907" : "#FFFBF4"} stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id={`${svgId}-sun-track`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#F59E0B" />
                        <stop offset="55%" stopColor={isNight ? "#FACC15" : "#D97706"} />
                        <stop offset="100%" stopColor="#EA580C" />
                      </linearGradient>
                      <linearGradient id={`${svgId}-sun-horizon`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0" />
                        <stop offset="12%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0.95" />
                        <stop offset="88%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Soft dawn-to-dusk sky dome tint */}
                    <path
                      d="M 36 126 A 144 102 0 0 1 324 126 Z"
                      fill={`url(#${svgId}-sun-glow)`}
                    />

                    {/* Subtle noon meridian guide */}
                    <line
                      x1="180"
                      y1="26"
                      x2="180"
                      y2="126"
                      stroke={isNight ? "#3A2C1E" : "#DFC8A6"}
                      strokeOpacity="0.65"
                      strokeWidth="1"
                      strokeDasharray="2 4"
                    />

                    {/* Tapered horizon baseline */}
                    <line
                      x1="8"
                      y1="126"
                      x2="352"
                      y2="126"
                      stroke={`url(#${svgId}-sun-horizon)`}
                      strokeWidth="1.25"
                    />

                    {/* Full dashed solar trajectory */}
                    <path
                      d="M 36 126 A 144 102 0 0 1 324 126"
                      stroke={isNight ? "#FACC15" : "#D97706"}
                      strokeOpacity="0.24"
                      strokeWidth="1.6"
                      strokeDasharray="4 5"
                    />

                    {/* Animated elapsed daylight arc */}
                    <motion.path
                      d={solarArc.progressPath}
                      stroke={`url(#${svgId}-sun-track)`}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 1.05,
                        ease: "easeOut",
                      }}
                    />

                    {/* Horizon endpoint markers */}
                    <circle cx="36" cy="126" r="3.5" fill="#F59E0B" />
                    <circle cx="324" cy="126" r="3.5" fill="#EA580C" />

                    {/* Animated Glowing Sun Orb */}
                    <g transform={`translate(${solarArc.x}, ${solarArc.y})`}>
                      <motion.circle
                        cx="0"
                        cy="0"
                        r="14"
                        fill="#F59E0B"
                        fillOpacity="0.18"
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { scale: [0.92, 1.18, 0.92], opacity: [0.16, 0.3, 0.16] }
                        }
                        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <motion.g
                        style={{ transformOrigin: "0px 0px" }}
                        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                      >
                        {SUN_RAY_ANGLES.map((deg) => {
                          const rad = (deg * Math.PI) / 180;
                          return (
                            <line
                              key={deg}
                              x1={Math.cos(rad) * 8.5}
                              y1={Math.sin(rad) * 8.5}
                              x2={Math.cos(rad) * 11.5}
                              y2={Math.sin(rad) * 11.5}
                              stroke={isNight ? "#FACC15" : "#D97706"}
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </motion.g>
                      <circle cx="0" cy="0" r="6.5" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="1.5" />
                    </g>
                  </svg>

                  {/* Anchored Sunrise & Sunset endpoints directly beneath arc */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs ${
                          isNight
                            ? "border-[#FACC15]/35 bg-[#1B150E] text-[#FACC15]"
                            : "border-amber-300/90 bg-radial from-amber-50 to-amber-100/80 text-amber-700"
                        }`}
                      >
                        <Sunrise className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span
                          className={`block text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isNight ? "text-[#FACC15]" : "text-amber-800"
                          }`}
                        >
                          Sunrise
                        </span>
                        <span
                          className={`block font-heading text-base font-bold tabular-nums sm:text-lg ${
                            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                          }`}
                        >
                          {data.sunrise}
                        </span>
                      </div>
                    </div>

                    <div className="hidden text-center sm:block">
                      <span
                        className={`block text-xs font-semibold tracking-wider uppercase ${
                          isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                        }`}
                      >
                        Noon Zenith
                      </span>
                      <span
                        className={`block text-[13px] font-bold tabular-nums ${
                          isNight ? "text-[#DDD2C5]" : "text-[#3D2F26]"
                        }`}
                      >
                        {daylightDuration}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-right">
                      <div>
                        <span
                          className={`block text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isNight ? "text-orange-300" : "text-orange-800"
                          }`}
                        >
                          Sunset
                        </span>
                        <span
                          className={`block font-heading text-base font-bold tabular-nums sm:text-lg ${
                            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                          }`}
                        >
                          {data.sunset}
                        </span>
                      </div>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs ${
                          isNight
                            ? "border-orange-500/35 bg-[#1D120F] text-orange-300"
                            : "border-orange-300/90 bg-radial from-orange-50 to-rose-100/75 text-orange-700"
                        }`}
                      >
                        <Sunset className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Dome: Lunar Journey (Moonrise -> Moonset) */}
                <div
                  className={`border-t pt-8 md:border-t-0 md:pt-0 md:pl-8 lg:pl-10 ${
                    isNight ? "border-[#2E2419]" : "border-[#EBDCC4]"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.65)]"
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[11px] font-bold tracking-[0.16em] uppercase ${
                          isNight ? "text-indigo-300" : "text-indigo-800"
                        }`}
                      >
                        Lunar Journey • Chandra
                      </span>
                    </div>
                    <span
                      className={`text-[13px] font-semibold ${
                        isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                      }`}
                    >
                      {pakshaPhaseLabel}
                    </span>
                  </div>

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 144"
                    className="w-full overflow-visible"
                    fill="none"
                  >
                    <defs>
                      <radialGradient id={`${svgId}-moon-glow`} cx="50%" cy="100%" r="75%">
                        <stop offset="0%" stopColor="#6366F1" stopOpacity={isNight ? "0.22" : "0.14"} />
                        <stop offset="65%" stopColor="#818CF8" stopOpacity="0.06" />
                        <stop offset="100%" stopColor={isNight ? "#0B0907" : "#FFFBF4"} stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id={`${svgId}-moon-track`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isNight ? "#818CF8" : "#6366F1"} />
                        <stop offset="100%" stopColor={isNight ? "#94A3B8" : "#475569"} />
                      </linearGradient>
                      <linearGradient id={`${svgId}-moon-horizon`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0" />
                        <stop offset="12%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0.95" />
                        <stop offset="88%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={isNight ? "#3A2C1E" : "#DFC8A6"} stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Soft twilight dome tint */}
                    <path
                      d="M 36 126 A 144 102 0 0 1 324 126 Z"
                      fill={`url(#${svgId}-moon-glow)`}
                    />

                    {/* Delicate twinkling stars inside the lunar sky dome */}
                    {TWILIGHT_STARS.map((star, idx) => (
                      <motion.circle
                        key={idx}
                        cx={star.cx}
                        cy={star.cy}
                        r={star.r}
                        fill={isNight ? "#A5B4FC" : "#6366F1"}
                        animate={
                          prefersReducedMotion
                            ? { opacity: 0.45 }
                            : { opacity: [0.22, 0.72, 0.22] }
                        }
                        transition={{
                          duration: 2.8 + idx * 0.45,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    ))}

                    {/* Tapered horizon baseline */}
                    <line
                      x1="8"
                      y1="126"
                      x2="352"
                      y2="126"
                      stroke={`url(#${svgId}-moon-horizon)`}
                      strokeWidth="1.25"
                    />

                    {/* Full dotted lunar trajectory */}
                    <path
                      d="M 36 126 A 144 102 0 0 1 324 126"
                      stroke={isNight ? "#818CF8" : "#6366F1"}
                      strokeOpacity="0.28"
                      strokeWidth="1.6"
                      strokeDasharray="3 5"
                    />

                    {/* Animated lunar trajectory progress */}
                    <motion.path
                      d={lunarArc.progressPath}
                      stroke={`url(#${svgId}-moon-track)`}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 1.15,
                        delay: prefersReducedMotion ? 0 : 0.12,
                        ease: "easeOut",
                      }}
                    />

                    {/* Horizon endpoint markers */}
                    <circle cx="36" cy="126" r="3.5" fill={isNight ? "#818CF8" : "#6366F1"} />
                    <circle cx="324" cy="126" r="3.5" fill={isNight ? "#94A3B8" : "#64748B"} />

                    {/* Animated Crescent Moon Orb */}
                    <g transform={`translate(${lunarArc.x}, ${lunarArc.y})`}>
                      <motion.circle
                        cx="0"
                        cy="0"
                        r="13"
                        fill="#818CF8"
                        fillOpacity="0.2"
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { scale: [0.94, 1.15, 0.94], opacity: [0.16, 0.34, 0.16] }
                        }
                        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <circle cx="0" cy="0" r="7" fill="#4F46E5" stroke="#EEF2FF" strokeWidth="1.25" />
                      <circle cx="2.6" cy="-1.5" r="5" fill="#EEF2FF" fillOpacity="0.92" />
                    </g>
                  </svg>

                  {/* Anchored Moonrise & Moonset endpoints directly beneath arc */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs ${
                          isNight
                            ? "border-indigo-400/35 bg-[#131524] text-indigo-300"
                            : "border-indigo-300/80 bg-radial from-indigo-50 to-indigo-100/75 text-indigo-700"
                        }`}
                      >
                        <MoonStar className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span
                          className={`block text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isNight ? "text-indigo-300" : "text-indigo-800"
                          }`}
                        >
                          Moonrise
                        </span>
                        <span
                          className={`block font-heading text-base font-bold tabular-nums sm:text-lg ${
                            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                          }`}
                        >
                          {data.moonrise}
                        </span>
                      </div>
                    </div>

                    <div className="hidden text-center sm:block">
                      <span
                        className={`block text-xs font-semibold tracking-wider uppercase ${
                          isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                        }`}
                      >
                        Lunar Transit
                      </span>
                      <span
                        className={`block text-[13px] font-bold tabular-nums ${
                          isNight ? "text-[#DDD2C5]" : "text-[#3D2F26]"
                        }`}
                      >
                        {lunarDuration}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-right">
                      <div>
                        <span
                          className={`block text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isNight ? "text-slate-300" : "text-slate-700"
                          }`}
                        >
                          Moonset
                        </span>
                        <span
                          className={`block font-heading text-base font-bold tabular-nums sm:text-lg ${
                            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                          }`}
                        >
                          {data.moonset}
                        </span>
                      </div>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs ${
                          isNight
                            ? "border-slate-500/35 bg-[#151821] text-slate-300"
                            : "border-slate-300/80 bg-radial from-slate-50 to-slate-200/70 text-slate-700"
                        }`}
                      >
                        <Moon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </BlurFade>

          {/* Part 3: Tapered Ornament Divider + Open Typographic Epochs Ribbon (zero boxes) */}
          <BlurFade delay={0.14} offset={10}>
            <div className="space-y-6">
              <div className="flex items-center gap-3" aria-hidden="true">
                <div
                  className={`h-px flex-1 bg-linear-to-r from-transparent ${
                    isNight
                      ? "via-[#3A2C1E] to-[#3A2C1E]"
                      : "via-[#DFC8A6] to-[#DFC8A6]"
                  }`}
                />
                <span
                  className={`text-xs ${
                    isNight ? "text-[#FACC15]/80" : "text-amber-700/75"
                  }`}
                >
                  ✦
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
                className={`grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-0 lg:divide-x ${
                  isNight ? "lg:divide-[#2E2419]" : "lg:divide-[#EBDCC4]"
                }`}
              >
                {EPOCH_META.map(({ key, shortLabel, icon: EpochIcon }, idx) => {
                  const item = findDetail(data.details, key, shortLabel);
                  return (
                    <div
                      key={key}
                      className={
                        idx === 0
                          ? "lg:pr-5"
                          : idx === EPOCH_META.length - 1
                            ? "lg:pl-5"
                            : "lg:px-5"
                      }
                    >
                      <div className="flex items-center gap-1.5">
                        <EpochIcon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isNight ? "text-[#FACC15]" : "text-amber-700"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`truncate text-xs font-bold tracking-[0.12em] uppercase ${
                            isNight ? "text-[#B8ADA0]" : "text-[#4A3B31]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`mt-1 block font-heading text-base font-bold sm:text-[17px] ${
                          isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                        }`}
                      >
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </BlurFade>
        </div>
      )}
    </section>
  );
}
