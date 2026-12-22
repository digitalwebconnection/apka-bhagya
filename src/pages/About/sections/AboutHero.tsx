import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Flower2, Play } from "lucide-react";
import finalCtaSkyImg from "../../../assets/final-cta-sky.jpg";
import Section from "../../../components/ui/Section";
import { useTheme } from "../../../hooks/useTheme";
import { ABOUT_HERO_DATA } from "../about.data";
import type { HeroFloatingChip } from "../about.types";

const Kundli3D = lazy(() => import("../components/Kundli3D"));

const CHIP_POSITIONS: Record<HeroFloatingChip["position"], string> = {
  "top-left": "top-6 left-2 sm:top-8 sm:left-4",
  "top-right": "top-14 right-2 sm:top-18 sm:right-4",
  "bottom-left": "bottom-12 left-2 sm:bottom-16 sm:left-4",
};

function StaticKundliFallback({ chartAlt }: { chartAlt: string }) {
  return (
    <div className="flex aspect-square w-full items-center justify-center p-6">
      <img
        src="/images/about/who-we-are.svg"
        alt={chartAlt}
        loading="lazy"
        decoding="async"
        className="aspect-square w-4/5 rounded-full object-contain drop-shadow-xl"
      />
    </div>
  );
}

export default function AboutHero() {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [canvasFailed, setCanvasFailed] = useState(false);

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-b border-(--border) py-14 sm:py-14 lg:py-14"
    >
      {/* Celestial sky backdrop on the right (reusing existing project asset) */}
      <img
        src={finalCtaSkyImg}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-right opacity-95"
      />

      {/* Smooth warm-ivory / golden-white -> celestial-blue gradient transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "linear-gradient(100deg, #0B0B0F 0%, rgba(11, 11, 15, 0.96) 40%, rgba(11, 11, 15, 0.58) 62%, rgba(7, 16, 38, 0.16) 100%)"
            : "linear-gradient(100deg, #FFFBF2 0%, rgba(255, 250, 238, 0.97) 40%, rgba(255, 245, 224, 0.72) 58%, rgba(255, 251, 242, 0.05) 82%)",
        }}
      />

      {/* Warm sunlit golden glow on the left side matching the reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-24 z-0 h-112 w-lg rounded-full blur-3xl"
        style={{
          background: isNight
            ? "radial-gradient(circle, rgba(255, 176, 2, 0.16) 0%, rgba(255, 128, 3, 0.06) 50%, transparent 75%)"
            : "radial-gradient(circle, rgba(255, 206, 102, 0.52) 0%, rgba(255, 228, 168, 0.28) 48%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 z-0 h-88 w-md rounded-full blur-3xl"
        style={{
          background: isNight
            ? "radial-gradient(circle, rgba(255, 140, 0, 0.14) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(255, 193, 94, 0.44) 0%, rgba(255, 226, 170, 0.22) 52%, transparent 76%)",
        }}
      />

      {/* Subtle atmospheric moon in the upper-right celestial sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-6 z-0 hidden h-24 w-24 rounded-full opacity-85 sm:block lg:top-8 lg:right-12 lg:h-28 lg:w-28"
        style={{
          background:
            "radial-gradient(circle at 32% 32%, #E2E8F0 0%, #94A3B8 38%, #1E3A8A 78%, #0F172A 100%)",
          boxShadow:
            "0 0 36px rgba(147, 197, 253, 0.45), inset -10px -10px 22px rgba(15, 23, 42, 0.7)",
        }}
      />
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-55"
      >
        <path
          d="M640,-40 C780,220 960,520 1440,680"
          fill="none"
          stroke={isNight ? "rgba(255, 176, 2, 0.18)" : "rgba(235, 195, 125, 0.45)"}
          strokeWidth="2"
        />
        <path
          d="M520,-20 C680,260 880,560 1320,740"
          fill="none"
          stroke={isNight ? "rgba(255, 176, 2, 0.1)" : "rgba(245, 214, 158, 0.35)"}
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left: Editorial Copy, CTAs & Trust Indicators */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -18 }
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.5,
              ease: "easeOut",
            }}
            className="lg:col-span-6"
          >
            {/* Pill badge with lotus icon, "About Us", and extending gold hairline */}
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-fullbg-(--tone-brown-soft) px-4 py-1.5 text-xs font-semibold text-(--tone-text) shadow-xs backdrop-blur-xs">
                <Flower2
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span aria-hidden="true" className="h-3.5 w-px bg-(--border)" />
                <span>{ABOUT_HERO_DATA.badge}</span>
              </div>
              <span
                aria-hidden="true"
                className="h-px w-14 bg-linear-to-r from-primary/65 to-transparent"
              />
            </div>

            {/* Two-line serif H1 */}
            <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.65rem] lg:leading-[1.08]">
              <span className="block">{ABOUT_HERO_DATA.titleLeading}</span>
              <span className="relative mt-1 inline-block text-primary-text">
                <span>{ABOUT_HERO_DATA.titleAccent}</span>
                <svg
                  viewBox="0 0 220 14"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full text-primary"
                >
                  <path
                    d="M4 10C65 3 145 2 216 9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Description */}
            <p className="mt-6 max-w-lg text-base leading-relaxed text-(--tone-body) sm:text-lg">
              {ABOUT_HERO_DATA.subtext}
            </p>

            {/* Two CTA buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={ABOUT_HERO_DATA.primaryCta.to}
                className="group inline-flex items-center gap-2.5 rounded-full bg-linear-to-r from-[#FF9800] to-[#FF6A00] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_34px_-2px_rgba(255,128,3,0.6),0_0_24px_rgba(255,176,2,0.42)] transition-all hover:scale-[1.02] hover:brightness-105 hover:shadow-[0_14px_40px_-2px_rgba(255,128,3,0.75),0_0_30px_rgba(255,193,34,0.55)]"
              >
                <span>{ABOUT_HERO_DATA.primaryCta.label}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to={ABOUT_HERO_DATA.secondaryCta.to}
                className="inline-flex items-center gap-2.5 rounded-full border border-(--tone-text)/30 bg-(--surface)/90 px-6 py-3.5 text-sm font-semibold text-(--tone-text) backdrop-blur-sm transition-all hover:border-primary hover:text-primary-text"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                  <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                </span>
                <span>{ABOUT_HERO_DATA.secondaryCta.label}</span>
              </Link>
            </div>

            {/* Trust indicators at bottom */}
            <ul className="mt-10 flex flex-wrap items-center gap-y-3 text-xs font-semibold text-(--tone-text) sm:text-sm">
              {ABOUT_HERO_DATA.trustItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center gap-2 ${
                      idx > 0
                        ? "border-l border-(--border) pl-4 sm:pl-5"
                        : ""
                    } ${
                      idx < ABOUT_HERO_DATA.trustItems.length - 1
                        ? "pr-4 sm:pr-5"
                        : ""
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* Right: 3D Vedic Zodiac Wheel + Pedestal + Floating Feature Badges */}
          <div className="relative flex items-center justify-center lg:col-span-6">
            {/* Multi-layered luminous golden-white halo behind the wheel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,248,220,0.75) 0%, rgba(255,193,34,0.42) 38%, rgba(255,140,0,0.16) 66%, transparent 82%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-3/5 w-3/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/55 blur-2xl"
            />
            {/* Radiant pedestal-top golden-white contact flare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[12%] left-1/2 h-14 w-56 -translate-x-1/2 rounded-full blur-xl sm:h-16 sm:w-72"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.95) 0%, rgba(255,214,102,0.75) 45%, transparent 78%)",
              }}
            />

            <div
              role="img"
              aria-label={ABOUT_HERO_DATA.chartAlt}
              className="relative z-10 aspect-square w-full max-w-md lg:max-w-lg"
            >
              {canvasFailed ? (
                <StaticKundliFallback chartAlt={ABOUT_HERO_DATA.chartAlt} />
              ) : (
                <Suspense
                  fallback={
                    <StaticKundliFallback chartAlt={ABOUT_HERO_DATA.chartAlt} />
                  }
                >
                  <Kundli3D
                    isNight={isNight}
                    prefersReducedMotion={prefersReducedMotion}
                    onCanvasError={() => setCanvasFailed(true)}
                  />
                </Suspense>
              )}
            </div>

            {/* 3 Floating Feature Badges around the wheel */}
            {ABOUT_HERO_DATA.floatingChips.map((chip, idx) => {
              const ChipIcon = chip.icon;
              return (
                <motion.div
                  key={chip.id}
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion ? undefined : { y: [0, -6, 0] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 3.6 + idx * 0.5,
                          delay: idx * 0.4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                  className={`pointer-events-none absolute z-20 inline-flex items-center gap-2 rounded-full border border-white/80 bg-(--surface)/95 px-3 py-1.5 text-[11px] font-semibold text-(--tone-text) shadow-[0_8px_28px_rgba(255,193,34,0.32),0_0_16px_rgba(255,255,255,0.6)] backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs ${
                    CHIP_POSITIONS[chip.position]
                  }`}
                >
                  <ChipIcon
                    className="h-3.5 w-3.5 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>{chip.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
