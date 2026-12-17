import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  Compass,
  Crown,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import BlurFade from "../../../../components/ui/BlurFade";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";
import type {
  BestMoveTiming,
  BestRelocationPlace,
  FavourablePlace,
  WatchoutRemedy,
} from "../types/result";

function FourPointStar({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
        fill="currentColor"
      />
    </svg>
  );
}

const DIRECTION_FOCUS = [
  "Career, Property & Harmony",
  "Mental Peace & Higher Learning",
  "Leadership & Financial Growth",
  "Ambition & Global Mobility",
];

export default function BestPlacesWatchoutsSection({
  bestPlace,
  favourablePlaces,
  bestTimeToMove,
  watchouts,
}: {
  bestPlace?: BestRelocationPlace;
  favourablePlaces: FavourablePlace[];
  bestTimeToMove: BestMoveTiming;
  watchouts: WatchoutRemedy[];
}) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());
  const topPlace = bestPlace ?? {
    city: favourablePlaces[0]?.cities.split("·")[0]?.trim() || "Bengaluru",
    direction: favourablePlaces[0]?.direction || "South & South-East",
    score: favourablePlaces[0]?.score || 88,
    reason: favourablePlaces[0]?.note || "",
  };

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedCity, setSelectedCity] = useState(topPlace.city);

  const activePlace = favourablePlaces[selectedIndex] ?? favourablePlaces[0];
  const activeCities = (activePlace?.cities ?? topPlace.city)
    .split("·")
    .map((c) => c.trim())
    .filter(Boolean);
  const displayCity = activeCities.includes(selectedCity)
    ? selectedCity
    : (activeCities[0] ?? topPlace.city);
  const displayScore = activePlace?.score ?? topPlace.score;
  const displayDirection = activePlace?.direction ?? topPlace.direction;
  const displayPlanet = activePlace?.planetLine ?? "Venus · Jupiter";
  const displayReason =
    selectedIndex === 0 && displayCity === topPlace.city
      ? topPlace.reason
      : `${displayCity} sits on your ${displayDirection} (${displayPlanet}) meridian. ${activePlace?.note ?? ""}`;

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Celestial champagne / obsidian backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 52%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF8 0%, #FDF4DE 52%, #FAE7BE 100%)",
        }}
      />

      {/* Bottom golden silk wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full sm:h-40"
      >
        <path
          d="M0,120 C360,195 760,95 1120,165 C1280,195 1380,150 1440,125 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(245,158,11,0.16)"}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-8">
        {/* 1. FAVOURABLE DIRECTIONS & PLACES — OPEN COMPASS + RANKED EDITORIAL LIST */}
        <div>
          <BlurFade>
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
                <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Vedic Astrocartography</span>
              </div>
              <h2 className="mt-2 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl">
                Favourable{" "}
                <span className="bg-linear-to-r from-[#059669] via-[#10B981] to-[#D97706] bg-clip-text text-transparent dark:from-[#34D399] dark:via-[#6EE7B7] dark:to-[#FACC15]">
                  Directions &amp; Places
                </span>
              </h2>
              <p className="mt-1.5 text-sm italic text-(--tone-body) sm:text-base">
                Your top 4 directions and cities ranked by planetary meridian strength.
              </p>
              <div className="mt-3.5 flex items-center justify-center gap-2.5">
                <span className="h-px w-20 bg-linear-to-r from-transparent to-emerald-600/45 sm:w-28" />
                <FourPointStar size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span className="h-px w-20 bg-linear-to-l from-transparent to-emerald-600/45 sm:w-28" />
              </div>
            </div>
          </BlurFade>

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[44fr_56fr] lg:gap-12">
            {/* LEFT: Interactive Open Compass Spotlight + Full Details (No Box) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedIndex}-${displayCity}`}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="relative flex flex-col items-center text-center lg:items-start lg:text-left"
              >
                {/* Rotating faint compass rings */}
                <div className="relative mb-6 flex h-44 w-44 items-center justify-center">
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 200 200"
                    className="absolute inset-0 h-full w-full text-emerald-600/35 dark:text-emerald-400/35"
                    animate={reduced ? undefined : { rotate: 360 }}
                    transition={reduced ? undefined : { duration: 60, repeat: Infinity, ease: "linear" }}
                  >
                    <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
                    <circle cx="100" cy="100" r="72" fill="none" stroke="currentColor" strokeWidth="1" />
                    <text x="100" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">N</text>
                    <text x="184" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">E</text>
                    <text x="100" y="191" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">S</text>
                    <text x="16" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">W</text>
                  </motion.svg>

                  <div
                    aria-hidden="true"
                    className="absolute inset-5 rounded-full bg-radial from-emerald-400/25 via-gold/15 to-transparent blur-xl"
                  />

                  <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border border-emerald-500/45 bg-white/80 shadow-[0_12px_32px_-8px_rgba(16,185,129,0.35)] backdrop-blur-md dark:bg-[#101C16]/85">
                    {selectedIndex === 0 ? (
                      <Crown className="h-4 w-4 text-amber-500 dark:text-gold" aria-hidden="true" />
                    ) : (
                      <Compass className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    )}
                    <div className="mt-0.5 font-heading text-2xl font-bold text-(--tone-text)">
                      <NumberTicker value={displayScore} />%
                    </div>
                    <span className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                      {selectedIndex === 0 ? "Best Match" : `Rank #${selectedIndex + 1}`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-emerald-700 uppercase dark:text-emerald-300">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {displayDirection}
                  </span>
                  <span className="text-amber-500/60" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-gold">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {displayPlanet}
                  </span>
                </div>

                <h3 className="mt-1.5 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl">
                  {displayCity}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-(--tone-body)">
                  {displayReason}
                </p>

                {/* Open Full Details Strip (No Box) */}
                <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-4 border-t border-amber-500/20 pt-4 text-left">
                  <div>
                    <span className="text-[10px] font-bold tracking-[0.14em] text-brown uppercase dark:text-gold/80">
                      Primary Strength
                    </span>
                    <p className="mt-1 text-xs font-semibold text-(--tone-text)">
                      {DIRECTION_FOCUS[selectedIndex] ?? DIRECTION_FOCUS[0]}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold tracking-[0.14em] text-brown uppercase dark:text-gold/80">
                      Also in {displayDirection}
                    </span>
                    <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs font-semibold">
                      {activeCities.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setSelectedCity(c)}
                          className={`cursor-pointer transition-colors ${
                            c === displayCity
                              ? "text-emerald-700 underline decoration-emerald-500/50 underline-offset-4 dark:text-emerald-300"
                              : "text-(--tone-body) hover:text-(--tone-text)"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* RIGHT: Clickable Ranked List of All 4 Places (No Boxes) */}
            <div className="divide-y divide-amber-500/20 border-y border-amber-500/20">
              {favourablePlaces.map((place, i) => {
                const isBest = i === 0;
                const isSelected = i === selectedIndex;
                const cityList = place.cities
                  .split("·")
                  .map((c) => c.trim())
                  .filter(Boolean);

                return (
                  <motion.div
                    key={place.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedIndex(i);
                      setSelectedCity(cityList[0] ?? topPlace.city);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedIndex(i);
                        setSelectedCity(cityList[0] ?? topPlace.city);
                      }
                    }}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className={`group relative cursor-pointer border-l-2 py-5 pl-3 transition-colors sm:px-4 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/8 dark:bg-emerald-500/10"
                        : "border-transparent hover:bg-amber-500/5"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-heading text-xs font-bold ${
                            isSelected || isBest
                              ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-400 dark:text-black"
                              : "border border-amber-500/35 text-brown dark:text-gold"
                          }`}
                        >
                          0{i + 1}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-heading text-lg font-bold text-(--tone-text)">
                              {place.direction}
                            </h4>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-gold">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              {place.planetLine}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-(--tone-text)">
                            {cityList.map((city, cIdx) => {
                              const isCityActive = isSelected && city === displayCity;
                              return (
                                <span key={city} className="inline-flex items-center gap-2">
                                  {cIdx > 0 && (
                                    <span className="text-amber-500/60" aria-hidden="true">
                                      ·
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedIndex(i);
                                      setSelectedCity(city);
                                    }}
                                    className={`cursor-pointer transition-colors ${
                                      isCityActive
                                        ? "text-emerald-700 underline decoration-emerald-500/60 underline-offset-4 dark:text-emerald-300"
                                        : "hover:text-emerald-700 dark:hover:text-emerald-300"
                                    }`}
                                  >
                                    {city}
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-(--tone-body)">
                            {place.note}
                          </p>
                        </div>
                      </div>

                      {/* Right Alignment Meter */}
                      <div className="flex shrink-0 items-center gap-3 pl-12 sm:flex-col sm:items-end sm:gap-1.5 sm:pl-0">
                        <span className="font-heading text-xl font-bold text-emerald-700 dark:text-emerald-300">
                          <NumberTicker value={place.score} />%
                        </span>
                        <div
                          aria-hidden="true"
                          className="h-1.5 w-24 overflow-hidden rounded-full bg-emerald-500/15"
                        >
                          <div
                            className="h-full rounded-full bg-linear-to-r from-emerald-500 to-amber-400"
                            style={{ width: `${place.score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. BEST TIME TO MOVE — OPEN EDITORIAL TIMING BAND (NO BOX) */}
        <BlurFade delay={0.05}>
          <div className="border-y border-amber-500/25 py-9">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#FACC15] to-[#D97706] text-ink-light shadow-md">
                  <CalendarClock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
                      Best Time to Move
                    </span>
                    <span className="text-amber-500/60" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-gold">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {bestTimeToMove.dashaPeriod}
                    </span>
                  </div>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                    {bestTimeToMove.windowLabel}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-(--tone-body)">
                    {bestTimeToMove.summary}
                  </p>
                </div>
              </div>

              {/* Open 3-Phase Mini Timeline */}
              <div className="flex items-center gap-4 pl-16 lg:shrink-0 lg:pl-0">
                {["Preparation", "Shubh Window", "Settlement"].map((step, idx) => (
                  <div key={step} className="flex items-center gap-3">
                    {idx > 0 && (
                      <span className="h-px w-6 border-t border-dashed border-amber-500/50" aria-hidden="true" />
                    )}
                    <div className="flex flex-col items-center text-center">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          idx === 1
                            ? "bg-amber-500 ring-4 ring-amber-400/25"
                            : "bg-amber-500/40"
                        }`}
                      />
                      <span className="mt-1.5 text-[11px] font-semibold text-(--tone-body)">
                        {step}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </BlurFade>

        {/* 3. WATCHOUTS & REMEDIES — OPEN 3-COLUMN EDITORIAL STRIP (NO BOXES) */}
        <div>
          <BlurFade>
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-gold" aria-hidden="true" />
                <h2 className="font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                  Watchouts &amp; Remedies
                </h2>
              </div>
              <p className="text-sm italic text-(--tone-body)">
                Simple Vedic precautions to keep your relocation smooth and grounded.
              </p>
            </div>
          </BlurFade>

          <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-amber-500/20">
            {watchouts.map((item, i) => (
              <motion.article
                key={item.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={`${i > 0 ? "md:pl-8" : ""} ${i < 2 ? "md:pr-8" : ""}`}
              >
                <span className="font-heading text-xs font-bold tracking-[0.16em] text-amber-700 uppercase dark:text-gold">
                  Remedy 0{i + 1}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-(--tone-text)">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                  {item.remedy}
                </p>
              </motion.article>
            ))}
          </div>
        </div>

        {/* 4. OPEN CELESTIAL CTA FINALE (NO BOX) */}
        <BlurFade delay={0.08}>
          <div className="relative pt-6 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-40 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl"
            />
            <div className="relative z-10 mx-auto max-w-xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-brown uppercase dark:text-gold">
                <FourPointStar size={12} className="text-amber-500 dark:text-gold" />
                <span>Personalised Consultation</span>
                <FourPointStar size={12} className="text-amber-500 dark:text-gold" />
              </div>
              <h3 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                Want a Personalised Relocation Muhurat?
              </h3>
              <p className="mt-2 text-sm text-(--tone-body)">
                Speak with a Vedic Pandit to verify exact Griha Pravesh dates, house facing, and city compatibility.
              </p>
              <div className="mt-6">
                <Link
                  to={PATHS.contact}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#FACC15] to-[#F59E0B] px-8 py-3 text-sm font-bold text-ink-light shadow-[0_12px_28px_-6px_rgba(250,204,21,0.65)] transition-transform hover:scale-[1.03]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Talk to Pandit</span>
                </Link>
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
