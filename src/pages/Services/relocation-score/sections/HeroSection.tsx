import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, MapPin, Sparkles } from "lucide-react";
import { GeoGlobe, type GlobeLocation } from "../../../../components/ui/geo-globe";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";

const RELOCATION_LOCATIONS: readonly GlobeLocation[] = [
  { id: "in-west", label: "Mumbai", lat: 19.08, lon: 72.88 },
  { id: "in-south", label: "Bengaluru", lat: 12.97, lon: 77.59 },
  { id: "in-north", label: "New Delhi", lat: 28.61, lon: 77.21 },
  { id: "eu-west", label: "London", lat: 51.51, lon: -0.13 },
  { id: "us-east", label: "New York", lat: 40.71, lon: -74.01 },
  { id: "ap-south", label: "Singapore", lat: 1.35, lon: 103.82 },
  { id: "ap-east", label: "Tokyo", lat: 35.68, lon: 139.69 },
  { id: "me-gulf", label: "Dubai", lat: 25.2, lon: 55.27 },
  { id: "au-east", label: "Sydney", lat: -33.87, lon: 151.21 },
  { id: "ca-east", label: "Toronto", lat: 43.65, lon: -79.38 },
  { id: "us-west", label: "San Francisco", lat: 37.77, lon: -122.42 },
  { id: "eu-central", label: "Berlin", lat: 52.52, lon: 13.4 },
];

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const SPARKLE_STARS = [
  { pos: "top-[14%] left-[44%]", size: 22, delay: 0 },
  { pos: "top-[24%] right-[7%]", size: 17, delay: 0.4 },
  { pos: "bottom-[22%] left-[47%]", size: 14, delay: 0.8 },
  { pos: "bottom-[15%] right-[11%]", size: 19, delay: 1.2 },
  { pos: "top-[64%] left-[4%]", size: 14, delay: 0.6 },
  { pos: "top-[10%] right-[24%]", size: 12, delay: 1.5 },
  { pos: "bottom-[34%] right-[4%]", size: 11, delay: 0.9 },
];

const FLOATING_MOTES = [
  { pos: "top-[22%] left-[28%]", delay: 0, dur: 4.2 },
  { pos: "top-[42%] left-[52%]", delay: 0.7, dur: 3.8 },
  { pos: "bottom-[30%] left-[22%]", delay: 1.1, dur: 4.6 },
  { pos: "top-[18%] right-[34%]", delay: 0.4, dur: 4.0 },
  { pos: "bottom-[26%] right-[28%]", delay: 1.4, dur: 3.6 },
  { pos: "top-[52%] right-[8%]", delay: 0.9, dur: 4.4 },
];

function FourPointStar({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 L14.3 9.7 L23 12 L14.3 14.3 L12 23 L9.7 14.3 L1 12 L9.7 9.7 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function HeroSection() {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  const item = (delay: number) => ({
    initial: reduced ? { opacity: 1 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduced ? 0 : 0.48,
      delay: reduced ? 0 : delay,
      ease: "easeOut" as const,
    },
  });

  const scrollToForm = () =>
    document
      .getElementById("relocation-form")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

  return (
    <Section
      surface="base"
      className="relative overflow-hidden rounded-b-4xl py-12 sm:rounded-b-[2.75rem] sm:py-16 lg:py-20"
    >
      {/* Cream-to-champagne (day) / Obsidian-to-espresso (night) gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(135deg, #0B0907 0%, #14100C 52%, #1E160D 100%)"
            : "linear-gradient(135deg, #FFFDF9 0%, #FEF6E4 52%, #FDEBC4 100%)",
        }}
      />

      {/* Faint Zodiac Wheel watermark in top-left corner */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 500 500"
        className="pointer-events-none absolute -top-28 -left-24 h-125 w-125 opacity-30 sm:h-145 sm:w-145"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 110, repeat: Infinity, ease: "linear" }}
      >
        <circle
          cx="250"
          cy="250"
          r="230"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.16)" : "rgba(217,119,6,0.18)"}
          strokeWidth="1.2"
        />
        <circle
          cx="250"
          cy="250"
          r="186"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.12)" : "rgba(217,119,6,0.14)"}
          strokeWidth="1"
        />
        <circle
          cx="250"
          cy="250"
          r="140"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.09)" : "rgba(217,119,6,0.1)"}
          strokeWidth="1"
        />
        {ZODIAC_GLYPHS.map((glyph, idx) => {
          const deg = idx * 30;
          const rad = (deg * Math.PI) / 180;
          const textRad = ((deg + 15) * Math.PI) / 180;
          return (
            <g key={glyph}>
              <line
                x1={250 + Math.cos(rad) * 140}
                y1={250 + Math.sin(rad) * 140}
                x2={250 + Math.cos(rad) * 230}
                y2={250 + Math.sin(rad) * 230}
                stroke={isNight ? "rgba(250,204,21,0.12)" : "rgba(217,119,6,0.14)"}
                strokeWidth="1"
              />
              <text
                x={250 + Math.cos(textRad) * 208}
                y={250 + Math.sin(textRad) * 208}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="20"
                fill={isNight ? "rgba(250,204,21,0.22)" : "rgba(180,83,9,0.2)"}
              >
                {glyph}
              </text>
            </g>
          );
        })}
      </motion.svg>

      {/* Flowing golden silk waves & clouds at the bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full sm:h-52"
      >
        <defs>
          <linearGradient id="silkRibbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isNight ? "rgba(250,204,21,0.08)" : "rgba(245,158,11,0.28)"} />
            <stop offset="50%" stopColor={isNight ? "rgba(253,224,71,0.18)" : "rgba(250,204,21,0.52)"} />
            <stop offset="100%" stopColor={isNight ? "rgba(217,119,6,0.24)" : "rgba(217,119,6,0.58)"} />
          </linearGradient>
        </defs>
        <path
          d="M0,210 C320,270 660,150 980,210 C1200,250 1350,155 1440,105 L1440,280 L0,280 Z"
          fill={isNight ? "rgba(250,204,21,0.04)" : "rgba(255,255,255,0.5)"}
        />
        <path
          d="M0,242 C380,190 740,272 1100,206 C1260,178 1370,192 1440,168 L1440,280 L0,280 Z"
          fill={isNight ? "rgba(217,119,6,0.07)" : "rgba(254,243,199,0.68)"}
        />
        <path
          d="M-40,238 C280,268 620,196 960,224 C1180,242 1340,185 1480,120"
          fill="none"
          stroke="url(#silkRibbonGrad)"
          strokeWidth="3"
        />
        <motion.path
          d="M-40,238 C280,268 620,196 960,224 C1180,242 1340,185 1480,120"
          fill="none"
          stroke={isNight ? "rgba(253,224,71,0.75)" : "rgba(255,251,235,0.9)"}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="160 1400"
          animate={reduced ? undefined : { strokeDashoffset: [1560, 0] }}
          transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* Breathing radial glow behind the right globe */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        animate={reduced ? undefined : { opacity: [0.72, 1, 0.72] }}
        transition={reduced ? undefined : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: isNight
            ? "radial-gradient(circle at 74% 50%, rgba(250,204,21,0.16) 0%, rgba(217,119,6,0.09) 38%, transparent 66%)"
            : "radial-gradient(circle at 74% 50%, rgba(255,255,255,0.72) 0%, rgba(254,243,199,0.42) 38%, transparent 68%)",
        }}
      />

      {/* Ambient floating golden dust motes */}
      {FLOATING_MOTES.map((mote, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_rgba(250,204,21,0.85)] ${mote.pos}`}
          animate={
            reduced
              ? undefined
              : { y: [0, -16, 0], opacity: [0.15, 0.85, 0.15], scale: [0.7, 1.25, 0.7] }
          }
          transition={
            reduced
              ? undefined
              : { duration: mote.dur, delay: mote.delay, repeat: Infinity, ease: "easeInOut" }
          }
        />
      ))}

      {/* 4-point golden sparkles */}
      {SPARKLE_STARS.map((star, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 text-amber-500/85 dark:text-gold/85 ${star.pos}`}
          animate={
            reduced
              ? undefined
              : {
                opacity: [0.4, 1, 0.4],
                scale: [0.8, 1.2, 0.8],
                rotate: [0, 18, 0],
              }
          }
          transition={
            reduced
              ? undefined
              : { duration: 3.4, delay: star.delay, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <FourPointStar size={star.size} />
        </motion.span>
      ))}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[48fr_52fr] lg:gap-6">
          {/* LEFT CONTENT */}
          <div className="min-w-0">
            <motion.h1
              {...item(0.1)}
              className="mt-1 font-heading text-4xl leading-[1.04] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.55rem]"
            >
              Relocation
              <span className="mt-1 flex items-end gap-3">
                <span
                  className={
                    isNight
                      ? "bg-linear-to-r from-[#FDE047] via-[#FACC15] to-[#D97706] bg-clip-text text-transparent"
                      : "bg-linear-to-r from-[#D97706] via-[#9A5B25] to-brown bg-clip-text text-transparent"
                  }
                >
                  Score
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 28"
                  className="mb-1.5 h-5 w-28 shrink-0 sm:h-6 sm:w-36"
                  fill="none"
                >
                  <path
                    d="M4 22 C54 6, 118 4, 174 14"
                    stroke="url(#relocationSwooshGrad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient
                      id="relocationSwooshGrad"
                      x1="0"
                      y1="0"
                      x2="180"
                      y2="0"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#D97706" />
                      <stop offset="65%" stopColor="#FACC15" />
                      <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </motion.h1>

            <motion.p
              {...item(0.18)}
              className="mt-5 max-w-130 text-base leading-relaxed text-(--tone-body) sm:text-[1.05rem]"
            >
              Discover how a new city aligns with your Vedic birth chart.
              Analyse planetary directions, Dasha timing, and relocation harmony before you move.
            </motion.p>

            <motion.div {...item(0.24)} className="mt-7">
              <motion.button
                type="button"
                onClick={scrollToForm}
                whileHover={reduced ? undefined : { scale: 1.025, y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                className="group relative inline-flex min-h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-[#FACC15] to-[#F59E0B] px-8 py-3.5 text-sm font-bold text-ink-light shadow-[0_12px_30px_-6px_rgba(250,204,21,0.68)] transition-shadow duration-200 hover:shadow-[0_18px_38px_-6px_rgba(245,158,11,0.8)] sm:w-auto"
              >
                {!reduced && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent"
                    animate={{ x: ["-40%", "360%"] }}
                    transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" }}
                  />
                )}
                <span className="relative z-10">Check Relocation Score</span>
                <ArrowRight
                  className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </motion.div>

            {/* Three stat chips */}
            <motion.div
              {...item(0.3)}
              className="mt-8 grid grid-cols-3 gap-2.5 sm:max-w-135 sm:gap-3.5"
            >
              <motion.div
                whileHover={reduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs transition-colors hover:border-gold/70 dark:bg-(--tone-card)/85 sm:px-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">
                    4 Pillars
                  </div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Life Areas
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={reduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs transition-colors hover:border-gold/70 dark:bg-(--tone-card)/85 sm:px-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">
                    Vedic Map
                  </div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Best Directions
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={reduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs transition-colors hover:border-gold/70 dark:bg-(--tone-card)/85 sm:px-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">
                    Free
                  </div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Instant Report
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* RIGHT VISUAL: Dotted GeoGlobe framed by sweeping golden orbit arcs */}
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.65, delay: 0.14, ease: "easeOut" }}
            className="relative flex min-w-0 items-center justify-center"
          >
            {/* Sweeping golden orbital arcs behind/around the globe */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 440"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              <defs>
                <linearGradient id="orbitGoldA" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(217,119,6,0)" />
                  <stop offset="35%" stopColor="rgba(217,119,6,0.55)" />
                  <stop offset="70%" stopColor="rgba(250,204,21,0.75)" />
                  <stop offset="100%" stopColor="rgba(250,204,21,0)" />
                </linearGradient>
                <linearGradient id="orbitGoldB" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(217,119,6,0)" />
                  <stop offset="50%" stopColor="rgba(245,158,11,0.45)" />
                  <stop offset="100%" stopColor="rgba(250,204,21,0)" />
                </linearGradient>
              </defs>
              <ellipse
                cx="300"
                cy="228"
                rx="268"
                ry="104"
                transform="rotate(-14 300 228)"
                stroke="url(#orbitGoldA)"
                strokeWidth="2"
              />
              <motion.ellipse
                cx="300"
                cy="228"
                rx="268"
                ry="104"
                transform="rotate(-14 300 228)"
                stroke={isNight ? "rgba(253,224,71,0.9)" : "rgba(250,204,21,0.95)"}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="110 1120"
                animate={reduced ? undefined : { strokeDashoffset: [1230, 0] }}
                transition={reduced ? undefined : { duration: 7, repeat: Infinity, ease: "linear" }}
              />
              <ellipse
                cx="300"
                cy="218"
                rx="240"
                ry="82"
                transform="rotate(12 300 218)"
                stroke="url(#orbitGoldB)"
                strokeWidth="1.25"
              />
              <motion.ellipse
                cx="300"
                cy="218"
                rx="240"
                ry="82"
                transform="rotate(12 300 218)"
                stroke={isNight ? "rgba(245,158,11,0.85)" : "rgba(217,119,6,0.75)"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="80 980"
                animate={reduced ? undefined : { strokeDashoffset: [0, 1060] }}
                transition={reduced ? undefined : { duration: 8.5, repeat: Infinity, ease: "linear" }}
              />
            </svg>

            <motion.div
              className="relative z-10 w-full"
              animate={reduced ? undefined : { y: [0, -6, 0] }}
              transition={reduced ? undefined : { duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <GeoGlobe
                locations={RELOCATION_LOCATIONS}
                defaultCenter={{ lat: 20, lon: 65 }}
                autoRotate
                coastline
                density="regular"
                label="Global relocation connections"
                className="mx-auto max-w-145"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
