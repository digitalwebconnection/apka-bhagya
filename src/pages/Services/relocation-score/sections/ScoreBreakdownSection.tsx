import { motion, useReducedMotion } from "framer-motion";
import { Compass, MapPin, Sparkles } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { PillarIcon3D } from "../components/ThreeDModel/PillarIcons3D";
import type { BestRelocationPlace, PillarKind, RelocationPillar } from "../types/result";

const ZODIAC_GLYPHS = [
  "♈\uFE0E",
  "♉\uFE0E",
  "♊\uFE0E",
  "♋\uFE0E",
  "♌\uFE0E",
  "♍\uFE0E",
  "♎\uFE0E",
  "♏\uFE0E",
  "♐\uFE0E",
  "♑\uFE0E",
  "♒\uFE0E",
  "♓\uFE0E",
];

const HOUSE_TAGS: Record<PillarKind, string> = {
  career: "10th & 11th House",
  home: "4th House · Moon",
  relationship: "7th House · Venus",
  health: "Lagna & 6th House",
};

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

export default function ScoreBreakdownSection({
  pillars,
  bestPlace,
}: {
  pillars: RelocationPillar[];
  bestPlace?: BestRelocationPlace;
}) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-14"
    >
      {/* Warm champagne (day) / deep obsidian (night) gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 55%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF8 0%, #FDF4DE 55%, #FAE7BE 100%)",
        }}
      />

      {/* Rotating faint Zodiac wheel behind header */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute top-0 left-1/2 h-105 w-105 -translate-x-1/2 -translate-y-1/4 opacity-30 sm:h-125 sm:w-125"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="200" cy="200" r="185" fill="none" stroke="rgba(217,119,6,0.28)" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="152" fill="none" stroke="rgba(217,119,6,0.22)" strokeWidth="1" />
        {ZODIAC_GLYPHS.map((g, i) => {
          const deg = i * 30;
          const rad = (deg * Math.PI) / 180;
          const tRad = ((deg + 15) * Math.PI) / 180;
          return (
            <g key={g}>
              <line
                x1={200 + Math.cos(rad) * 152}
                y1={200 + Math.sin(rad) * 152}
                x2={200 + Math.cos(rad) * 185}
                y2={200 + Math.sin(rad) * 185}
                stroke="rgba(217,119,6,0.2)"
                strokeWidth="1"
              />
              <text
                x={200 + Math.cos(tRad) * 168}
                y={200 + Math.sin(tRad) * 168}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="14"
                fontFamily="Georgia, serif"
                fill={isNight ? "rgba(253,224,71,0.45)" : "rgba(180,83,9,0.42)"}
              >
                {g}
              </text>
            </g>
          );
        })}
      </motion.svg>

      {/* Bottom golden silk wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full sm:h-40"
      >
        <path
          d="M0,115 C360,190 760,90 1120,165 C1280,198 1380,150 1440,120 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(245,158,11,0.18)"}
        />
      </svg>

      <FourPointStar
        size={15}
        className="pointer-events-none absolute top-[15%] right-[12%] text-amber-500/75 dark:text-gold/75"
      />
      <FourPointStar
        size={11}
        className="pointer-events-none absolute top-[20%] left-[13%] text-amber-500/65 dark:text-gold/65"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        {/* HEADER */}
        <BlurFade>
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
              <Compass className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
              <span>Four Life Pillars</span>
            </div>
            <h2 className="mt-2 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl lg:text-[2.65rem]">
              Score{" "}
              <span className="bg-linear-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] bg-clip-text text-transparent dark:from-[#FDE047] dark:via-[#FACC15] dark:to-[#F59E0B]">
                Breakdown
              </span>
            </h2>
            <p className="mt-1.5 text-sm italic text-(--tone-body) sm:text-base">
              How your move supports career, home, relationship, and health.
            </p>
            <div className="mt-3.5 flex items-center justify-center gap-2.5">
              <span className="h-px w-20 bg-linear-to-r from-transparent to-amber-600/55 sm:w-28" />
              <FourPointStar size={14} className="text-amber-600 dark:text-gold" />
              <span className="h-px w-20 bg-linear-to-l from-transparent to-amber-600/55 sm:w-28" />
            </div>
          </div>
        </BlurFade>

        {/* 4 PILLAR CARDS WITH FLOATING 3D MEDALLIONS */}
        <div className="relative mt-16">
          {/* Connecting golden arcs behind medallions on desktop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-7 left-[12%] hidden h-12 w-[76%] lg:block"
          >
            <path
              d="M0,42 Q165,6 330,42 Q500,6 670,42 Q835,6 1000,42"
              fill="none"
              stroke={isNight ? "rgba(250,204,21,0.28)" : "rgba(217,119,6,0.32)"}
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
          </svg>

          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, i) => {
              const status =
                pillar.score >= 82
                  ? "Strong"
                  : pillar.score >= 70
                    ? "Favourable"
                    : "Moderate";
              return (
                <motion.article
                  key={pillar.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduced ? undefined : { y: -6 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.09, ease: "easeOut" }}
                  className="relocation-pillar-card group relative flex min-h-67.5 flex-col justify-between overflow-hidden rounded-xl border border-gold/40 bg-white/88 px-5 pt-12 pb-6 text-center shadow-[0_18px_42px_-18px_rgba(124,77,43,0.24)] backdrop-blur-md transition-all duration-300 hover:border-gold/80 hover:shadow-[0_24px_48px_-14px_rgba(245,158,11,0.35)] dark:bg-(--tone-card)/92"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <BorderBeam
                      size={110}
                      duration={7}
                      colorFrom="#FACC15"
                      colorTo="#EA580C"
                      borderWidth={1.5}
                    />
                  </div>

                  {/* Floating 3D Icon Medallion */}
                  <div className="relative z-20 mx-auto -mt-8 mb-3">
                    <motion.div
                      animate={reduced ? undefined : { y: [0, -4, 0] }}
                      transition={{
                        duration: 3.2,
                        delay: i * 0.45,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="flex h-18 w-18 items-center justify-center rounded-full border-2 border-gold/60 bg-white shadow-[0_10px_26px_-6px_rgba(245,158,11,0.5)] dark:bg-[#1C150E]"
                    >
                      <PillarIcon3D kind={pillar.id} />
                    </motion.div>
                  </div>

                  {/* Normal State: House Tag + Related Title + Reason (NO % or bar) */}
                  <div className="flex flex-1 flex-col items-center justify-center transition-opacity duration-200 group-hover:opacity-0">
                    <span className="mx-auto inline-flex w-fit rounded-full border border-gold/30 bg-[#FEF3C7]/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-brown uppercase dark:bg-gold/12 dark:text-gold">
                      {HOUSE_TAGS[pillar.id]}
                    </span>

                    <h3 className="mt-3 font-heading text-xl font-bold text-(--tone-text)">
                      {pillar.title}
                    </h3>

                    <p className="mt-2.5 text-xs leading-relaxed text-(--tone-body) sm:text-sm">
                      {pillar.reason}
                    </p>
                  </div>

                  {/* Hover State (over the corner-sweep): Big % + Status + Progress Bar */}
                  <div className="pointer-events-none absolute inset-x-5 top-24 bottom-6 z-20 flex flex-col items-center justify-center opacity-0 transition-opacity duration-300 delay-100 group-hover:opacity-100">
                    <div className="font-heading text-4xl font-bold text-ink-light dark:text-gold">
                      <NumberTicker value={pillar.score} />
                      <span className="text-2xl">%</span>
                    </div>
                    <span className="mt-1.5 rounded-full bg-ink-light/10 px-3 py-0.5 text-[11px] font-bold text-ink-light dark:bg-gold/20 dark:text-gold">
                      {status}
                    </span>
                    <div
                      aria-hidden="true"
                      className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-ink-light/15 dark:bg-white/15"
                    >
                      <div
                        className="h-full rounded-full bg-linear-to-r from-[#D97706] to-[#EA580C] dark:from-[#FDE047] dark:to-[#F59E0B]"
                        style={{ width: `${pillar.score}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs font-medium text-ink-light/85 dark:text-(--tone-text)">
                      {pillar.title}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* BEST PLACE FOR RELOCATION SPOTLIGHT */}
        {bestPlace && (
          <BlurFade delay={0.18}>
            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-gold/55 bg-white/90 px-6 py-5 shadow-[0_18px_42px_-18px_rgba(217,119,6,0.28)] backdrop-blur-md sm:flex-row sm:px-8 dark:bg-(--tone-card)/92">
              <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:text-left">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#FACC15] to-[#D97706] text-ink-light shadow-md">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-brown uppercase dark:text-gold">
                      Best Place for Relocation
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      <Compass className="h-3 w-3" aria-hidden="true" />
                      {bestPlace.direction}
                    </span>
                  </div>
                  <h3 className="mt-1 font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
                    {bestPlace.city}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-(--tone-body) sm:text-sm">
                    {bestPlace.reason}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-gold/45 bg-[#FEF3C7]/70 px-4 py-2.5 dark:bg-gold/15">
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-gold" aria-hidden="true" />
                <div className="text-left">
                  <p className="text-[10px] font-bold tracking-wider text-brown uppercase dark:text-gold/80">
                    Top Alignment
                  </p>
                  <p className="font-heading text-lg font-bold text-(--tone-text)">
                    <NumberTicker value={bestPlace.score} />% Match
                  </p>
                </div>
              </div>
            </div>
          </BlurFade>
        )}
      </div>
    </Section>
  );
}
