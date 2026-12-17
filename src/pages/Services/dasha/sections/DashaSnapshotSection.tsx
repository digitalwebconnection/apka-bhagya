import { motion, useReducedMotion } from "framer-motion";
import { Calendar, ChevronRight } from "lucide-react";
import dashaHeroCosmosBg from "../../../../assets/dasha-hero-cosmos-bg.jpg";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import NumberTicker from "../../../../components/ui/NumberTicker";
import { useTheme } from "../../../../hooks/useTheme";
import { PLANET_DASHA_DATA } from "../data/dashaContent";
import type {
  AntardashaPeriod,
  DashaCalculationResult,
  DashaPlanetId,
} from "../types/dasha.types";

interface DashaSnapshotSectionProps {
  result: DashaCalculationResult;
}

const STAR_POINTS = [
  { top: "9%", left: "16%", size: 2, delay: 0.2 },
  { top: "17%", left: "34%", size: 2.5, delay: 1.1 },
  { top: "11%", left: "44%", size: 3, delay: 0.6 },
  { top: "28%", left: "26%", size: 2, delay: 1.4 },
  { top: "14%", right: "18%", size: 2, delay: 0.8 },
  { top: "24%", right: "10%", size: 2.5, delay: 1.7 },
  { top: "36%", right: "28%", size: 2, delay: 0.4 },
];

const PLANET_SURFACE_GRADIENTS: Record<
  DashaPlanetId,
  { highlight: string; mid: string; shadow: string }
> = {
  Sun: { highlight: "#FEF08A", mid: "#D97706", shadow: "#451A03" },
  Moon: { highlight: "#E0F2FE", mid: "#38BDF8", shadow: "#082F49" },
  Mars: { highlight: "#FCA5A5", mid: "#DC2626", shadow: "#3B0712" },
  Rahu: { highlight: "#93C5FD", mid: "#2563EB", shadow: "#091534" },
  Jupiter: { highlight: "#FDE68A", mid: "#CA8A04", shadow: "#3B2204" },
  Saturn: { highlight: "#DDD6FE", mid: "#7C3AED", shadow: "#1E103C" },
  Mercury: { highlight: "#A7F3D0", mid: "#059669", shadow: "#022C22" },
  Ketu: { highlight: "#E9D5FF", mid: "#9333EA", shadow: "#220B38" },
  Venus: { highlight: "#FBCFE8", mid: "#DB2777", shadow: "#3B0722" },
};

function AntardashaPlanetVisual({
  planet,
  accentHex,
  isNight,
}: {
  planet: DashaPlanetId;
  accentHex: string;
  isNight: boolean;
}) {
  const surface = PLANET_SURFACE_GRADIENTS[planet];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-[56%] overflow-hidden"
    >
      {/* Ambient nebula glow */}
      <div
        className={`absolute -right-8 -bottom-8 h-40 w-40 rounded-full blur-2xl ${isNight ? "opacity-45" : "opacity-30"
          }`}
        style={{ backgroundColor: accentHex }}
      />

      {/* Cosmic Planet Sphere */}
      <div
        className="absolute -right-5 -bottom-7 h-31.5 w-31.5 rounded-full"
        style={{
          background: `radial-gradient(circle at 28% 26%, ${surface.highlight} 0%, ${surface.mid} 42%, ${surface.shadow} 82%, #050711 100%)`,
          boxShadow: isNight
            ? `0 0 28px -4px ${accentHex}66, inset -18px -14px 28px rgba(3,5,12,0.92)`
            : `0 8px 24px -4px ${accentHex}55, inset -16px -12px 24px rgba(15,10,5,0.72)`,
        }}
      >
        {/* Subtle crater / atmospheric bands */}
        <span
          className="absolute top-4 left-5 h-7 w-11 -rotate-12 rounded-full opacity-25 blur-[2px]"
          style={{ backgroundColor: surface.highlight }}
        />
        <span
          className="absolute top-12 right-6 h-4 w-8 rotate-12 rounded-full opacity-20 blur-[1px]"
          style={{ backgroundColor: surface.shadow }}
        />
        <span
          className="absolute bottom-7 left-7 h-5 w-9 -rotate-6 rounded-full opacity-25 blur-[1px]"
          style={{ backgroundColor: surface.shadow }}
        />
      </div>

      {/* Rahu / Ketu mystical node aura */}
      {(planet === "Rahu" || planet === "Ketu") && (
        <svg
          viewBox="0 0 120 120"
          className={`absolute -right-2 -bottom-2 h-28 w-28 ${isNight ? "opacity-45 mix-blend-screen" : "opacity-60"
            }`}
        >
          <path
            d="M20 92 C35 60, 52 38, 82 32 C68 50, 74 72, 98 84"
            fill="none"
            stroke={surface.highlight}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="82" cy="32" r="3" fill={surface.highlight} />
        </svg>
      )}

      {/* Left fade to preserve text legibility */}
      <div
        className={`absolute inset-0 bg-linear-to-r to-transparent ${isNight
          ? "from-[#0C101D] via-[#0C101D]/55"
          : "from-[#FFFBF2] via-[#FFFBF2]/70"
          }`}
      />
    </div>
  );
}

export default function DashaSnapshotSection({
  result,
}: DashaSnapshotSectionProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { currentMahadasha, currentAntardasha } = result;

  const progress = Math.max(0, Math.min(100, currentMahadasha.progressPercent));
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - progress / 100);

  // Current Antardasha + next two in valid Vimshottari sequence
  const allAntars = currentMahadasha.antardashas;
  const currentIdx = Math.max(
    0,
    allAntars.findIndex(
      (a) => a.isCurrent || a.id === currentAntardasha.id,
    ),
  );
  const visibleAntardashas: AntardashaPeriod[] = [0, 1, 2]
    .map((offset) => allAntars[(currentIdx + offset) % allAntars.length])
    .filter((item): item is AntardashaPeriod => Boolean(item));

  const scrollToBreakdown = () => {
    const headings = Array.from(document.querySelectorAll("h2"));
    const target = headings.find((h) =>
      /Sub-Periods Breakdown/i.test(h.textContent ?? ""),
    );
    const section = target?.closest("section") ?? target;
    if (section) {
      section.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      aria-labelledby="dasha-hero-heading"
      className={`relative overflow-hidden border-b pt-10 pb-10 transition-colors duration-200 sm:pt-14 sm:pb-12 lg:pt-16 lg:pb-14 ${isNight
        ? "border-border-dark bg-[#050711] text-[#FAF7F2]"
        : "border-border-light bg-linear-to-br from-[#FFF6E5] via-[#FCEBD0] to-[#F6DFB5] text-[#24160A]"
        }`}
    >
      {/* Full-Bleed Cosmic Background Artwork (masked in Day mode to blend into warm parchment sky) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={
          isNight
            ? undefined
            : {
              maskImage:
                "radial-gradient(ellipse 72% 78% at 80% 24%, rgba(0,0,0,0.92) 22%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 72% 78% at 80% 24%, rgba(0,0,0,0.92) 22%, transparent 78%)",
            }
        }
      >
        <img
          src={dashaHeroCosmosBg}
          alt=""
          className={`h-full w-full object-cover object-[72%_25%] select-none sm:object-center ${isNight ? "opacity-100" : "opacity-85"
            }`}
        />
      </div>

      {/* Atmospheric Contrast Vignettes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-linear-to-r to-transparent ${isNight
          ? "from-[#050711]/82 via-[#050711]/28"
          : "from-[#FFF6E5]/95 via-[#FFF6E5]/60"
          }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-linear-to-t via-transparent ${isNight
          ? "from-[#050711]/72 to-[#050711]/35"
          : "from-[#F6DFB5]/85 to-[#FFF6E5]/30"
          }`}
      />

      {/* Subtle Animated Star Twinkles */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${isNight ? "opacity-100" : "opacity-55"
          }`}
      >
        {STAR_POINTS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              top: star.top,
              left: star.left,
              right: star.right,
              width: star.size,
              height: star.size,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: [0.3, 1, 0.3], scale: [1, 1.35, 1] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                  duration: 3.2 + (idx % 3),
                  repeat: Infinity,
                  delay: star.delay,
                  ease: "easeInOut",
                }
            }
            className="absolute rounded-full bg-[#FEF08A] shadow-[0_0_8px_rgba(250,204,21,0.9)]"
          />
        ))}
      </div>

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        {/* Top Row: Left Hero Typography + Right Overlapping Active Dasha Card */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:gap-8">
          {/* Left Column: Pill + Title + Subtitle + Sparkle Divider */}
          <div className="w-full text-center lg:w-[37%] lg:pb-3 lg:text-left">
            <BlurFade delay={0.04} inView={false}>
              <div className="inline-flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2.5 rounded-full border py-1 pr-4 pl-1.5 backdrop-blur-md ${isNight
                    ? "border-[#F5C451]/35 bg-[#0C101E]/80 shadow-[0_0_24px_rgba(245,196,81,0.14)]"
                    : "border-[#E3A82B]/45 bg-white/85 shadow-[0_6px_20px_rgba(146,92,24,0.1)]"
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-radial from-[#FFF3B0] via-[#F5C451] to-[#B45309] text-[13px] font-bold text-[#FFFBEB] shadow-[0_0_12px_rgba(245,196,81,0.85)]"
                  >
                    ॐ
                  </span>
                  <span
                    className={`text-[13px] font-medium ${isNight ? "text-[#D6CFC2]" : "text-[#5C4B3B]"
                      }`}
                  >
                    Your{" "}
                    <strong
                      className={`font-semibold ${isNight ? "text-[#FAF7F2]" : "text-[#24160A]"
                        }`}
                    >
                      Dasha Chart
                    </strong>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`hidden h-px w-16 bg-linear-to-r to-transparent sm:inline-block ${isNight ? "from-[#F5C451]/65" : "from-[#C98A12]/55"
                    }`}
                />
              </div>
            </BlurFade>

            <BlurFade delay={0.1} inView={false}>
              <h1
                id="dasha-hero-heading"
                className="mt-5 font-heading leading-[1.02] font-bold tracking-[-0.02em]"
              >
                <span
                  className={`block text-[2.75rem] sm:text-[3.5rem] lg:text-[4rem] ${isNight ? "text-white" : "text-[#24160A]"
                    }`}
                >
                  Vimshottari
                </span>
                <span
                  className={`block bg-linear-to-b bg-clip-text text-[2.85rem] text-transparent sm:text-[3.65rem] lg:text-[4.15rem] ${isNight
                    ? "from-[#FFF3B0] via-[#F5C451] to-[#B87314] drop-shadow-[0_4px_22px_rgba(245,196,81,0.28)]"
                    : "from-[#E3A82B] via-[#C98A12] to-[#92400E]"
                    }`}
                >
                  Dasha
                </span>
              </h1>
            </BlurFade>

            <BlurFade delay={0.16} inView={false}>
              <p
                className={`mx-auto mt-4 max-w-[335px] text-[14px] leading-[1.6] sm:text-[15px] lg:mx-0 ${isNight ? "text-[#D4CEC3]" : "text-[#4D3D2E]"
                  }`}
              >
                Discover your life&apos;s cosmic timeline with detailed
                Vimshottari Dasha analysis.
              </p>
            </BlurFade>

            <BlurFade delay={0.2} inView={false}>
              <div
                aria-hidden="true"
                className="mx-auto mt-5 flex w-full max-w-[280px] items-center gap-2 lg:mx-0"
              >
                <span
                  className={`h-px flex-1 bg-linear-to-r from-transparent ${isNight
                    ? "via-[#F5C451]/45 to-[#F5C451]/90"
                    : "via-[#C98A12]/40 to-[#C98A12]/80"
                    }`}
                />
                <span
                  className={`text-[14px] leading-none ${isNight
                    ? "text-[#FDE68A] drop-shadow-[0_0_8px_rgba(245,196,81,0.95)]"
                    : "text-[#C98A12]"
                    }`}
                >
                  ✦
                </span>
                <span
                  className={`h-px flex-1 bg-linear-to-l from-transparent ${isNight
                    ? "via-[#F5C451]/45 to-[#F5C451]/90"
                    : "via-[#C98A12]/40 to-[#C98A12]/80"
                    }`}
                />
              </div>
            </BlurFade>
          </div>

          {/* Right Column: Active Dasha Glassmorphism Card */}
          <div className="w-full lg:mt-24 lg:w-[63%]">
            <BlurFade delay={0.22} inView={false}>
              <div
                className={`relative overflow-hidden rounded-[22px] border p-6 backdrop-blur-xl sm:px-8 sm:py-7 ${isNight
                  ? "border-[#F5C451]/38 bg-[#0D111E]/75 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(253,230,138,0.22)]"
                  : "border-[#E8CFA5] bg-[#FFFBF2]/88 shadow-[0_24px_48px_-18px_rgba(146,92,24,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]"
                  }`}
              >
                <BorderBeam
                  colorFrom={isNight ? "#FDE68A" : "#F5C451"}
                  colorTo="#C98A12"
                  duration={9}
                  size={110}
                  borderWidth={1.2}
                />

                <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
                  {/* Left Zone: Circular Progress Ring */}
                  <div className="relative flex h-[132px] w-[132px] shrink-0 items-center justify-center">
                    <svg
                      viewBox="0 0 128 128"
                      className="h-full w-full -rotate-90"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id="dashaActiveRingGrad"
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor="#FFF3B0" />
                          <stop offset="55%" stopColor="#F5C451" />
                          <stop offset="100%" stopColor="#D97706" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="64"
                        cy="64"
                        r={ringRadius}
                        fill="none"
                        stroke={
                          isNight
                            ? "rgba(255,255,255,0.14)"
                            : "rgba(214,193,158,0.55)"
                        }
                        strokeWidth="11"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r={ringRadius}
                        fill="none"
                        stroke="url(#dashaActiveRingGrad)"
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        style={{
                          filter: "drop-shadow(0 0 8px rgba(245,196,81,0.55))",
                        }}
                        initial={
                          prefersReducedMotion
                            ? { strokeDashoffset: ringDashOffset }
                            : { strokeDashoffset: ringCircumference }
                        }
                        animate={{ strokeDashoffset: ringDashOffset }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 1.05, ease: "easeOut" }
                        }
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span
                        className={`text-[28px] leading-none font-bold tracking-tight tabular-nums ${isNight ? "text-white" : "text-[#24160A]"
                          }`}
                      >
                        <NumberTicker value={progress} />%
                      </span>
                      <span
                        className={`mt-1 text-[12px] font-medium ${isNight ? "text-[#C7BEB2]" : "text-[#6B5A49]"
                          }`}
                      >
                        Progress
                      </span>
                    </div>
                  </div>

                  {/* Right Zone: Active Dasha Pill + Title + Dates + Progress Bar */}
                  <div className="w-full min-w-0 flex-1 text-center sm:text-left">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-semibold ${isNight
                        ? "border-[#F5C451]/45 bg-[#2A2010]/70 text-[#FDE68A] shadow-[inset_0_1px_0_rgba(253,230,138,0.2)]"
                        : "border-[#E3A82B]/45 bg-[#FFF6DF] text-[#6E4917]"
                        }`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-4 w-4 items-center justify-center rounded-full bg-linear-to-br from-[#FFF3B0] via-[#F5C451] to-[#B45309] text-[9px] text-[#0B0907]"
                      >
                        ✦
                      </span>
                      <span>Active Dasha</span>
                    </span>

                    <h2
                      className={`mt-3 font-heading text-[26px] leading-[1.15] font-bold tracking-[-0.01em] sm:text-[32px] ${isNight ? "text-white" : "text-[#24160A]"
                        }`}
                    >
                      {currentMahadasha.planet} Mahadasha
                    </h2>

                    <p
                      className={`mt-2 inline-flex items-center gap-2 text-[13px] font-medium tabular-nums sm:text-[14px] ${isNight ? "text-[#D6CFC2]" : "text-[#5C4B3B]"
                        }`}
                    >
                      <Calendar
                        className={`h-3.5 w-3.5 ${isNight ? "text-[#F5C451]" : "text-[#C98A12]"
                          }`}
                        aria-hidden="true"
                      />
                      <span>
                        {currentMahadasha.startDate} –{" "}
                        {currentMahadasha.endDate}
                      </span>
                    </p>

                    <div
                      aria-hidden="true"
                      className={`mt-4 h-2.5 w-full overflow-hidden rounded-full p-px ${isNight ? "bg-white/12" : "bg-[#E7DAC5]"
                        }`}
                    >
                      <motion.div
                        initial={prefersReducedMotion ? false : { width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.95, ease: "easeOut" }
                        }
                        className="h-full rounded-full bg-linear-to-r from-[#D97706] via-[#F5C451] to-[#FFF3B0] shadow-[0_0_12px_rgba(245,196,81,0.75)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </BlurFade>
          </div>
        </div>

        {/* Bottom Row: 3 Antardasha Glass Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {visibleAntardashas.map((antar, idx) => {
            const info = PLANET_DASHA_DATA[antar.planet];
            return (
              <BlurFade
                key={antar.id}
                delay={0.28 + idx * 0.06}
                inView={false}
              >
                <button
                  type="button"
                  onClick={scrollToBreakdown}
                  className={`group relative flex min-h-[146px] w-full items-center justify-between overflow-hidden rounded-[18px] border px-6 py-5 text-left backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 ${isNight
                    ? "border-[#F5C451]/35 bg-[#0C101D]/82 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85),inset_0_-1px_0_rgba(245,196,81,0.35)] hover:border-[#F5C451]/70"
                    : "border-[#E8CFA5] bg-[#FFFBF2]/88 shadow-[0_14px_32px_-16px_rgba(146,92,24,0.22),inset_0_-1px_0_rgba(201,138,18,0.3)] hover:border-[#C98A12]/70"
                    }`}
                >
                  {/* Colored Top Edge Accent Line */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 right-0 left-0 h-[2px] ${isNight ? "bg-white/8" : "bg-[#EAE0CF]"
                      }`}
                  >
                    <span
                      className="block h-full w-3/4"
                      style={{
                        background: `linear-gradient(90deg, ${info.accentHex}, ${info.accentHex}88, transparent)`,
                      }}
                    />
                  </span>

                  {/* Bottom Golden Rim Highlight */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-linear-to-r opacity-80 ${isNight
                      ? "from-[#F5C451]/75 via-[#FDE68A]/35 to-[#F5C451]/75"
                      : "from-[#C98A12]/55 via-[#F5C451]/35 to-[#C98A12]/55"
                      }`}
                  />

                  {/* Right-Side Cosmic Planet Visual */}
                  <AntardashaPlanetVisual
                    planet={antar.planet}
                    accentHex={info.accentHex}
                    isNight={isNight}
                  />

                  {/* Left Content */}
                  <div className="relative z-10 pr-4">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shadow-[0_0_8px_currentColor]"
                        style={{
                          backgroundColor: info.accentHex,
                          color: info.accentHex,
                        }}
                      />
                      <span
                        className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${isNight ? "text-[#D1CBC0]" : "text-[#6B5A49]"
                          }`}
                      >
                        ANTARDASHA
                      </span>
                    </div>

                    <p
                      className={`mt-2 font-heading text-[24px] leading-tight font-bold sm:text-[26px] ${isNight ? "text-white" : "text-[#24160A]"
                        }`}
                    >
                      {antar.planet}
                    </p>

                    <p
                      className={`mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium tabular-nums ${isNight ? "text-[#D4CEC3]" : "text-[#5C4B3B]"
                        }`}
                    >
                      <Calendar
                        className={`h-3.5 w-3.5 ${isNight ? "text-[#F5C451]" : "text-[#C98A12]"
                          }`}
                        aria-hidden="true"
                      />
                      <span>
                        {antar.startDate} – {antar.endDate}
                      </span>
                    </p>
                  </div>

                  {/* Right Action Chevron */}
                  <span
                    aria-hidden="true"
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 group-hover:translate-x-0.5 ${isNight
                      ? "border-[#F5C451]/45 bg-[#0A0D18]/80 text-white shadow-[0_0_16px_rgba(0,0,0,0.6)] group-hover:border-[#F5C451] group-hover:text-[#FDE68A]"
                      : "border-[#E3A82B]/45 bg-[#F7ECD7]/90 text-[#5C3D12] shadow-xs group-hover:border-[#C98A12] group-hover:text-[#24160A]"
                      }`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </section>
  );
}
