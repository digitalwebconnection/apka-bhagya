import { lazy, Suspense } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, CheckCircle2, Heart } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import LightRays from "../../../../components/ui/LightRays";
import SparklesText from "../../../../components/ui/SparklesText";
import { useTheme } from "../../../../hooks/useTheme";

const LoveSynastry3D = lazy(() => import("../components/LoveSynastry3D"));

export default function LoveHero() {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section className="relative overflow-hidden border-b border-(--tone-border) bg-(--tone-bg) pt-28 pb-16 transition-colors duration-200 sm:pt-12 sm:pb-10">
      <LightRays
        count={5}
        color={
          isNight ? "rgba(250, 204, 21, 0.13)" : "rgba(236, 72, 153, 0.09)"
        }
        blur={42}
        speed={14}
        length="70vh"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-1/4 h-80 w-80 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Hero Copy & CTA */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.04} inView={false}>
              <span className="inline-flex items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-surface) px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-gold uppercase">
                <Heart
                  className="h-3.5 w-3.5 fill-rose-500 text-rose-500"
                  aria-hidden="true"
                />
                <span>Love Calculator</span>
              </span>

              <h1 className="mt-5 font-heading text-4xl leading-[1.12] font-bold tracking-tight text-(--tone-text) sm:text-5xl">
                Check Your{" "}
                <SparklesText
                  className="inline-block font-heading text-4xl font-bold italic text-gold sm:text-5xl"
                  sparklesCount={5}
                  colors={{ first: "#FACC15", second: "#EC4899" }}
                >
                  Love Compatibility
                </SparklesText>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-(--tone-body)">
                Discover the emotional wavelength, elemental chemistry, and
                natural harmony between you and your partner in seconds.
              </p>

              <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium text-(--tone-text)">
                {["Free", "Instant", "Based on Vedic astrology"].map((point) => (
                  <li key={point} className="inline-flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 text-gold"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <a
                  href="#love-calculator-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById("love-calculator-form")
                      ?.scrollIntoView({
                        behavior: prefersReducedMotion ? "auto" : "smooth",
                        block: "start",
                      });
                  }}
                  className="inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-amber-500 via-rose-500 to-pink-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition-all hover:-translate-y-0.5 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99]"
                >
                  <span>Check Compatibility Now</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </BlurFade>
          </div>

          {/* Right: 3D Couple Model + Floating Love Calculation Badges */}
          <div className="relative h-88 w-full sm:h-120 lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <div className="h-40 w-40 animate-pulse rounded-full bg-gold/10" />
                </div>
              }
            >
              <LoveSynastry3D
                isNight={isNight}
                reducedMotion={prefersReducedMotion}
              />
            </Suspense>

            {/* Top-Center Floating Love Score Badge */}
            <motion.div
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }}
              className="pointer-events-none absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-(--tone-border) bg-(--tone-surface)/90 px-4 py-2 shadow-lg backdrop-blur-md"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
                <Heart className="h-3.5 w-3.5 fill-current" />
              </span>
              <div className="text-left leading-tight">
                <div className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                  Love Score
                </div>
                <div className="text-xs font-bold text-(--tone-text) tabular-nums">
                  86% · Soulmate Energy
                </div>
              </div>
            </motion.div>

            
           
          </div>
        </div>
      </div>
    </section>
  );
}
