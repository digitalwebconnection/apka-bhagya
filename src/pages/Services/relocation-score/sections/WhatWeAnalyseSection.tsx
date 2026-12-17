import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Compass,
  HeartHandshake,
  Home,
  ShieldCheck,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { ANALYSE_CARDS } from "../data/content";

const ICONS = {
  career: Briefcase,
  home: Home,
  relationship: HeartHandshake,
  health: ShieldCheck,
} as const;

const PILLAR_FOCUS: Record<string, string> = {
  career: "Growth & Income",
  home: "Comfort & Roots",
  relationship: "Social & Harmony",
  health: "Vitality & Rhythm",
};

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

export default function WhatWeAnalyseSection() {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Warm cream-to-champagne (day) / Obsidian (night) backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0E0B08 0%, #14100C 55%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF9 0%, #FDF6E6 55%, #FAEBD0 100%)",
        }}
      />

      {/* Faint rotating celestial ring behind header */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute top-0 left-1/2 h-95 w-95 -translate-x-1/2 -translate-y-1/3 opacity-25 sm:h-115 sm:w-115"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 100, repeat: Infinity, ease: "linear" }}
      >
        <circle
          cx="200"
          cy="200"
          r="182"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.22)" : "rgba(217,119,6,0.24)"}
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <circle
          cx="200"
          cy="200"
          r="142"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.16)" : "rgba(217,119,6,0.18)"}
          strokeWidth="1"
        />
      </motion.svg>

      {/* Subtle 4-point star sparkles */}
      {[
        { pos: "top-14 left-[12%]", size: 14, delay: 0 },
        { pos: "top-20 right-[14%]", size: 18, delay: 0.6 },
        { pos: "bottom-12 left-[18%]", size: 12, delay: 1.1 },
      ].map((s, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute text-amber-500/75 dark:text-gold/75 ${s.pos}`}
          animate={
            reduced
              ? undefined
              : { opacity: [0.35, 0.95, 0.35], scale: [0.85, 1.15, 0.85] }
          }
          transition={
            reduced
              ? undefined
              : { duration: 3.4, delay: s.delay, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <FourPointStar size={s.size} />
        </motion.span>
      ))}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade>
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
              <span className="h-px w-8 bg-amber-500/45" aria-hidden="true" />
              <Compass className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
              <span>Four Vedic Pillars</span>
              <span className="h-px w-8 bg-amber-500/45" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl lg:text-[2.65rem]">
              What We{" "}
              <span className="bg-linear-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] bg-clip-text text-transparent dark:from-[#FDE047] dark:via-[#FACC15] dark:to-[#F59E0B]">
                Analyse
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-(--tone-body) sm:text-base">
              Four core life areas that reveal whether a move supports your growth.
            </p>
          </BlurFade>
        </div>

        {/* 4 Elevated Cards with Connecting Arc */}
        <div className="relative mt-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-12 left-[10%] hidden h-10 w-[80%] lg:block"
          >
            <path
              d="M0,30 Q165,4 330,30 Q500,56 670,30 Q835,4 1000,30"
              fill="none"
              stroke={isNight ? "rgba(250,204,21,0.22)" : "rgba(217,119,6,0.25)"}
              strokeWidth="1.5"
              strokeDasharray="5 6"
            />
          </svg>

          <ul className="relative z-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ANALYSE_CARDS.map((c, i) => {
              const Icon = ICONS[c.icon];
              const focusLabel = PILLAR_FOCUS[c.id] ?? "Vedic Alignment";
              return (
                <motion.li
                  key={c.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduced ? undefined : { y: -6 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.09, ease: "easeOut" }}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-gold/35 bg-white/90 p-6 shadow-[0_16px_38px_-16px_rgba(124,77,43,0.2)] backdrop-blur-md transition-all duration-300 hover:border-gold/75 hover:shadow-[0_24px_48px_-14px_rgba(245,158,11,0.34)] dark:bg-(--tone-card)/92"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <BorderBeam
                      size={110}
                      duration={7}
                      colorFrom="#FACC15"
                      colorTo="#EA580C"
                      borderWidth={1.5}
                    />
                  </div>

                  {/* Top animated gradient accent bar */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-[#FACC15] via-[#F59E0B] to-[#EA580C] transition-transform duration-300 group-hover:scale-x-100"
                  />

                  {/* Watermark step number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-5 font-heading text-4xl font-bold text-amber-500/18 transition-colors duration-300 group-hover:text-amber-500/35 dark:text-gold/18 dark:group-hover:text-gold/35"
                  >
                    0{i + 1}
                  </span>

                  {/* Floating glowing medallion */}
                  <div className="relative w-fit">
                    {!reduced && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-2xl border border-gold/50"
                        animate={{ scale: [1, 1.24], opacity: [0.5, 0] }}
                        transition={{
                          duration: 2.6,
                          delay: i * 0.5,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      />
                    )}
                    <motion.span
                      animate={reduced ? undefined : { y: [0, -4, 0] }}
                      transition={{
                        duration: 3.2,
                        delay: i * 0.45,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="relative flex h-13 w-13 items-center justify-center rounded-2xl bg-linear-to-br from-[#FACC15] via-[#F59E0B] to-[#EA580C] text-ink-light shadow-[0_10px_22px_-6px_rgba(245,158,11,0.58)]"
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </motion.span>
                  </div>

                  <span className="mt-5 inline-flex w-fit rounded-full border border-gold/35 bg-[#FEF3C7]/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-brown uppercase dark:bg-gold/12 dark:text-gold">
                    {c.tag}
                  </span>

                  <h3 className="mt-3 font-heading text-lg font-bold text-(--tone-text)">
                    {c.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-(--tone-body)">
                    {c.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-(--tone-border)/60 pt-3 text-xs font-semibold text-amber-700 dark:text-gold">
                    <span>{focusLabel}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
