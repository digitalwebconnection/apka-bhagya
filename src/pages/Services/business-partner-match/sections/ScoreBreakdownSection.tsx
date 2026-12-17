import { motion, useReducedMotion } from "framer-motion";
import { Handshake, MessagesSquare, Scale, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import type { ScorePillar } from "../types/result";

const PILLAR_ICONS: Record<string, LucideIcon> = {
  trust: Handshake,
  growth: TrendingUp,
  strategy: MessagesSquare,
  execution: Scale,
};

const ALL_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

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
}: {
  pillars: ScorePillar[];
  partner1Name?: string;
  partner2Name?: string;
}) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Warm champagne-cream (day) / deep obsidian (night) background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 55%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF8 0%, #FDF4DE 55%, #FAE7BE 100%)",
        }}
      />

      {/* Faint rotating Zodiac wheel behind header */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/4 opacity-30 sm:h-[500px] sm:w-[500px]"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="200" cy="200" r="185" fill="none" stroke="rgba(217,119,6,0.28)" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="152" fill="none" stroke="rgba(217,119,6,0.22)" strokeWidth="1" />
        {ALL_GLYPHS.map((g, i) => {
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
                fill={isNight ? "rgba(253,224,71,0.45)" : "rgba(180,83,9,0.4)"}
              >
                {g}
              </text>
            </g>
          );
        })}
      </motion.svg>

      {/* Top-left & bottom golden silk waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 170"
        className="pointer-events-none absolute left-0 top-0 h-24 w-48 sm:h-32 sm:w-64"
      >
        <path
          d="M0,0 L250,0 C175,60 90,108 0,138 Z"
          fill={isNight ? "rgba(250,204,21,0.06)" : "rgba(245,158,11,0.22)"}
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full sm:h-44"
      >
        <path
          d="M0,115 C360,195 760,95 1120,170 C1280,205 1380,155 1440,125 L1440,240 L0,240 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(245,158,11,0.22)"}
        />
        <path
          d="M0,185 C420,135 840,235 1220,175 C1340,155 1400,180 1440,170 L1440,240 L0,240 Z"
          fill={isNight ? "rgba(217,119,6,0.06)" : "rgba(217,119,6,0.22)"}
        />
      </svg>

      {/* Corner sparkles */}
      <FourPointStar
        size={15}
        className="pointer-events-none absolute right-[11%] top-[16%] text-amber-500/75 dark:text-gold/75"
      />
      <FourPointStar
        size={10}
        className="pointer-events-none absolute left-[13%] top-[20%] text-amber-500/65 dark:text-gold/65"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* HEADER */}
        <BlurFade>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl lg:text-[2.65rem]">
              Score Breakdown
            </h2>
            <p className="mt-1.5 text-sm italic text-(--tone-body) sm:text-base">
              How well your partnership scores across key areas.
            </p>
            <div className="mt-3.5 flex items-center justify-center gap-2.5">
              <span className="h-px w-20 bg-linear-to-r from-transparent to-amber-600/55 sm:w-28" />
              <FourPointStar size={14} className="text-amber-600 dark:text-gold" />
              <span className="h-px w-20 bg-linear-to-l from-transparent to-amber-600/55 sm:w-28" />
            </div>
          </div>
        </BlurFade>

        {/* 4 PILLAR CARDS WITH FLOATING MEDALLIONS & GLOWING PROGRESS BARS */}
        <div className="relative mt-14">
          {/* Subtle golden connecting arcs behind the medallions on desktop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-7 left-[12%] hidden h-12 w-[76%] lg:block"
          >
            <path
              d="M0,42 Q165,6 330,42 Q500,6 670,42 Q835,6 1000,42"
              fill="none"
              stroke="rgba(217,119,6,0.32)"
              strokeWidth="1.4"
            />
          </svg>

          <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p, i) => {
              const Icon = PILLAR_ICONS[p.id] ?? Handshake;
              const pct = Math.max(0, Math.min(100, Math.round(p.score)));

              return (
                <motion.li
                  key={p.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: reduced ? 0 : i * 0.08 }}
                  className="relative flex flex-col rounded-3xl border border-gold/45 bg-white/82 px-5 pb-6 pt-13 text-center shadow-[0_14px_34px_-12px_rgba(180,83,9,0.16)] backdrop-blur-sm dark:bg-(--tone-card)/85"
                >
                  {/* Floating Circular Medallion */}
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2">
                    <div className="flex h-18 w-18 items-center justify-center rounded-full border border-gold/60 bg-white/90 p-1.5 shadow-[0_8px_22px_rgba(245,158,11,0.32)] dark:bg-(--tone-card)">
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-radial from-[#FDE68A] via-[#F59E0B] to-[#B45309] text-white shadow-inner">
                        <Icon className="h-7 w-7 drop-shadow-xs" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="flex items-baseline justify-center font-heading font-bold text-(--tone-text)">
                    <NumberTicker value={pct} className="text-4xl" />
                    <span className="ml-0.5 text-xl">%</span>
                  </div>

                  {/* Title & Note */}
                  <h3 className="mt-2 font-heading text-base font-bold text-(--tone-text)">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-(--tone-body)">
                    {p.note}
                  </p>

                  {/* Progress bar with glowing tip */}
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label={p.title}
                    className="relative mt-5 h-2.5 w-full rounded-full bg-amber-500/15 dark:bg-gold/15"
                  >
                    <motion.div
                      className="relative h-full rounded-full bg-linear-to-r from-[#B45309] via-[#F59E0B] to-[#FACC15]"
                      initial={{ width: reduced ? `${pct}%` : "0%" }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: reduced ? 0 : 1, delay: 0.2 + i * 0.08, ease: "easeOut" }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-white ring-2 ring-[#FACC15] shadow-[0_0_10px_#FACC15]"
                      />
                    </motion.div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* BOTTOM SUMMARY PILL */}
        <BlurFade delay={0.2}>
          <div className="mt-10 flex items-center justify-center gap-3">
            <div className="hidden flex-1 items-center sm:flex">
              <span className="h-px flex-1 bg-linear-to-r from-transparent to-amber-600/55" />
              <FourPointStar size={8} className="ml-1.5 text-amber-600/75 dark:text-gold/75" />
            </div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-gold/50 bg-linear-to-r from-[#FDF6E2]/95 via-[#FCE8B8]/85 to-[#FDF6E2]/95 px-7 py-3 text-center text-xs font-medium text-(--tone-text) shadow-xs sm:text-sm dark:from-(--tone-card)/90 dark:via-amber-950/40 dark:to-(--tone-card)/90">
              <FourPointStar size={14} className="shrink-0 text-amber-600 dark:text-gold" />
              <span>A well-balanced partnership with strong growth potential.</span>
            </div>
            <div className="hidden flex-1 items-center sm:flex">
              <FourPointStar size={8} className="mr-1.5 text-amber-600/75 dark:text-gold/75" />
              <span className="h-px flex-1 bg-linear-to-l from-transparent to-amber-600/55" />
            </div>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
