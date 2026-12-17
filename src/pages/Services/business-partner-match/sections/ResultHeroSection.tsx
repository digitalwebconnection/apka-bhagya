import { motion, useReducedMotion } from "framer-motion";
import {
  Briefcase,
  Gem,
  Handshake,
  Lightbulb,
  Pencil,
  Star,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import type { BusinessMatchResult } from "../types/result";

function CircularCompatibilityRing({ value }: { value: number }) {
  const reduced = Boolean(useReducedMotion());
  const r = 74;
  const circumference = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, value / 100));

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label="Overall compatibility"
      className="relative mx-auto flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48"
    >
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="resultRingGrad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle
          cx="90"
          cy="90"
          r={r}
          stroke="currentColor"
          className="text-gold/15"
          strokeWidth="14"
        />
        <motion.circle
          cx="90"
          cy="90"
          r={r}
          stroke="url(#resultRingGrad)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduced ? circumference * (1 - progress) : circumference }}
          animate={{ strokeDashoffset: circumference * (1 - progress) }}
          transition={{ duration: reduced ? 0 : 1.25, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline font-heading font-bold text-(--tone-text)">
          <NumberTicker value={value} decimalPlaces={1} className="text-4xl sm:text-[2.6rem]" />
          <span className="text-xl">%</span>
        </div>
        <span className="mt-0.5 text-xs font-medium text-(--tone-body)">Compatibility</span>
      </div>
    </div>
  );
}

const INSIGHT_HIGHLIGHTS = [
  { Icon: TrendingUp, title: "Shared Vision", subtitle: "Grow Together" },
  { Icon: Briefcase, title: "Business Growth", subtitle: "Achieve More" },
  { Icon: Gem, title: "Long-Term Success", subtitle: "Build Stronger" },
] as const;

export default function ResultHeroSection({ result }: { result: BusinessMatchResult }) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section
      surface="base"
      className="relative overflow-hidden rounded-b-[2rem] py-10 sm:rounded-b-[2.75rem] sm:py-14 lg:py-16"
    >
      {/* Warm champagne (day) / dark obsidian-espresso (night) background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(135deg, #0B0907 0%, #14100C 52%, #1E160D 100%)"
            : "linear-gradient(135deg, #FFFDF8 0%, #FEF6E2 52%, #FDEBC0 100%)",
        }}
      />

      {/* Flowing golden silk waves at the bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full sm:h-36"
      >
        <path
          d="M0,140 C320,200 620,90 960,150 C1180,190 1340,120 1440,95 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(250,204,21,0.18)"}
        />
        <path
          d="M0,170 C360,125 720,205 1080,155 C1260,130 1360,160 1440,145 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(217,119,6,0.06)" : "rgba(255,255,255,0.55)"}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[54fr_46fr] lg:gap-8">
          {/* LEFT: Badges, Partner Names, Main Score & Insights Card, Quote Pill */}
          <div className="min-w-0">
            <BlurFade>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-linear-to-r from-[#FDE68A] via-[#FACC15] to-[#F59E0B] px-4 py-1.5 text-xs font-bold text-[#1C1510] shadow-xs">
                  <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                  Business Partner Report
                </span>
                <Link
                  to="/services/business-partner-match"
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-(--tone-text) shadow-xs backdrop-blur-xs transition-colors hover:border-gold hover:bg-gold/10 dark:bg-(--tone-card)/80"
                >
                  <Pencil className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                  Edit details
                </Link>
              </div>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h1 className="mt-4 font-heading text-3xl leading-tight font-bold text-(--tone-text) sm:text-4xl lg:text-[2.85rem]">
                {result.partner1.name}{" "}
                <span className="bg-linear-to-r from-[#F59E0B] to-[#B45309] bg-clip-text text-transparent dark:from-[#FDE047] dark:to-[#D97706]">
                  &amp;
                </span>{" "}
                {result.partner2.name}
              </h1>
              <div className="mt-2 flex items-center gap-3">
                <span className="h-px flex-1 bg-linear-to-r from-transparent to-amber-500/60" />
                <p className="text-[10px] font-semibold tracking-[0.22em] text-(--tone-body) uppercase sm:text-[11px]">
                  A Strong Business Partnership Potential
                </p>
                <span className="h-px flex-1 bg-linear-to-l from-transparent to-amber-500/60" />
              </div>
            </BlurFade>

            {/* Main Glassmorphic Score + Partnership Insights Card */}
            <BlurFade delay={0.12}>
              <div className="relative mt-6 overflow-hidden rounded-3xl border border-gold/45 bg-white/80 p-5 shadow-[0_22px_50px_-18px_rgba(124,77,43,0.24)] backdrop-blur-md dark:bg-(--tone-card)/88 sm:p-6">
                <BorderBeam size={150} duration={7} colorFrom="#FACC15" colorTo="#D97706" borderWidth={1.5} />

                <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto_1fr]">
                  {/* Left: Circular Compatibility Ring + Verdict Pill */}
                  <div className="flex flex-col items-center">
                    <CircularCompatibilityRing value={result.overall} />
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-linear-to-r from-[#FDE68A] via-[#FACC15] to-[#F59E0B] px-4 py-1.5 text-xs font-bold text-[#1C1510] shadow-[0_6px_18px_-4px_rgba(250,204,21,0.55)]">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {result.verdict}
                    </span>
                  </div>

                  {/* Vertical Gold Divider */}
                  <div
                    aria-hidden="true"
                    className="hidden h-44 w-px bg-linear-to-b from-transparent via-amber-500/45 to-transparent sm:block"
                  />

                  {/* Right: Partnership Insights List */}
                  <div>
                    <h2 className="font-heading text-lg font-bold text-(--tone-text)">
                      Partnership Insights
                    </h2>
                    <ul className="mt-3.5 space-y-3">
                      {INSIGHT_HIGHLIGHTS.map(({ Icon, title, subtitle }) => (
                        <li key={title} className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/15 text-amber-700 dark:text-gold">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-(--tone-text)">{title}</div>
                            <div className="text-xs text-(--tone-body)">{subtitle}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </BlurFade>

            {/* Bottom Quote Pill */}
            <BlurFade delay={0.18}>
              <div className="mt-5 flex items-center justify-center gap-3">
                <span className="hidden h-px flex-1 bg-linear-to-r from-transparent to-amber-500/45 sm:block" />
                <div className="inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-white/80 px-4 py-2 text-xs italic text-(--tone-text) shadow-xs backdrop-blur-xs dark:bg-(--tone-card)/85">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/25 text-amber-700 dark:text-gold">
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Together, you have the potential to achieve greater success.</span>
                </div>
                <span className="hidden h-px flex-1 bg-linear-to-l from-transparent to-amber-500/45 sm:block" />
              </div>
            </BlurFade>
          </div>

          {/* RIGHT: Exact 1:1 Result Hero Visual with smooth float, rotating halo & sparkles */}
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.65, delay: 0.14, ease: "easeOut" }}
            className="relative flex min-w-0 items-center justify-center"
          >
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute h-[86%] w-[86%] rounded-full border border-dashed border-gold/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[6%] h-24 w-4/5 rounded-full bg-radial from-gold/55 via-amber-400/25 to-transparent blur-xl"
              animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.95, 1.07, 0.95] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />
            {[
              "top-[14%] left-[20%]",
              "top-[16%] right-[14%]",
              "bottom-[24%] left-[12%]",
              "bottom-[26%] right-[14%]",
            ].map((pos, idx) => (
              <motion.span
                key={pos}
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_rgba(250,204,21,0.9)] ${pos}`}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.35, 0.7], y: [0, -8, 0] }}
                transition={{ duration: 2.6 + idx * 0.5, delay: idx * 0.6, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
            <motion.img
              src="/images/business-partner/result-hero-visual.webp"
              alt="Five glossy golden growth bars on a glowing circular podium with a sweeping upward arrow and zodiac wheel"
              className="relative z-10 h-auto w-full max-w-[620px] object-contain select-none lg:scale-[1.06]"
              animate={{ y: [0, -9, 0], rotate: [-0.4, 0.4, -0.4] }}
              transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.09 }}
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
