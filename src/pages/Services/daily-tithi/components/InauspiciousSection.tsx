import { useId, useMemo, useState } from "react";
import Loader from "../../../../components/common/Loader";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Clock,
  Compass,
  Flame,
  ShieldAlert,
  Sunrise,
  Sunset,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import OrbitingCircles from "../../../../components/ui/OrbitingCircles";
import SectionHeader from "./shared/SectionHeader";
import type { MuhurtaWindow, PanchangData } from "../types/panchang.types";

interface InauspiciousSectionProps {
  data: PanchangData;
  isLoading: boolean;
  isNight?: boolean;
}

type WindowStatus = "active" | "upcoming" | "passed";

interface InauspiciousWindowEntry extends MuhurtaWindow {
  isPrimary: boolean;
}

const DIAL_CX = 160;
const DIAL_CY = 160;
const DIAL_RADIUS = 114;
const DIAL_START_DEG = -125;
const DIAL_END_DEG = 125;
const DIAL_SWEEP_DEG = DIAL_END_DEG - DIAL_START_DEG;

const LUNAR_NODE_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const rInner = idx % 3 === 0 ? 132 : 136;
  const rOuter = 142;
  return {
    x1: DIAL_CX + Math.cos(angle) * rInner,
    y1: DIAL_CY + Math.sin(angle) * rInner,
    x2: DIAL_CX + Math.cos(angle) * rOuter,
    y2: DIAL_CY + Math.sin(angle) * rOuter,
    major: idx % 3 === 0,
  };
});

function toDisplayTitle(raw: string): string {
  if (raw === raw.toUpperCase() && /[A-Z]/.test(raw)) {
    return raw
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return raw;
}

function WindowGlyph({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case "rahu-kaal":
      return <Ban className={className} aria-hidden="true" />;
    case "yamaganda":
      return <Compass className={className} aria-hidden="true" />;
    case "gulika-kaal":
    case "kaalvela":
      return <Clock className={className} aria-hidden="true" />;
    case "kulika-kaal":
      return <Flame className={className} aria-hidden="true" />;
    case "kantaka":
      return <ShieldAlert className={className} aria-hidden="true" />;
    case "yamghanta":
    default:
      return <AlertTriangle className={className} aria-hidden="true" />;
  }
}

function getWindowStatus(
  window: MuhurtaWindow,
  referenceMinutes: number,
): WindowStatus {
  if (
    referenceMinutes >= window.startMinutes &&
    referenceMinutes < window.endMinutes
  ) {
    return "active";
  }
  if (referenceMinutes < window.startMinutes) {
    return "upcoming";
  }
  return "passed";
}

function getStatusLabel(status: WindowStatus, isPrimary: boolean): string {
  if (status === "active") return "Active Now";
  if (isPrimary) return "Primary Caution";
  if (status === "upcoming") return "Upcoming";
  return "Passed";
}

function formatDuration(startMinutes: number, endMinutes: number): string {
  const mins = Math.max(0, Math.round(endMinutes - startMinutes));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h` : `${h}h ${String(m).padStart(2, "0")}m`;
  }
  return `${mins}m`;
}

function minutesToFraction(
  minutes: number,
  sunriseMinutes: number,
  daylightSpan: number,
): number {
  return Math.max(0, Math.min(1, (minutes - sunriseMinutes) / daylightSpan));
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): { x: number; y: number } {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const safeEnd =
    endAngleDeg <= startAngleDeg ? startAngleDeg + 2 : endAngleDeg;
  const start = polarToCartesian(cx, cy, r, startAngleDeg);
  const end = polarToCartesian(cx, cy, r, safeEnd);
  const largeArcFlag = safeEnd - startAngleDeg <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const BASE_DIAL_TRACK_PATH = describeArc(
  DIAL_CX,
  DIAL_CY,
  DIAL_RADIUS,
  DIAL_START_DEG,
  DIAL_END_DEG,
);

const SUNRISE_MARKER = polarToCartesian(
  DIAL_CX,
  DIAL_CY,
  DIAL_RADIUS,
  DIAL_START_DEG,
);

const SUNSET_MARKER = polarToCartesian(
  DIAL_CX,
  DIAL_CY,
  DIAL_RADIUS,
  DIAL_END_DEG,
);

export default function InauspiciousSection({
  data,
  isLoading,
  isNight = false,
}: InauspiciousSectionProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const { inauspiciousHero, inauspiciousList } = data;

  const [selectedId, setSelectedId] = useState<string>(inauspiciousHero.id);

  const allWindows = useMemo<InauspiciousWindowEntry[]>(() => {
    const primary: InauspiciousWindowEntry = {
      ...inauspiciousHero,
      isPrimary: true,
    };
    const secondary = [...inauspiciousList]
      .sort((a, b) => a.startMinutes - b.startMinutes)
      .map((item) => ({
        ...item,
        isPrimary: false,
      }));
    return [primary, ...secondary];
  }, [inauspiciousHero, inauspiciousList]);

  const activeWindow =
    allWindows.find((item) => item.id === selectedId) ?? allWindows[0];

  const daylightSpan = Math.max(60, data.sunsetMinutes - data.sunriseMinutes);

  const nowFraction = minutesToFraction(
    data.referenceTimeMinutes,
    data.sunriseMinutes,
    daylightSpan,
  );
  const nowAngleDeg = DIAL_START_DEG + nowFraction * DIAL_SWEEP_DEG;
  const nowPoint = polarToCartesian(DIAL_CX, DIAL_CY, DIAL_RADIUS, nowAngleDeg);
  const isNowInDaylight =
    data.referenceTimeMinutes >= data.sunriseMinutes &&
    data.referenceTimeMinutes <= data.sunsetMinutes;

  const activeStartAngle =
    DIAL_START_DEG +
    minutesToFraction(
      activeWindow.startMinutes,
      data.sunriseMinutes,
      daylightSpan,
    ) *
    DIAL_SWEEP_DEG;
  const activeEndAngle =
    DIAL_START_DEG +
    minutesToFraction(
      activeWindow.endMinutes,
      data.sunriseMinutes,
      daylightSpan,
    ) *
    DIAL_SWEEP_DEG;
  const activeArcPath = describeArc(
    DIAL_CX,
    DIAL_CY,
    DIAL_RADIUS,
    activeStartAngle,
    activeEndAngle,
  );

  const activeStatus = getWindowStatus(activeWindow, data.referenceTimeMinutes);

  return (
    <section
      id="inauspicious-timings"
      tabIndex={-1}
      aria-labelledby="inauspicious-heading"
      className="panchang-section-anchor py-2 sm:py-4"
    >
      {/* Open Editorial Header (zero enclosing box) */}
      <SectionHeader
        id="inauspicious-heading"
        eyebrow="Ashubha Muhurat"
        title="Inauspicious Timings"
        subtitle="Periods best reserved for routine work rather than initiating major commitments or journeys."
        icon={ShieldAlert}
        tone="rose"
        isNight={isNight}
        rightSlot={
          <div
            className={`inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold ${isNight ? "text-rose-300" : "text-[#881337]"
              }`}
          >
            <Ban
              className={`h-3.5 w-3.5 ${isNight ? "text-rose-400" : "text-rose-700"}`}
              aria-hidden="true"
            />
            <span>{toDisplayTitle(inauspiciousHero.name)}</span>
            <span aria-hidden="true" className="text-rose-400">
              •
            </span>
            <span
              className={`tabular-nums ${isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"}`}
            >
              {inauspiciousHero.start} – {inauspiciousHero.end}
            </span>
          </div>
        }
      />

      {/* Delicate tapered crimson divider */}
      <div
        aria-hidden="true"
        className={`mt-5 h-px w-full bg-linear-to-r to-transparent ${isNight
          ? "from-rose-400/45 via-rose-500/25"
          : "from-rose-500/45 via-rose-300/60"
          }`}
      />

      {isLoading ? (
        <Loader variant="section" label="Loading inauspicious timings…" className="mt-8" />
      ) : (
        <BlurFade delay={0.04} offset={10}>
          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Right: Interactive Daylight Caution Ribbon + Boxless Hairline Ledger */}
            <div className="min-w-0 lg:col-span-8">
              {/* Interactive Daylight Shadow Ribbon (zero box) */}
              <div>
                <div
                  className={`flex items-center justify-between gap-2 text-[13px] font-medium ${isNight ? "text-muted-dark" : "text-[#4A3B31]"
                    }`}
                >
                  <span className="tabular-nums">Sunrise {data.sunrise}</span>
                  <span
                    className={`hidden font-semibold tracking-[0.12em] uppercase sm:inline ${isNight ? "text-rose-300" : "text-rose-800/85"
                      }`}
                  >
                    Daylight Shadow Map
                  </span>
                  <span className="tabular-nums">Sunset {data.sunset}</span>
                </div>

                <div className="relative mt-2.5 h-3.5 w-full">
                  {/* Open base hairline track */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full ${isNight ? "bg-rose-200/12" : "bg-rose-950/10"
                      }`}
                  />

                  {/* Caution bands plotted across daylight */}
                  {allWindows.map((win) => {
                    const leftPct =
                      minutesToFraction(
                        win.startMinutes,
                        data.sunriseMinutes,
                        daylightSpan,
                      ) * 100;
                    const endPct =
                      minutesToFraction(
                        win.endMinutes,
                        data.sunriseMinutes,
                        daylightSpan,
                      ) * 100;
                    const widthPct = Math.max(3.5, endPct - leftPct);
                    const isSelected = win.id === activeWindow.id;

                    return (
                      <button
                        key={win.id}
                        type="button"
                        onClick={() => setSelectedId(win.id)}
                        onMouseEnter={() => setSelectedId(win.id)}
                        aria-label={`Select ${toDisplayTitle(win.name)} (${win.start} to ${win.end})`}
                        aria-pressed={isSelected}
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.min(widthPct, 100 - leftPct)}%`,
                        }}
                        className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${isSelected
                          ? "z-20 h-3.5 bg-linear-to-r from-[#9F1239] via-[#E11D48] to-[#F97316] shadow-[0_0_12px_rgba(225,29,72,0.5)]"
                          : win.isPrimary
                            ? isNight
                              ? "z-10 h-2.5 bg-rose-500/70 hover:bg-rose-400"
                              : "z-10 h-2.5 bg-rose-700/65 hover:bg-rose-600/85"
                            : isNight
                              ? "z-10 h-2 bg-rose-400/45 hover:h-2.5 hover:bg-rose-400/75"
                              : "z-10 h-2 bg-rose-400/55 hover:h-2.5 hover:bg-rose-500/80"
                          }`}
                      />
                    );
                  })}

                  {/* Live Reference Time Marker */}
                  {isNowInDaylight && (
                    <div
                      aria-hidden="true"
                      style={{ left: `${nowFraction * 100}%` }}
                      className="pointer-events-none absolute top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                    >
                      <span
                        className={`block h-5 w-1 rounded-full shadow-[0_0_8px_rgba(217,119,6,0.75)] ring-1 ${isNight
                          ? "bg-[#FACC15] ring-[#2B2112]"
                          : "bg-amber-600 ring-amber-100"
                          }`}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Boxless Chronological Caution Ledger */}
              <div
                className={`mt-5 divide-y border-t border-b ${isNight
                  ? "divide-rose-200/10 border-rose-200/10"
                  : "divide-rose-900/10 border-rose-900/10"
                  }`}
              >
                {allWindows.map((item) => {
                  const isSelected = item.id === activeWindow.id;
                  const status = getWindowStatus(item, data.referenceTimeMinutes);
                  const displayName = toDisplayTitle(item.name);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      onMouseEnter={() => setSelectedId(item.id)}
                      aria-pressed={isSelected}
                      className={`group relative flex w-full items-center gap-3.5 px-2.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:px-3.5 ${isSelected
                        ? isNight
                          ? "bg-linear-to-r from-rose-500/20 via-rose-500/8 to-transparent"
                          : "bg-linear-to-r from-rose-200/40 via-rose-100/15 to-transparent"
                        : isNight
                          ? "hover:bg-rose-500/8"
                          : "hover:bg-rose-100/20"
                        }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="inauspicious-active-bar"
                          aria-hidden="true"
                          className="absolute inset-y-1.5 left-0 w-0.75 rounded-full bg-linear-to-b from-[#E11D48] via-[#BE123C] to-[#881337]"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                        />
                      )}

                      {/* Circular Orb Icon */}
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ${isSelected || item.isPrimary
                          ? "bg-linear-to-br from-[#BE123C] to-[#881337] text-white shadow-[0_4px_12px_-3px_rgba(190,18,60,0.55)]"
                          : isNight
                            ? "bg-rose-950/70 text-rose-300 group-hover:scale-105 group-hover:bg-rose-900/75"
                            : "bg-rose-100/80 text-rose-700 group-hover:scale-105 group-hover:bg-rose-200/80"
                          } ${isSelected ? "scale-105" : ""}`}
                      >
                        <WindowGlyph id={item.id} className="h-4 w-4" />
                      </span>

                      {/* Window Name + Guidance */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span
                            className={`font-heading text-[15px] leading-snug font-bold sm:text-base ${isSelected
                              ? isNight
                                ? "text-rose-200"
                                : "text-[#881337]"
                              : isNight
                                ? "text-[#FAF7F2]"
                                : "text-[#1E1510]"
                              }`}
                          >
                            {displayName}
                          </span>
                          <span
                            className={`text-[10px] font-bold tracking-[0.12em] uppercase ${status === "active"
                              ? isNight
                                ? "text-[#FACC15]"
                                : "text-amber-700"
                              : item.isPrimary
                                ? isNight
                                  ? "text-rose-400"
                                  : "text-rose-700"
                                : status === "upcoming"
                                  ? isNight
                                    ? "text-rose-300/85"
                                    : "text-rose-800/75"
                                  : isNight
                                    ? "text-[#A89A8B]"
                                    : "text-[#5C4B41]"
                              }`}
                          >
                            {getStatusLabel(status, item.isPrimary)}
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 text-[13px] leading-snug ${isNight ? "text-muted-dark" : "text-[#4A3B31]"
                            }`}
                        >
                          {item.note}
                        </p>
                      </div>

                      {/* Time Range + Duration */}
                      <div className="shrink-0 text-right">
                        <p
                          className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums sm:text-sm ${isSelected
                            ? isNight
                              ? "text-rose-300"
                              : "text-[#9F1239]"
                            : isNight
                              ? "text-[#EAE0D5]"
                              : "text-[#2A1A16]"
                            }`}
                        >
                          <span>{item.start}</span>
                          <ArrowRight
                            className="h-3 w-3 text-rose-400"
                            aria-hidden="true"
                          />
                          <span>{item.end}</span>
                        </p>
                        <p
                          className={`mt-0.5 text-[13px] font-medium tabular-nums ${isNight ? "text-rose-300/80" : "text-[#6B2D38]"
                            }`}
                        >
                          {formatDuration(item.startMinutes, item.endMinutes)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quiet Editorial Whisper (zero box) */}
              <p
                className={`mt-4 flex items-center gap-2 text-[13px] sm:text-sm ${isNight ? "text-muted-dark" : "text-[#4A3B31]"
                  }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500/70"
                />
                <span>
                  Routine duties, ongoing work, and contemplative study remain
                  unaffected during Ashubha windows.
                </span>
              </p>
            </div>

            {/* Left: Animated Rahu Eclipse Solar-Shadow Dial (zero boxes) */}
            <div className="relative flex flex-col items-center justify-center lg:col-span-4">
              <div className="relative flex h-71 w-71 items-center justify-center sm:h-81 sm:w-81">
                {/* Soft crimson ambient halo */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-6 rounded-full bg-radial to-transparent blur-2xl ${isNight
                    ? "from-rose-500/24 via-rose-500/10"
                    : "from-rose-300/28 via-rose-200/10"
                    }`}
                />

                {/* Magic UI Orbiting Shadow Embers */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <OrbitingCircles
                    radius={126}
                    duration={46}
                    iconSize={10}
                    reverse
                    pathColor={
                      isNight
                        ? "rgba(251, 113, 133, 0.22)"
                        : "rgba(190, 18, 60, 0.14)"
                    }
                  >
                    <span className="h-2 w-2 rounded-full bg-rose-600 shadow-[0_0_8px_rgba(225,29,72,0.75)]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400/85" />
                    <span className="h-2 w-2 rounded-full bg-amber-600/80" />
                  </OrbitingCircles>
                </div>

                {/* Circular Daylight Shadow Arc Gauge */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 320"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id={`eclipse-grad-${uid}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#9F1239" />
                      <stop offset="50%" stopColor="#E11D48" />
                      <stop offset="100%" stopColor="#F97316" />
                    </linearGradient>
                    <filter
                      id={`arc-glow-${uid}`}
                      x="-20%"
                      y="-20%"
                      width="140%"
                      height="140%"
                    >
                      <feDropShadow
                        dx="0"
                        dy="0"
                        stdDeviation="3.5"
                        floodColor="#E11D48"
                        floodOpacity="0.45"
                      />
                    </filter>
                  </defs>

                  {/* Slow rotating 24-tick lunar-node dial */}
                  <motion.g
                    style={{ transformOrigin: "160px 160px" }}
                    animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 100, repeat: Infinity, ease: "linear" }
                    }
                  >
                    {LUNAR_NODE_TICKS.map((tick, idx) => (
                      <line
                        key={idx}
                        x1={tick.x1}
                        y1={tick.y1}
                        x2={tick.x2}
                        y2={tick.y2}
                        stroke={
                          isNight
                            ? tick.major
                              ? "rgba(251, 113, 133, 0.48)"
                              : "rgba(251, 113, 133, 0.22)"
                            : tick.major
                              ? "rgba(159, 18, 57, 0.34)"
                              : "rgba(159, 18, 57, 0.14)"
                        }
                        strokeWidth={tick.major ? 1.5 : 1}
                        strokeLinecap="round"
                      />
                    ))}
                  </motion.g>

                  {/* Base sunrise-to-sunset track */}
                  <path
                    d={BASE_DIAL_TRACK_PATH}
                    fill="none"
                    stroke={
                      isNight
                        ? "rgba(251, 113, 133, 0.18)"
                        : "rgba(159, 18, 57, 0.14)"
                    }
                    strokeWidth={6}
                    strokeLinecap="round"
                  />

                  {/* Subtle markers for all caution windows */}
                  {allWindows.map((win) => {
                    if (win.id === activeWindow.id) return null;
                    const sDeg =
                      DIAL_START_DEG +
                      minutesToFraction(
                        win.startMinutes,
                        data.sunriseMinutes,
                        daylightSpan,
                      ) *
                      DIAL_SWEEP_DEG;
                    const eDeg =
                      DIAL_START_DEG +
                      minutesToFraction(
                        win.endMinutes,
                        data.sunriseMinutes,
                        daylightSpan,
                      ) *
                      DIAL_SWEEP_DEG;
                    return (
                      <path
                        key={win.id}
                        d={describeArc(
                          DIAL_CX,
                          DIAL_CY,
                          DIAL_RADIUS,
                          sDeg,
                          eDeg,
                        )}
                        fill="none"
                        stroke={
                          isNight
                            ? "rgba(244, 63, 94, 0.36)"
                            : "rgba(190, 18, 60, 0.28)"
                        }
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Active highlighted caution window arc */}
                  <motion.path
                    key={activeWindow.id}
                    d={activeArcPath}
                    fill="none"
                    stroke={`url(#eclipse-grad-${uid})`}
                    strokeWidth={9}
                    strokeLinecap="round"
                    filter={`url(#arc-glow-${uid})`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { pathLength: 0.2, opacity: 0.6 }
                    }
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />

                  {/* Sunrise & Sunset track anchor dots */}
                  <circle
                    cx={SUNRISE_MARKER.x}
                    cy={SUNRISE_MARKER.y}
                    r={3.5}
                    fill="#D97706"
                  />
                  <circle
                    cx={SUNSET_MARKER.x}
                    cy={SUNSET_MARKER.y}
                    r={3.5}
                    fill="#9F1239"
                  />

                  {/* Live Now indicator along the arc */}
                  {isNowInDaylight && (
                    <g>
                      {!prefersReducedMotion && (
                        <motion.circle
                          cx={nowPoint.x}
                          cy={nowPoint.y}
                          r={8}
                          fill="rgba(217, 119, 6, 0.25)"
                          animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.65, 0.2, 0.65] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                        />
                      )}
                      <circle
                        cx={nowPoint.x}
                        cy={nowPoint.y}
                        r={4.2}
                        fill="#FFFBEB"
                        stroke="#D97706"
                        strokeWidth={2}
                      />
                    </g>
                  )}
                </svg>

                {/* Center Circular Eclipse Medallion */}
                <div className="relative z-10 flex h-46 w-46 flex-col items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#2B0C14] via-[#46111F] to-[#1C080D] px-3 text-center shadow-[0_20px_48px_-16px_rgba(159,18,57,0.52)] ring-1 ring-rose-400/35 sm:h-50.5 sm:w-50.5">
                  {/* Animated subtle eclipse corona rim inside circle */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-radial from-rose-400/30 via-rose-500/10 to-transparent blur-md"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: [0.45, 0.8, 0.45], scale: [0.96, 1.06, 0.96] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                    }
                  />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeWindow.id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.97 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: "easeOut" }}
                      className="relative flex flex-col items-center"
                    >
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.16em] text-rose-300 uppercase">
                        <WindowGlyph id={activeWindow.id} className="h-3 w-3" />
                        <span>
                          {getStatusLabel(activeStatus, activeWindow.isPrimary)}
                        </span>
                      </span>

                      <p className="font-heading mt-1.5 px-2 text-lg leading-tight font-bold text-[#FFF7F5] sm:text-xl">
                        {toDisplayTitle(activeWindow.name)}
                      </p>

                      <p className="mt-1.5 text-xs font-semibold tabular-nums text-rose-200 sm:text-[13px]">
                        {activeWindow.start} – {activeWindow.end}
                      </p>

                      <div
                        aria-hidden="true"
                        className="my-2 h-px w-14 bg-linear-to-r from-transparent via-rose-400/60 to-transparent"
                      />

                      <p className="px-3 text-[11px] leading-snug text-rose-100/85">
                        <span className="font-semibold text-rose-200 tabular-nums">
                          {formatDuration(
                            activeWindow.startMinutes,
                            activeWindow.endMinutes,
                          )}
                        </span>
                        <span aria-hidden="true" className="mx-1 text-rose-400">
                          •
                        </span>
                        <span>{activeWindow.note}</span>
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Open Solar Span Caption under dial (zero box) */}
              <div
                className={`mt-2 flex items-center gap-3 text-[13px] font-medium tabular-nums ${isNight ? "text-muted-dark" : "text-[#4A3B31]"
                  }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Sunrise
                    className={`h-3.5 w-3.5 ${isNight ? "text-[#FACC15]" : "text-amber-600"
                      }`}
                    aria-hidden="true"
                  />
                  <span>{data.sunrise}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-linear-to-r from-amber-500/50 via-rose-400/60 to-rose-700/50"
                />
                <span className="inline-flex items-center gap-1">
                  <span>{data.sunset}</span>
                  <Sunset
                    className={`h-3.5 w-3.5 ${isNight ? "text-rose-400" : "text-rose-700"
                      }`}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>


          </div>
        </BlurFade>
      )}
    </section>
  );
}
