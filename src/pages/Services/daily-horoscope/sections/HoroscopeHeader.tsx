import { lazy, Suspense, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight, Share2 } from "lucide-react";
import type { HoroscopePeriod } from "../../../../data/horoscope/mockReadings";
import {
  ZODIAC_SIGNS,
  type ZodiacSignInfo,
} from "../../../../data/horoscope/signs";
import { useTheme } from "../../../../hooks/useTheme";
import BorderBeam from "../../../../components/ui/BorderBeam";
import SparklesText from "../../../../components/ui/SparklesText";
import PeriodTabs from "./PeriodTabs";

const HoroscopeHero3DScene = lazy(() => import("./HoroscopeHero3DScene"));

interface HoroscopeHeaderProps {
  sign: ZodiacSignInfo;
  period: HoroscopePeriod;
  periodTitle: string;
  dateLabelIst: string;
  updatedLabel: string;
  isSample: boolean;
  overview: string;
  onPeriodChange: (next: HoroscopePeriod) => void;
  onShare: () => void;
  copied: boolean;
}

export default function HoroscopeHeader({
  sign,
  period,
  periodTitle,
  dateLabelIst,
  overview,
  onPeriodChange,
  onShare,
  copied,
}: HoroscopeHeaderProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const activeChipRef = useRef<HTMLAnchorElement | null>(null);
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";
  const querySuffix = period !== "today" ? `?period=${period}` : "";
  const signIndex = Math.max(
    0,
    ZODIAC_SIGNS.findIndex((s) => s.slug === sign.slug),
  );

  useEffect(() => {
    activeChipRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [sign.slug, prefersReducedMotion]);

  return (
    <header
      className={`relative overflow-hidden border-b border-(--tone-border) ${
        isNight ? "bg-black" : "bg-(--tone-bg)"
      }`}
    >
      {/* Open ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(ellipse 55% 65% at 78% 45%, rgba(250, 204, 21, 0.14) 0%, transparent 65%), radial-gradient(ellipse 40% 50% at 10% 15%, rgba(250, 204, 21, 0.06) 0%, transparent 60%)"
            : "radial-gradient(ellipse 55% 65% at 78% 45%, rgba(250, 204, 21, 0.24) 0%, transparent 65%), radial-gradient(ellipse 40% 50% at 10% 15%, rgba(250, 204, 21, 0.08) 0%, transparent 60%)",
        }}
      />

      {/* Top 12-Rashi Open Underline Strip */}
      <div className="relative z-10 border-b border-[var(--tone-border)]">
        <nav
          aria-label="Choose zodiac sign"
          className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-6 no-scrollbar lg:justify-between lg:gap-2"
        >
          {ZODIAC_SIGNS.map((item) => {
            const active = item.slug === sign.slug;
            return (
              <Link
                key={item.slug}
                ref={active ? activeChipRef : undefined}
                to={`/services/daily-horoscope/${item.slug}${querySuffix}`}
                preventScrollReset
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex shrink-0 items-center justify-center gap-1.5 px-1 py-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                  active
                    ? "text-[var(--tone-text)]"
                    : "text-(--tone-body) hover:text-(--tone-text)"
                }`}
              >
                <span
                  className={`font-serif text-sm leading-none ${
                    active ? goldText : ""
                  }`}
                  aria-hidden="true"
                >
                  {item.glyph}
                </span>
                <span>{item.name}</span>
                {active && (
                  <motion.span
                    layoutId="rashi-strip-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                    className={`absolute right-0 bottom-0 left-0 h-0.5 rounded-full ${
                      isNight ? "bg-[#FACC15]" : "bg-[#CA8A04]"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Hero Split Canvas */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-7 pb-10 sm:pt-9 sm:pb-14">
        {/* Breadcrumb + Live IST timestamp */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-(--tone-body)">
              <li>
                <Link to="/" className="hover:text-(--tone-text)">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link to="/services" className="hover:text-(--tone-text)">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li
                aria-current="page"
                className="font-semibold text-(--tone-text)"
              >
                {sign.name} Horoscope
              </li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 text-xs text-(--tone-body)">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              <strong className="font-semibold text-(--tone-text)">
                {dateLabelIst}
              </strong>
            </span>
           
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: 21st SparklesText Title + Glassy Reading Strip */}
          <div className="lg:col-span-7">
            <p
              className={`text-xs font-bold tracking-[0.2em] uppercase ${goldText}`}
            >
              {sign.vedic} · {sign.element} · {sign.dates}
            </p>

            <h1 className="mt-2.5 font-heading text-4xl font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
              <SparklesText
                sparklesCount={7}
                colors={{
                  first: isNight ? "#FACC15" : "#CA8A04",
                  second: isNight ? "#FDE047" : "#F59E0B",
                }}
              >
                {sign.name}
              </SparklesText>{" "}
              <span className="font-normal italic text-(--tone-body)">
                {periodTitle}
              </span>
            </h1>

            {/* Period Tabs + Share */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PeriodTabs period={period} onChange={onPeriodChange} />
              <button
                type="button"
                onClick={onShare}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--tone-body)] transition-colors hover:text-[var(--tone-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-500">Link copied</span>
                  </>
                ) : (
                  <>
                    <Share2
                      className={`h-3.5 w-3.5 ${goldText}`}
                      aria-hidden="true"
                    />
                    <span>Share reading</span>
                  </>
                )}
              </button>
            </div>

            {/* Frosted Glass Lead Horoscope Strip with BorderBeam */}
            <div
              className={`relative mt-7 overflow-hidden rounded-2xl border p-5 backdrop-blur-xl sm:p-6 ${
                isNight
                  ? "border-white/12 bg-white/[0.04] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]"
                  : "border-white/75 bg-white/60 shadow-[0_18px_42px_-14px_rgba(202,138,4,0.16)]"
              }`}
            >
              <BorderBeam size={110} duration={8} borderWidth={1.25} />
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={`${sign.slug}-${period}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, filter: "blur(4px)", y: 6 }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, filter: "blur(4px)", y: -6 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                  className="relative z-10 font-heading text-base leading-relaxed text-(--tone-text) sm:text-lg"
                >
                  {overview}
                </motion.blockquote>
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Dedicated Three.js Celestial Astrolabe */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative h-72 w-full max-w-[360px] sm:h-88 sm:max-w-[400px]">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <span
                      className={`font-serif text-7xl leading-none ${goldText}`}
                      aria-hidden="true"
                    >
                      {sign.glyph}
                    </span>
                  </div>
                }
              >
                <HoroscopeHero3DScene
                  slug={sign.slug}
                  signIndex={signIndex}
                  isNight={isNight}
                />
              </Suspense>
            </div>

            {/* Glassy Telemetry Pill */}
            <div
              className={`inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1  px-4 py-1.5 text-xs backdrop-blur-md ${
                isNight
                  ? " text-(--tone-body)"
                  : " text-(--tone-body) shadow-xs"
              }`}
            >
              <span
                className={`font-serif text-sm leading-none ${goldText}`}
                aria-hidden="true"
              >
                {sign.glyph}
              </span>
              <span>
                Lord:{" "}
                <strong className="font-semibold text-[var(--tone-text)]">
                  {sign.rulingPlanet}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{sign.modality}</span>
              <span aria-hidden="true">·</span>
              <span>{sign.symbol}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
