import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useReducedMotion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  Sunrise,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import { useTheme } from "../../../../hooks/useTheme";
import { parseIsoDateParts } from "../data/panchang.mock";
import type {
  GhatiMode,
  PanchangData,
  VedicClockState,
} from "../types/panchang.types";
import PanchangScrollStatic from "./PanchangScrollStatic";
import { buildScrollSlides } from "./scrollTextures";

const PanchangScroll3D = lazy(() => import("./PanchangScroll3D"));

export interface HeroSectionProps {
  data: PanchangData;
  selectedDateIso: string;
  hasPendingChanges: boolean;
  isLoading: boolean;
  ghatiMode: GhatiMode;
  vedicClock: VedicClockState;
  onSelectDate: (dateIso: string) => void;
  onStepDate: (deltaDays: number) => void;
  onSubmitQuery: () => void;
  onChangeGhatiMode: (mode: GhatiMode) => void;
}

const SHORT_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatShortControlDate(dateIso: string): string {
  const { year, month, day } = parseIsoDateParts(dateIso);
  const d = new Date(year, month - 1, day);
  return `${SHORT_WEEKDAYS[d.getDay()]}, ${String(day).padStart(2, "0")} ${SHORT_MONTHS[month - 1]} ${year}`;
}

function toLocalDate(dateIso: string): Date {
  const { year, month, day } = parseIsoDateParts(dateIso);
  return new Date(year, month - 1, day);
}

function formatDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function detectLowEndOrNoWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return true;
    if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) {
      return true;
    }
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      return true;
    }
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !gl;
  } catch {
    return true;
  }
}

export default function HeroSection({
  data,
  selectedDateIso,
  hasPendingChanges,
  isLoading,
  ghatiMode,
  vedicClock,
  onSelectDate,
  onStepDate,
  onSubmitQuery,
  onChangeGhatiMode,
}: HeroSectionProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  const [calendarMonthOverride, setCalendarMonthOverride] = useState<Date | null>(
    null,
  );

  // 3D Scroll state (Slide 0 "Panchang" is default; toggling any detail slide pins it until clicked again)
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [lowEndOrNoWebGL] = useState<boolean>(() => detectLowEndOrNoWebGL());
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [targetSlideIndex, setTargetSlideIndex] = useState<number>(0);
  const [pinnedSlideIndex] = useState<number | null>(null);
  const [refreshToken, setRefreshToken] = useState<number>(0);

  const calendarBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (calendarBoxRef.current && !calendarBoxRef.current.contains(target)) {
        setIsCalendarOpen(false);
        setCalendarMonthOverride(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCalendarOpen(false);
        setCalendarMonthOverride(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const slides = useMemo(() => buildScrollSlides(data), [data]);

  // Static fallback auto-cycle timer when WebGL is disabled (runs only while unpinned)
  useEffect(() => {
    if (!lowEndOrNoWebGL || prefersReducedMotion || pinnedSlideIndex !== null) {
      return undefined;
    }
    const id = window.setInterval(() => {
      setActiveSlideIndex((prev) => {
        const next = (prev + 1) % slides.length;
        setTargetSlideIndex(next);
        return next;
      });
    }, 4800);
    return () => window.clearInterval(id);
  }, [lowEndOrNoWebGL, prefersReducedMotion, pinnedSlideIndex, slides.length]);

  const selectedLocalDate = useMemo(
    () => toLocalDate(selectedDateIso),
    [selectedDateIso],
  );

  const calendarMonth = calendarMonthOverride ?? selectedLocalDate;

  const formattedControlDate = useMemo(
    () => formatShortControlDate(selectedDateIso),
    [selectedDateIso],
  );


  const handleStepDay = (deltaDays: number) => {
    setCalendarMonthOverride(null);
    onStepDate(deltaDays);
    setTargetSlideIndex(pinnedSlideIndex ?? 0);
    setRefreshToken((t) => t + 1);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitQuery();
    setTargetSlideIndex(pinnedSlideIndex ?? 0);
    setRefreshToken((t) => t + 1);
  };

  return (
    <section
      aria-labelledby="panchang-hero-heading"
      className={`relative overflow-x-clip border-b py-6 transition-colors duration-200 sm:py-9 lg:py-10 ${isNight
        ? "panchang-hero-night border-border-dark bg-linear-to-b from-[#0E0B08] via-[#130E0A] to-black"
        : "border-[#EDE0CC] bg-linear-to-b from-[#FFF4DF] via-[#FFF9EE] to-[#FFFBF4]"
        }`}
    >
      {/* Subtle decorative solar radial glow & mandala rings */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 left-1/2 h-104 w-220 -translate-x-1/2 rounded-full bg-radial blur-2xl ${isNight
          ? "from-[#FACC15]/16 via-amber-700/10 to-transparent"
          : "from-amber-300/25 via-orange-200/10 to-transparent"
          }`}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className={`pointer-events-none absolute -top-12 right-6 hidden h-64 w-64 lg:block ${isNight ? "text-[#FACC15]/10" : "text-amber-500/10"
          }`}
        fill="none"
      >
        <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="136" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="200" r="90" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 5" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Editorial Vedic Masthead, Unified Date Bar & Open Telemetry Strip */}
          <div className="min-w-0 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase">
              <span
                aria-hidden="true"
                className={isNight ? "text-[#FACC15]" : "text-amber-700"}
              >
                ✦
              </span>
              <span className={isNight ? "text-[#FACC15]" : "text-amber-800"}>
                Vedic Almanac
              </span>
              <span
                aria-hidden="true"
                className={isNight ? "text-[#5C4B3B]" : "text-[#C5AE8D]"}
              >
                •
              </span>
              <span className={isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"}>
                {slides[3]?.paksha} · {slides[0]?.tithi}
              </span>
            </div>

            <h1
              id="panchang-hero-heading"
              className={`mt-2.5 font-heading text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl lg:text-[2.85rem] ${
                isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
              }`}
            >
              Today’s Panchang
            </h1>

            <p
              className={`mt-2.5 max-w-lg text-sm leading-relaxed sm:text-[15px] ${
                isNight ? "text-muted-dark" : "text-[#4A3B31]"
              }`}
            >
              Tithi, nakshatra, and shubh muhurat for{" "}
              <span
                className={`font-semibold ${
                  isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                }`}
              >
                {data.formattedLongDate}
              </span>
              .
            </p>

            {/* Unified Single-Layer Date Bar */}
            <form onSubmit={handleFormSubmit} className="mt-5">
              <div
                ref={calendarBoxRef}
                className={`relative flex flex-col gap-2 rounded-2xl border p-1.5 backdrop-blur-md sm:flex-row sm:items-center ${
                  isNight
                    ? "border-border-dark bg-[#16110C]/95 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.75)]"
                    : "border-[#E5D3B3] bg-white/95 shadow-[0_12px_34px_-14px_rgba(124,77,43,0.16)]"  
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepDay(-1)}
                    aria-label="Previous day"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isNight
                        ? "text-muted-dark hover:bg-[#241B13] hover:text-[#FACC15]"
                        : "text-[#4A3B31] hover:bg-amber-100/70 hover:text-amber-900"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCalendarMonthOverride(null);
                      setIsCalendarOpen((prev) => !prev);
                    }}
                    aria-expanded={isCalendarOpen}
                    aria-label={`Selected date ${formattedControlDate}, open calendar`}
                    className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-colors sm:text-[15px] ${
                      isNight
                        ? "text-[#FAF7F2] hover:bg-[#241B13]"
                        : "text-[#1E1510] hover:bg-amber-50/80"
                    }`}
                  >
                    <Calendar
                      className={`h-4 w-4 shrink-0 ${
                        isNight ? "text-[#FACC15]" : "text-amber-700"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate tabular-nums">
                      {formattedControlDate}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepDay(1)}
                    aria-label="Next day"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isNight
                        ? "text-muted-dark hover:bg-[#241B13] hover:text-[#FACC15]"
                        : "text-[#4A3B31] hover:bg-amber-100/70 hover:text-amber-900"
                    }`}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r px-5 text-sm font-semibold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-75 sm:w-auto ${
                    isNight
                      ? "from-[#FACC15] to-[#EAB308] text-[#140D05] hover:from-[#FDE047] hover:to-[#FACC15] focus-visible:outline-[#FACC15]"
                      : "from-[#D97706] to-[#B45309] text-white hover:from-[#B45309] hover:to-[#92400E] focus-visible:outline-amber-600"
                  }`}
                >
                  {isLoading ? (
                    <Loader variant="button" size="md" label="Updating Panchang…" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isLoading ? "Updating..." : "Get Panchang"}</span>
                </button>

                {isCalendarOpen && (
                  <div
                    className={`panchang-daypicker absolute top-full left-0 z-40 mt-2 w-77 max-w-[calc(100vw-2rem)] rounded-2xl border p-3 shadow-2xl ${
                      isNight
                        ? "panchang-daypicker-night border-[#33271B] bg-[#18120D]"
                        : "border-[#E5D6BE] bg-white"
                    }`}
                  >
                    <DayPicker
                      mode="single"
                      captionLayout="dropdown"
                      startMonth={new Date(2020, 0, 1)}
                      endMonth={new Date(2032, 11, 31)}
                      month={calendarMonth}
                      onMonthChange={setCalendarMonthOverride}
                      selected={selectedLocalDate}
                      onSelect={(day) => {
                        if (!day) return;
                        onSelectDate(formatDateToIso(day));
                        setCalendarMonthOverride(null);
                        setIsCalendarOpen(false);
                      }}
                    />
                  </div>
                )}
              </div>

              {hasPendingChanges && !isLoading && (
                <p
                  className={`mt-2 flex items-center gap-1.5 text-[13px] font-medium ${
                    isNight ? "text-[#FACC15]" : "text-amber-800"
                  }`}
                >
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      isNight ? "bg-[#FACC15]" : "bg-amber-600"
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    Click <strong>Get Panchang</strong> to refresh calculations.
                  </span>
                </p>
              )}
            </form>

            {/* Tapered Divider + Open 3-Column Vedic Telemetry Strip (zero chip boxes) */}
            <div
              aria-hidden="true"
              className={`mt-6 h-px w-full bg-linear-to-r to-transparent ${
                isNight
                  ? "from-[#FACC15]/35 via-[#3A2C1E]"
                  : "from-amber-600/35 via-[#DFC8A6]"
              }`}
            />

            <div
              className={`mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x ${
                isNight ? "sm:divide-border-dark" : "sm:divide-[#E5D3B3]"
              }`}
            >
              {/* Col 1: Live Vedic Clock */}
              <div className="sm:pr-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase ${
                      isNight ? "text-muted-dark" : "text-[#4A3B31]"
                    }`}
                  >
                    <span className="relative flex h-2 w-2">
                      {!prefersReducedMotion && (
                        <span
                          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                            isNight ? "bg-[#FACC15]" : "bg-amber-500"
                          }`}
                        />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          isNight ? "bg-[#FACC15]" : "bg-amber-600"
                        }`}
                      />
                    </span>
                    <span>Vedic Clock</span>
                  </span>

                  <div
                    role="group"
                    aria-label="Ghati scale toggle"
                    className={`inline-flex rounded-full border p-0.5 text-[10px] font-bold ${
                      isNight
                        ? "border-[#33271B] bg-[#0E0B08]"
                        : "border-[#E6D5B8] bg-[#FAF3E6]"
                    }`}
                  >
                    {(["60", "30"] as const).map((mode) => {
                      const active = ghatiMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onChangeGhatiMode(mode)}
                          aria-pressed={active}
                          className={`rounded-full px-1.5 py-0.5 transition-colors ${
                            active
                              ? isNight
                                ? "bg-[#FACC15] text-[#140D05]"
                                : "bg-amber-700 text-white"
                              : isNight
                                ? "text-muted-dark hover:text-[#FAF7F2]"
                                : "text-[#4A3B31] hover:text-[#1E1510]"
                          }`}
                        >
                          {mode}g
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p
                  aria-live="off"
                  className={`mt-1 inline-flex items-center gap-1.5 font-heading text-lg font-bold tabular-nums ${
                    isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                  }`}
                >
                  <Clock
                    className={`h-4 w-4 ${
                      isNight ? "text-[#FACC15]" : "text-amber-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{vedicClock.formatted}</span>
                </p>
              </div>

              {/* Col 2: Sunrise & Sunset */}
              <div className="sm:px-4">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase ${
                    isNight ? "text-muted-dark" : "text-[#4A3B31]"
                  }`}
                >
                  <Sunrise
                    className={`h-3.5 w-3.5 ${
                      isNight ? "text-[#FACC15]" : "text-amber-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span>Sunrise</span>
                </span>
                <p
                  className={`mt-1 font-heading text-lg font-bold tabular-nums ${
                    isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
                  }`}
                >
                  {data.sunrise}
                </p>
                <p
                  className={`text-[13px] font-medium tabular-nums ${
                    isNight ? "text-[#9A8D7F]" : "text-[#4A3B31]"
                  }`}
                >
                  Sunset {data.sunset}
                </p>
              </div>

              {/* Col 3: Abhijit Muhurat */}
              <div className="sm:pl-4">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase ${
                    isNight ? "text-emerald-300" : "text-emerald-800"
                  }`}
                >
                  <Sparkles
                    className={`h-3.5 w-3.5 ${
                      isNight ? "text-emerald-400" : "text-emerald-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span>Abhijit Muhurat</span>
                </span>
                <p
                  className={`mt-1 font-heading text-lg font-bold tabular-nums ${
                    isNight ? "text-emerald-200" : "text-emerald-950"
                  }`}
                >
                  {data.auspiciousHero.start}
                </p>
                <p
                  className={`text-[13px] font-medium tabular-nums ${
                    isNight ? "text-emerald-300/80" : "text-emerald-800"
                  }`}
                >
                  until {data.auspiciousHero.end}
                </p>
              </div>
            </div>
          </div>

          {/* Right: 3D Auto-Unrolling Vedic Parchment Scroll Stage */}
          <div className="relative min-w-0 lg:col-span-6">
            {/* Soft warm radial backlight behind floating 3D scroll */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-4 rounded-full bg-radial blur-2xl ${isNight
                ? "from-[#FACC15]/22 via-amber-700/14 to-transparent"
                : "from-amber-300/35 via-amber-200/15 to-transparent"
                }`}
            />

            <div className="relative h-80 w-full max-w-full overflow-hidden pb-8 sm:h-96 lg:h-102.5">
              {!lowEndOrNoWebGL && (
                <span
                  className={`pointer-events-none absolute top-2 right-2 z-10 hidden rounded-full border px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-xs sm:inline-flex ${isNight
                    ? "border-[#FACC15]/25 bg-[#18120D]/80 text-[#FDE68A]"
                    : "border-amber-300/50 bg-white/70 text-amber-900"
                    }`}
                >
                  Drag to tilt
                </span>
              )}

              {lowEndOrNoWebGL ? (
                <PanchangScrollStatic
                  slides={slides}
                  activeIndex={activeSlideIndex}
                  isNight={isNight}
                  reducedMotion={prefersReducedMotion}
                />
              ) : (
                <Suspense
                  fallback={
                    <PanchangScrollStatic
                      slides={slides}
                      activeIndex={activeSlideIndex}
                      isNight={isNight}
                      reducedMotion={prefersReducedMotion}
                    />
                  }
                >
                  <PanchangScroll3D
                    slides={slides}
                    activeIndex={activeSlideIndex}
                    targetIndex={targetSlideIndex}
                    isLocked={pinnedSlideIndex !== null}
                    isNight={isNight}
                    reducedMotion={prefersReducedMotion}
                    isMobile={isMobile}
                    refreshToken={refreshToken}
                    onActiveIndexChange={setActiveSlideIndex}
                  />
                </Suspense>
              )}

              {/* Screen-reader live summary of currently displayed scroll slide */}
              <div className="sr-only" aria-live="polite">
                {slides[activeSlideIndex]?.srSummary}
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
