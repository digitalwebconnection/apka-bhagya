import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, ClipboardList, MapPin, Orbit } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import { CONTINENT_POLYGONS } from "../../../../components/ui/geo-globe-utils/geo-data";
import {
  createScreenPoint,
  projectLatLonGlobe,
  rotationFromView,
  type GlobeView,
} from "../../../../components/ui/geo-globe-utils/geo";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";

const STEPS = [
  {
    step: 1,
    title: "Share Your Details",
    description:
      "Add your birth date, time, place, and your preferred destination.",
    Icon: ClipboardList,
  },
  {
    step: 2,
    title: "Get Vedic Analysis",
    description:
      "We study your planetary positions, houses, and astrocartography to assess relocation potential.",
    Icon: Orbit,
  },
  {
    step: 3,
    title: "Receive Your Relocation Report",
    description:
      "Get your Relocation Score, favourable locations, timing for the move, and key recommendations.",
    Icon: BarChart3,
  },
] as const;

function buildHorizonContinents(cx: number, cy: number, radius: number): string[] {
  const view: GlobeView = {
    cx,
    cy,
    radius,
    rotation: rotationFromView(18, 28),
  };
  const pt = createScreenPoint();
  const paths: string[] = [];

  for (const poly of CONTINENT_POLYGONS) {
    let d = "";
    let hasVisible = false;
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      projectLatLonGlobe(view, lat, lon, pt);
      if (pt.z > -0.15) hasVisible = true;
      d += `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }
    if (hasVisible && d) paths.push(`${d}Z`);
  }
  return paths;
}

function JourneyGlobeSvg({
  isNight,
  reduced,
}: {
  isNight: boolean;
  reduced: boolean;
}) {
  const continentPaths = useMemo(() => buildHorizonContinents(210, 260, 154), []);

  return (
    <div className="relative mx-auto mt-6 w-full max-w-110 select-none lg:mx-0">
      <svg
        viewBox="0 0 420 290"
        className="h-auto w-full overflow-hidden"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="journeyGlobeGrad" cx="68%" cy="42%" r="62%">
            <stop offset="0%" stopColor={isNight ? "#854D0E" : "#FEF9C3"} />
            <stop offset="38%" stopColor={isNight ? "#45280E" : "#E6B46A"} />
            <stop offset="100%" stopColor={isNight ? "#1A1008" : "#B57934"} />
          </radialGradient>

          <radialGradient id="sunriseFlareGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="22%" stopColor="#FEF08A" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="horizonFadeMaskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="1" />
            <stop offset="94%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>

          <mask id="horizonDomeMask">
            <rect x="0" y="0" width="420" height="290" fill="url(#horizonFadeMaskGrad)" />
          </mask>

          <clipPath id="journeyGlobeClip">
            <circle cx="210" cy="260" r="154" />
          </clipPath>
        </defs>

        {/* Horizon Earth Dome + Sunrise masked smoothly at the bottom so no lower half pokes out */}
        <g mask="url(#horizonDomeMask)">
          {/* Soft atmospheric glow around the dome */}
          <circle
            cx="210"
            cy="260"
            r="172"
            fill={isNight ? "rgba(250,204,21,0.06)" : "rgba(254,243,199,0.55)"}
          />

          {/* Horizon Globe Dome */}
          <circle cx="210" cy="260" r="154" fill="url(#journeyGlobeGrad)" />

          {/* Real Natural Earth continents projected on horizon globe */}
          <g
            clipPath="url(#journeyGlobeClip)"
            fill={isNight ? "rgba(250,204,21,0.22)" : "rgba(255,251,235,0.48)"}
          >
            {continentPaths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>

          {/* Subtle golden globe rim */}
          <circle
            cx="210"
            cy="260"
            r="154"
            fill="none"
            stroke={isNight ? "rgba(250,204,21,0.35)" : "rgba(255,251,235,0.85)"}
            strokeWidth="1.5"
          />

          {/* Sunbeam rays fanning from the sunrise point */}
          <motion.g
            opacity={isNight ? 0.5 : 0.78}
            animate={
              reduced
                ? undefined
                : { opacity: isNight ? [0.38, 0.62, 0.38] : [0.62, 0.92, 0.62] }
            }
            transition={reduced ? undefined : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            {[-145, -122, -98, -74, -52, -32, -12, 10].map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const sx = 288;
              const sy = 196;
              const len = idx % 2 === 0 ? 155 : 115;
              return (
                <line
                  key={idx}
                  x1={sx}
                  y1={sy}
                  x2={sx + Math.cos(rad) * len}
                  y2={sy + Math.sin(rad) * len}
                  stroke="#FEF08A"
                  strokeOpacity={idx % 2 === 0 ? "0.42" : "0.26"}
                  strokeWidth={idx === 4 ? "3.2" : "1.8"}
                  strokeLinecap="round"
                />
              );
            })}
          </motion.g>

          {/* Radiant Sunrise Flare on the right horizon */}
          <motion.circle
            cx="288"
            cy="196"
            r="105"
            fill="url(#sunriseFlareGrad)"
            animate={reduced ? undefined : { scale: [0.95, 1.07, 0.95] }}
            transition={reduced ? undefined : { duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </g>

        {/* Curved Dashed Flight Path above the globe */}
        <path
          d="M 108 144 Q 210 68 326 128"
          fill="none"
          stroke="#D97706"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
        {!reduced && (
          <motion.path
            d="M 108 144 Q 210 68 326 128"
            fill="none"
            stroke="#FACC15"
            strokeWidth="2.4"
            strokeDasharray="24 220"
            strokeLinecap="round"
            animate={{ strokeDashoffset: [244, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* Left & Right Glowing Map Pins */}
        {[
          { x: 108, y: 144, delay: 0 },
          { x: 326, y: 128, delay: 0.6 },
        ].map((pin, idx) => (
          <motion.g
            key={idx}
            animate={reduced ? undefined : { y: [0, -4, 0] }}
            transition={
              reduced
                ? undefined
                : { duration: 2.8, delay: pin.delay, repeat: Infinity, ease: "easeInOut" }
            }
          >
            {!reduced && (
              <motion.circle
                cx={pin.x}
                cy={pin.y - 17}
                r="11"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.5"
                animate={{ scale: [0.8, 1.75], opacity: [0.75, 0] }}
                transition={{ duration: 2.2, delay: pin.delay, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <path
              d={`M ${pin.x} ${pin.y} C ${pin.x - 11} ${pin.y - 13}, ${pin.x - 11} ${pin.y - 29}, ${pin.x} ${pin.y - 29} C ${pin.x + 11} ${pin.y - 29}, ${pin.x + 11} ${pin.y - 13}, ${pin.x} ${pin.y} Z`}
              fill="#EA580C"
              stroke="#FFFBEB"
              strokeWidth="1.6"
            />
            <circle cx={pin.x} cy={pin.y - 19} r="3.8" fill="#FFFBEB" />
          </motion.g>
        ))}

        {/* Clean Airplane silhouette gliding along the arc */}
        <motion.g
          animate={
            reduced
              ? undefined
              : {
                  x: [-6, 10, -6],
                  y: [2, -3, 2],
                }
          }
          transition={reduced ? undefined : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="translate(216, 92) rotate(-10) scale(1.15)">
            <path
              d="M -14 1 L -4 -1 L -1 -12 L 2 -12 L 3 -1 L 12 -2 L 15 -6 L 17 -6 L 15 0 L 17 6 L 15 6 L 12 2 L 3 1 L 2 12 L -1 12 L -4 1 L -14 3 Z"
              fill={isNight ? "#FDE047" : "#7C2D12"}
            />
          </g>
        </motion.g>

        {/* Foreground Traveller Silhouette anchored at bottom */}
        <g transform="translate(226, 168)">
          {/* Jacket / Shoulders */}
          <path
            d="M -40 122 C -40 82, -28 62, 0 62 C 28 62, 40 82, 40 122 Z"
            fill={isNight ? "#C26D1F" : "#D9822B"}
          />
          {/* Backpack body */}
          <rect
            x="-26"
            y="62"
            width="50"
            height="60"
            rx="14"
            fill={isNight ? "#9A4D12" : "#B8621B"}
          />
          {/* Backpack top flap & pocket */}
          <path
            d="M -26 76 Q -1 84 24 76 L 24 68 Q -1 60 -26 68 Z"
            fill={isNight ? "#7C3B0C" : "#9E4F12"}
          />
          <rect
            x="-17"
            y="88"
            width="32"
            height="24"
            rx="6"
            fill={isNight ? "#7C3B0C" : "#9E4F12"}
            opacity="0.75"
          />
          {/* Hair / Head */}
          <path
            d="M -15 34 C -18 50, -14 64, 0 64 C 14 64, 18 50, 15 34 Z"
            fill={isNight ? "#3B1806" : "#2D160A"}
          />
          {/* Traveller Hat */}
          <ellipse cx="0" cy="30" rx="28" ry="6.5" fill={isNight ? "#D97706" : "#C67D38"} />
          <path
            d="M -16 29 C -15 11, -10 5, 0 5 C 10 5, 15 11, 16 29 Z"
            fill={isNight ? "#F59E0B" : "#D9944A"}
          />
          <path
            d="M -16 25 Q 0 28.5 16 25"
            fill="none"
            stroke="#6C300E"
            strokeWidth="3"
          />
        </g>
      </svg>
    </div>
  );
}

export default function HowItWorksSection() {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Subtle warm radial background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 100%)"
            : "linear-gradient(180deg, #FFFDF9 0%, #FEF8EC 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[50fr_50fr] lg:gap-12">
          {/* LEFT COLUMN: 3 Vertical Timeline Steps with Curved Dashed Connectors */}
          <div className="relative min-w-0">
            <ol className="relative space-y-7">
              {STEPS.map((s, i) => {
                const Icon = s.Icon;
                const isLast = i === STEPS.length - 1;
                return (
                  <motion.li
                    key={s.step}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, delay: i * 0.12, ease: "easeOut" }}
                    className="group relative flex items-center gap-4 sm:gap-5"
                  >
                    {/* Curved dashed connector to next step */}
                    {!isLast && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 44 64"
                        className="pointer-events-none absolute top-16 -left-3 z-0 h-16 w-11 sm:top-18"
                        fill="none"
                      >
                        <path
                          d="M 28 2 C 6 18, 6 46, 28 62"
                          stroke="#D97706"
                          strokeOpacity="0.55"
                          strokeWidth="1.8"
                          strokeDasharray="4 4"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}

                    {/* Circular Icon Medallion with numbered orange badge */}
                    <div className="relative z-10 flex h-18 w-18 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-white/95 shadow-[0_10px_24px_-8px_rgba(217,119,6,0.3)] transition-transform duration-200 group-hover:scale-105 dark:bg-(--tone-card) sm:h-20 sm:w-20">
                      <Icon
                        className="h-7 w-7 text-brown dark:text-gold"
                        aria-hidden="true"
                      />
                      <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-[#F97316] to-[#EA580C] font-heading text-xs font-bold text-white shadow-sm">
                        {s.step}
                      </span>
                    </div>

                    {/* Soft Pill Card Content */}
                    <div className="min-w-0 flex-1 rounded-3xl border border-gold/20 bg-[#FEF6E8]/85 px-5 py-4 shadow-2xs transition-colors group-hover:border-gold/50 dark:bg-(--tone-card)/85 sm:px-6 sm:py-5">
                      <h3 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
                        {s.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-(--tone-body) sm:text-sm">
                        {s.description}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>

          {/* RIGHT COLUMN: Eyebrow, Heading, Subtitle & Sunrise Globe + Traveller SVG */}
          <div className="min-w-0">
            <BlurFade delay={0}>
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-gold">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>Relocation Insights</span>
                <span className="h-px w-14 bg-amber-500/45" aria-hidden="true" />
              </div>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h2 className="mt-3 font-heading text-3xl leading-[1.12] font-bold text-(--tone-text) sm:text-4xl lg:text-[2.65rem]">
                Your Relocation{" "}
                <span className="block sm:inline">
                  Journey,{" "}
                  <span className="bg-linear-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] bg-clip-text text-transparent dark:from-[#FDE047] dark:via-[#FACC15] dark:to-[#F59E0B]">
                    Simplified
                  </span>
                </span>
              </h2>
            </BlurFade>

            <BlurFade delay={0.12}>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-(--tone-body) sm:text-base">
                A Vedic, data-backed process to find the right place for your next move.
              </p>
            </BlurFade>

            <BlurFade delay={0.18}>
              <JourneyGlobeSvg isNight={isNight} reduced={reduced} />
            </BlurFade>
          </div>
        </div>
      </div>
    </Section>
  );
}
