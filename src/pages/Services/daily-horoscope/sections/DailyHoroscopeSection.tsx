import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Palette, Star } from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import MagicCard from "../../../../components/ui/MagicCard";
import Section from "../../../../components/ui/Section";
import type { RulingPlanetKey } from "./Zodiac3DPlanet";

const Zodiac3DPlanet = lazy(() => import("./Zodiac3DPlanet"));

interface ZodiacSign {
  id: string;
  name: string;
  vedic: string;
  glyph: string;
  dates: string;
  element: string;
  rulingPlanet: string;
  luckyColor: string;
  luckyNumber: string;
  scores: { love: number; career: number; vitality: number };
  reading: string;
}

const ZODIAC_SIGNS: ZodiacSign[] = [
  {
    id: "aries",
    name: "Aries",
    vedic: "Mesha",
    glyph: "♈\uFE0E",
    dates: "Mar 21 – Apr 19",
    element: "Agni · Fire",
    rulingPlanet: "Mars (Mangala)",
    luckyColor: "Warm Saffron",
    luckyNumber: "9",
    scores: { love: 84, career: 92, vitality: 88 },
    reading:
      "Decisive energy favors bold career conversations before noon. Avoid rushing financial commitments late in the day.",
  },
  {
    id: "taurus",
    name: "Taurus",
    vedic: "Vrishabha",
    glyph: "♉\uFE0E",
    dates: "Apr 20 – May 20",
    element: "Prithvi · Earth",
    rulingPlanet: "Venus (Shukra)",
    luckyColor: "Ivory Gold",
    luckyNumber: "6",
    scores: { love: 90, career: 82, vitality: 85 },
    reading:
      "Steady focus brings clarity to family and property matters. A thoughtful gesture strengthens a close partnership.",
  },
  {
    id: "gemini",
    name: "Gemini",
    vedic: "Mithuna",
    glyph: "♊\uFE0E",
    dates: "May 21 – Jun 20",
    element: "Vayu · Air",
    rulingPlanet: "Mercury (Budha)",
    luckyColor: "Emerald Mint",
    luckyNumber: "5",
    scores: { love: 80, career: 89, vitality: 82 },
    reading:
      "Short journeys, writing, and client pitches flow effortlessly today. Double-check travel or meeting timings.",
  },
  {
    id: "cancer",
    name: "Cancer",
    vedic: "Karka",
    glyph: "♋\uFE0E",
    dates: "Jun 21 – Jul 22",
    element: "Jala · Water",
    rulingPlanet: "Moon (Chandra)",
    luckyColor: "Pearl White",
    luckyNumber: "2",
    scores: { love: 92, career: 78, vitality: 84 },
    reading:
      "Intuition runs deep—trust quiet reflection over noisy advice. Comfort at home restores your creative momentum.",
  },
  {
    id: "leo",
    name: "Leo",
    vedic: "Simha",
    glyph: "♌\uFE0E",
    dates: "Jul 23 – Aug 22",
    element: "Agni · Fire",
    rulingPlanet: "Sun (Surya)",
    luckyColor: "Bright Gold",
    luckyNumber: "1",
    scores: { love: 86, career: 94, vitality: 91 },
    reading:
      "Leadership opportunities surface naturally when you listen first. Recognition arrives from an unexpected mentor.",
  },
  {
    id: "virgo",
    name: "Virgo",
    vedic: "Kanya",
    glyph: "♍\uFE0E",
    dates: "Aug 23 – Sep 22",
    element: "Prithvi · Earth",
    rulingPlanet: "Mercury (Budha)",
    luckyColor: "Sage Olive",
    luckyNumber: "5",
    scores: { love: 79, career: 90, vitality: 86 },
    reading:
      "Organizing schedules and clearing pending tasks unlocks mental peace. Prioritize hydration and light rest.",
  },
  {
    id: "libra",
    name: "Libra",
    vedic: "Tula",
    glyph: "♎\uFE0E",
    dates: "Sep 23 – Oct 22",
    element: "Vayu · Air",
    rulingPlanet: "Venus (Shukra)",
    luckyColor: "Rose Ivory",
    luckyNumber: "6",
    scores: { love: 93, career: 84, vitality: 82 },
    reading:
      "Harmony returns to creative collaborations and love. An honest conversation resolves lingering hesitation.",
  },
  {
    id: "scorpio",
    name: "Scorpio",
    vedic: "Vrishchika",
    glyph: "♏\uFE0E",
    dates: "Oct 23 – Nov 21",
    element: "Jala · Water",
    rulingPlanet: "Mars (Mangala)",
    luckyColor: "Deep Coral",
    luckyNumber: "9",
    scores: { love: 85, career: 91, vitality: 87 },
    reading:
      "Research, strategy, and long-term planning pay off quietly. Keep your next big move private until it matures.",
  },
  {
    id: "sagittarius",
    name: "Sagittarius",
    vedic: "Dhanu",
    glyph: "♐\uFE0E",
    dates: "Nov 22 – Dec 21",
    element: "Agni · Fire",
    rulingPlanet: "Jupiter (Guru)",
    luckyColor: "Turmeric Yellow",
    luckyNumber: "3",
    scores: { love: 86, career: 88, vitality: 90 },
    reading:
      "Higher learning, teaching, and spiritual study feel deeply rewarding. Say yes to an inspiring invitation.",
  },
  {
    id: "capricorn",
    name: "Capricorn",
    vedic: "Makara",
    glyph: "♑\uFE0E",
    dates: "Dec 22 – Jan 19",
    element: "Prithvi · Earth",
    rulingPlanet: "Saturn (Shani)",
    luckyColor: "Slate Indigo",
    luckyNumber: "8",
    scores: { love: 78, career: 93, vitality: 85 },
    reading:
      "Patient discipline turns a complex goal into measurable progress. Elders or senior colleagues offer steady backing.",
  },
  {
    id: "aquarius",
    name: "Aquarius",
    vedic: "Kumbha",
    glyph: "♒\uFE0E",
    dates: "Jan 20 – Feb 18",
    element: "Vayu · Air",
    rulingPlanet: "Saturn (Shani)",
    luckyColor: "Sapphire Blue",
    luckyNumber: "8",
    scores: { love: 82, career: 89, vitality: 86 },
    reading:
      "Fresh ideas spark meaningful community connections. Channel unconventional insight into one practical step.",
  },
  {
    id: "pisces",
    name: "Pisces",
    vedic: "Meena",
    glyph: "♓\uFE0E",
    dates: "Feb 19 – Mar 20",
    element: "Jala · Water",
    rulingPlanet: "Jupiter (Guru)",
    luckyColor: "Soft Amber",
    luckyNumber: "3",
    scores: { love: 91, career: 81, vitality: 84 },
    reading:
      "Gentle compassion and artistic flow guide your afternoon. Evening meditation brings crystal-clear perspective.",
  },
];

export default function DailyHoroscopeSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>("leo");
  const [clockAngle, setClockAngle] = useState<number>(4 * 30); // Leo = index 4 (120deg)
  const active =
    ZODIAC_SIGNS.find((s) => s.id === selectedId) ?? ZODIAC_SIGNS[4];

  const selectSign = (signId: string, idx: number) => {
    setSelectedId(signId);
    const target = idx * 30;
    setClockAngle((prev) => {
      const normalizedPrev = ((prev % 360) + 360) % 360;
      let diff = target - normalizedPrev;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      return prev + diff;
    });
  };

  return (
    <Section
      surface="base"
      className={`relative overflow-hidden border-b border-(--tone-border) py-20 sm:py-14 ${
        isNight ? "" : "bg-white!"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-4xl">
            Today&apos;s Guidance for Your Sign
          </h2>
          <p className="mt-3 text-base text-(--tone-body)">
            Pick your sign on the zodiac wheel to view today&apos;s transit
            insight, cosmic alignment, and lucky cues.
          </p>
        </div>

        {/* Mobile / Tablet Quick Sign Grid */}
        <div
          role="tablist"
          aria-label="Choose your zodiac sign"
          className="mt-10 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:hidden"
        >
          {ZODIAC_SIGNS.map((sign, idx) => {
            const isActive = sign.id === active.id;
            return (
              <button
                key={sign.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectSign(sign.id, idx)}
                className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all ${
                  isActive
                    ? "border-[#EAB308] bg-[#FACC15] text-[#1C1917] shadow-sm"
                    : isNight
                      ? "border-border-dark bg-card-dark text-[#FAF7F2]"
                      : "border-border-light bg-[#FFFDF7] text-ink-light"
                }`}
              >
                <span
                  className="font-serif text-lg leading-none"
                  aria-hidden="true"
                >
                  {sign.glyph}
                </span>
                <span className="mt-1 text-xs font-bold">{sign.name}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Interactive Zodiac Wheel (5 cols) + Editorial Reading (7 cols) */}
        <div className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Interactive 12-Sign Circular Zodiac Wheel (desktop) */}
          <div className="relative hidden h-97.5 w-full items-center justify-center lg:col-span-5 lg:flex">
            {/* Pixel-exact SVG rings, 12 zodiac spokes & active golden spoke */}
            <svg
              viewBox="0 0 390 390"
              className="pointer-events-none absolute h-97.5 w-97.5"
              aria-hidden="true"
            >
              <circle
                cx="195"
                cy="195"
                r="160"
                fill="none"
                stroke={
                  isNight
                    ? "rgba(250, 204, 21, 0.45)"
                    : "rgba(180, 115, 12, 0.55)"
                }
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <circle
                cx="195"
                cy="195"
                r="112"
                fill="none"
                stroke={
                  isNight
                    ? "rgba(250, 204, 21, 0.22)"
                    : "rgba(180, 115, 12, 0.3)"
                }
                strokeWidth="1.2"
              />
              {ZODIAC_SIGNS.map((sign, idx) => {
                const a = ((idx * 30 - 90) * Math.PI) / 180;
                return (
                  <line
                    key={sign.id}
                    x1={195 + Math.cos(a) * 80}
                    y1={195 + Math.sin(a) * 80}
                    x2={195 + Math.cos(a) * 160}
                    y2={195 + Math.sin(a) * 160}
                    stroke={
                      isNight
                        ? "rgba(250, 204, 21, 0.16)"
                        : "rgba(180, 115, 12, 0.22)"
                    }
                    strokeWidth="1"
                  />
                );
              })}
            </svg>

            {/* Smooth rotating clock hand + moving yellow highlight circle */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute z-10 h-80 w-[320px]"
              animate={{ rotate: clockAngle }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 120, damping: 18 }
              }
            >
              {/* Moving yellow highlight circle that travels with the arrow */}
              <div className="absolute -top-6 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full border border-[#CA8A04] bg-[#FACC15] shadow-[0_8px_20px_-4px_rgba(250,204,21,0.65)]" />
              {/* Clock pointer from center medallion to the moving highlight */}
              <div
                className={`absolute top-6 left-1/2 h-14 w-[2.5px] -translate-x-1/2 rounded-full ${
                  isNight ? "bg-[#FACC15]" : "bg-[#CA8A04]"
                }`}
              />
            </motion.div>

            {/* Center Active Sign Medallion (steady, no pop) */}
            <div
              className={`relative z-10 flex h-40 w-40 flex-col items-center justify-center rounded-full border text-center shadow-lg transition-colors duration-300 ${
                isNight
                  ? "border-[#FACC15]/40 bg-card-dark shadow-[0_0_40px_rgba(250,204,21,0.12)]"
                  : "border-[#FACC15]/60 bg-[#FFFDF7] shadow-[0_14px_34px_-10px_rgba(250,204,21,0.35)]"
              }`}
            >
              <span
                className={`font-serif text-3xl leading-none ${
                  isNight ? "text-[#FACC15]" : "text-[#CA8A04]"
                }`}
                aria-hidden="true"
              >
                {active.glyph}
              </span>
              <span className="mt-2 font-heading text-lg font-bold text-(--tone-text)">
                {active.name}
              </span>
              <span className="text-[11px] font-medium text-(--tone-body)">
                {active.vedic}
              </span>
              <span
                className={`mt-1 text-[10px] font-semibold ${
                  isNight ? "text-[#FACC15]/80" : "text-[#CA8A04]"
                }`}
              >
                {active.element}
              </span>
            </div>

            {/* 12 Interactive Sign Nodes around the ring */}
            {ZODIAC_SIGNS.map((sign, idx) => {
              const angle = ((idx * 30 - 90) * Math.PI) / 180;
              const radius = 160;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = sign.id === active.id;

              return (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => selectSign(sign.id, idx)}
                  title={`${sign.name} (${sign.vedic})`}
                  style={{
                    transform: `translate(${x}px, ${y}px)`,
                  }}
                  className={`absolute z-20 flex h-12 w-12 flex-col items-center justify-center rounded-full border transition-colors duration-200 ${
                    isActive
                      ? "border-transparent bg-transparent text-[#1C1917]"
                      : isNight
                        ? "border-border-dark bg-card-dark text-[#FAF7F2] hover:border-[#FACC15]/60 hover:text-[#FACC15]"
                        : "border-[#696969] bg-white text-[#000000] shadow-xs hover:border-[#FACC15] hover:bg-[#FFFBEB]"
                  }`}
                >
                  <span
                    className="font-serif text-base leading-none"
                    aria-hidden="true"
                  >
                    {sign.glyph}
                  </span>
                  <span className="mt-0.5 text-[8px] font-bold tracking-tight uppercase">
                    {sign.name.slice(0, 3)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Editorial Horoscope Reading Card */}
          <div className="lg:col-span-7">
            <MagicCard
              className={
                isNight
                  ? "shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_32px_-8px_rgba(250,204,21,0.16)]"
                  : "shadow-[0_18px_40px_-12px_rgba(28,21,16,0.12),0_4px_14px_-4px_rgba(28,21,16,0.06)]"
              }
              borderColor={isNight ? "rgba(250, 204, 21, 0.24)" : "#E5DDD0"}
              gradientColor="transparent"
              gradientFrom={isNight ? "rgba(250, 204, 21, 0.35)" : "#E5DDD0"}
              gradientTo={isNight ? "rgba(250, 204, 21, 0.24)" : "#E5DDD0"}
              surfaceClassName={
                isNight ? "bg-[#14100C] p-7 sm:p-9" : "bg-white p-7 sm:p-9"
              }
            >
              <div>
                {/* Header + Live 3D Ruling Planet Stage */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#FDE047] via-[#FACC15] to-[#EAB308] font-serif text-2xl text-[#1C1917] shadow-[0_8px_20px_-6px_rgba(250,204,21,0.55)]">
                      <span aria-hidden="true">{active.glyph}</span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-heading text-2xl font-bold text-(--tone-text)">
                          {active.name} ({active.vedic})
                        </h3>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isNight
                              ? "bg-[#FACC15]/15 text-[#FACC15]"
                              : "bg-[#FEF3C7] text-ink-light"
                          }`}
                        >
                          Today&apos;s Transit
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-(--tone-body)">
                        {active.dates} · {active.element}
                      </p>
                    </div>
                  </div>

                  {/* Live 3D Ruling Planet Model */}
                  <Suspense
                    fallback={
                      <div className="h-28 w-28 shrink-0 sm:h-32 sm:w-32" />
                    }
                  >
                    <Zodiac3DPlanet
                      planet={
                        active.rulingPlanet.split(" ")[0] as RulingPlanetKey
                      }
                      isNight={isNight}
                    />
                  </Suspense>
                </div>

                {/* Editorial Reading */}
                <p className="mt-3 border-l-2 border-[#FACC15] pl-4 text-base leading-relaxed text-(--tone-text)/90 sm:text-[17px]">
                  &ldquo;{active.reading}&rdquo;
                </p>

                {/* Daily Cosmic Alignment Bars */}
                <div
                  className={`mt-6 grid gap-4 border-t pt-5 sm:grid-cols-3 ${
                    isNight ? "border-border-dark" : "border-[#D6CFC6]"
                  }`}
                >
                  {(
                    [
                      ["Love & Harmony", active.scores.love],
                      ["Career & Focus", active.scores.career],
                      ["Vitality", active.scores.vitality],
                    ] as const
                  ).map(([label, score]) => (
                    <div key={label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-(--tone-body)">
                          {label}
                        </span>
                        <span className="font-bold text-(--tone-text)">
                          {score}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-(--tone-border)">
                        <div
                          className="h-full rounded-full bg-[#FACC15] transition-all duration-300"
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Clean 3-Column Auspicious Cues (no stacked boxes) */}
                <div
                  className={`mt-6 grid gap-4 border-t pt-5 sm:grid-cols-3 sm:divide-x ${
                    isNight
                      ? "border-border-dark sm:divide-border-dark"
                      : "border-[#D6CFC6] sm:divide-[#D6CFC6]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:pr-4">
                    <Compass
                      className={`h-4 w-4 shrink-0 ${isNight ? "text-[#FACC15]" : "text-[#CA8A04]"}`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[10px] font-semibold text-(--tone-body) uppercase">
                        Ruling Planet
                      </p>
                      <p className="text-xs font-bold text-(--tone-text)">
                        {active.rulingPlanet}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:px-4">
                    <Palette
                      className={`h-4 w-4 shrink-0 ${isNight ? "text-[#FACC15]" : "text-[#CA8A04]"}`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[10px] font-semibold text-(--tone-body) uppercase">
                        Lucky Color
                      </p>
                      <p className="text-xs font-bold text-(--tone-text)">
                        {active.luckyColor}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:pl-4">
                    <Star
                      className="h-4 w-4 shrink-0 fill-[#FACC15] text-[#EAB308]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[10px] font-semibold text-(--tone-body) uppercase">
                        Lucky Number
                      </p>
                      <p className="text-xs font-bold text-(--tone-text)">
                        {active.luckyNumber}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-7">
                  <Link
                    to={`/services/daily-horoscope/${active.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-6 py-2.5 text-sm font-semibold text-[#1C1917] shadow-[0_8px_22px_-6px_rgba(250,204,21,0.55)] transition-colors hover:bg-[#EAB308]"
                  >
                    <span>Read Full Horoscope</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </MagicCard>
          </div>
        </div>
      </div>
    </Section>
  );
}
