import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Handshake,
  Users,
} from "lucide-react";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";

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
      .getElementById("partner-form")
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
            : "linear-gradient(135deg, #FFFDF8 0%, #FEF7E6 52%, #FDEFC7 100%)",
        }}
      />

      {/* Faint wavy silk/gold swirl shapes at the bottom corners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full sm:h-48"
      >
        <path
          d="M0,190 C280,250 520,120 840,185 C1120,240 1280,150 1440,110 L1440,260 L0,260 Z"
          fill={isNight ? "rgba(250,204,21,0.04)" : "rgba(255,255,255,0.45)"}
        />
        <path
          d="M0,225 C340,165 640,255 980,195 C1200,155 1340,195 1440,175 L1440,260 L0,260 Z"
          fill={isNight ? "rgba(217,119,6,0.05)" : "rgba(254,243,199,0.55)"}
        />
      </svg>

      {/* Subtle radial glow behind the right visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "radial-gradient(circle at 74% 50%, rgba(250,204,21,0.14) 0%, rgba(124,77,43,0.18) 36%, transparent 66%)"
            : "radial-gradient(circle at 74% 50%, rgba(250,204,21,0.22) 0%, rgba(254,243,199,0.4) 34%, transparent 64%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[48fr_52fr] lg:gap-6">
          {/* LEFT CONTENT */}
          <div className="min-w-0">
         

            <motion.h1
              {...item(0.13)}
              className="mt-1 font-heading text-4xl leading-[1.04] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.55rem]"
            >
              Business Partner
              <span className="mt-1 flex items-end gap-3">
                <span
                  className={
                    isNight
                      ? "bg-linear-to-r from-[#FDE047] via-[#FACC15] to-[#D97706] bg-clip-text text-transparent"
                      : "bg-linear-to-r from-[#D97706] via-[#9A5B25] to-brown bg-clip-text text-transparent"
                  }
                >
                  Match
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 28"
                  className="mb-1.5 h-5 w-28 shrink-0 sm:h-6 sm:w-36"
                  fill="none"
                >
                  <path
                    d="M4 22 C54 6, 118 4, 174 14"
                    stroke="url(#swooshGrad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="swooshGrad" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#D97706" />
                      <stop offset="65%" stopColor="#FACC15" />
                      <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </motion.h1>

            <motion.p
              {...item(0.19)}
              className="mt-5 max-w-130 text-base leading-relaxed text-(--tone-body) sm:text-[1.05rem]"
            >
              Find the right business partner with the power of Vedic astrology. Compare charts,
              check compatibility and build a successful partnership with confidence.
            </motion.p>

            <motion.div {...item(0.25)} className="mt-7">
              <button
                type="button"
                onClick={scrollToForm}
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-[#FACC15] to-[#F59E0B] px-8 py-3.5 text-sm font-bold text-ink-light shadow-[0_12px_30px_-6px_rgba(250,204,21,0.68)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(245,158,11,0.75)] sm:w-auto"
              >
                <span>Check Match</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </motion.div>

            {/* Three stat chips in a row */}
            <motion.div
              {...item(0.31)}
              className="mt-8 grid grid-cols-3 gap-2.5 sm:max-w-135 sm:gap-3.5"
            >
              <div className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs dark:bg-(--tone-card)/85 sm:px-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">4+</div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Business Pillars
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs dark:bg-(--tone-card)/85 sm:px-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">
                    <NumberTicker value={0} />+
                  </div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Partner Reports
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-gold/35 bg-white/85 px-3 py-3 shadow-xs backdrop-blur-xs dark:bg-(--tone-card)/85 sm:px-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-600 dark:text-gold">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-(--tone-text) sm:text-base">Free</div>
                  <div className="truncate text-[10px] font-medium text-(--tone-body) sm:text-xs">
                    Insight Report
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT VISUAL: Larger 1:1 WebP visual with float, tilt, rotating halo, sparkles & podium glow */}
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.65, delay: 0.14, ease: "easeOut" }}
            className="relative flex min-w-0 items-center justify-center"
          >
            {/* Slowly rotating subtle golden astro halo ring */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute h-[84%] w-[84%] rounded-full border border-dashed border-gold/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
            />

            {/* Soft pulsing podium glow */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[6%] h-24 w-4/5 rounded-full bg-radial from-gold/55 via-amber-400/25 to-transparent blur-xl"
              animate={{ opacity: [0.4, 0.92, 0.4], scale: [0.94, 1.08, 0.94] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Floating golden sparkles */}
            {[
              "top-[14%] left-[22%]",
              "top-[18%] right-[16%]",
              "bottom-[24%] left-[14%]",
              "bottom-[28%] right-[14%]",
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
              src="/images/business-partner/hero-visual.webp"
              alt="Business partners shaking hands above a glowing gold podium beneath a golden rising bar chart and zodiac wheel"
              className="relative z-10 h-auto w-full max-w-170 object-contain select-none lg:scale-[1.08]"
  
              transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
        
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
