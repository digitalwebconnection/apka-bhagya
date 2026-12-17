import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  HeartHandshake,
  Hourglass,
  Play,
  Star,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import Section from "../../../../components/ui/Section";
import ToolsMarquee from "./ToolsMarquee";

const HeroAstroScene = lazy(() => import("./HeroAstroScene"));

const HEADLINE_WORDS = [
  "Your",
  "Birth",
  "Chart,",
  "Explained",
  "in",
  "Plain",
  "Words",
];

const DASHA_PAIRS = [
  "Jupiter – Venus",
  "Saturn – Mercury",
  "Moon – Mars",
  "Venus – Rahu",
  "Sun – Jupiter",
];

const AVATARS = [
  { initials: "AR", dayBg: "bg-[#FEF3C7]" },
  { initials: "MK", dayBg: "bg-[#FFFBEB]" },
  { initials: "PS", dayBg: "bg-[#FACC15]/60" },
  { initials: "DV", dayBg: "bg-[#FEF3C7]" },
];

interface GlassCardProps {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  isNight: boolean;
  delay: number;
  floatDuration: number;
  floatDistance: number;
  className?: string;
}

function HeroGlassCard({
  icon: Icon,
  label,
  value,
  isNight,
  delay,
  floatDuration,
  floatDistance,
  className = "",
}: GlassCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 12 }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              scale: 1,
              y: [0, -floatDistance, 0],
            }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              opacity: { duration: 0.4, delay },
              scale: { duration: 0.4, delay, ease: "easeOut" },
              y: {
                duration: floatDuration,
                delay: delay + 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
      }
      className={`items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 backdrop-blur-md ${
        isNight
          ? "border-brown/50 bg-(--tone-card)/90 shadow-lg"
          : "border-[#F5E9B8]/90 bg-white/80 shadow-[0_12px_32px_-10px_rgba(180,130,20,0.22)]"
      } ${className}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isNight
            ? "border border-[#FACC15]/50 text-[#FACC15]"
            : "bg-[#FEF3C7] text-[#EAB308]"
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block text-[11px] font-medium text-(--tone-body)">
          {label}
        </span>
        <span className="block text-xs font-semibold text-(--tone-text)">
          {value}
        </span>
      </span>
    </motion.div>
  );
}

function SceneStaticFallback({ isNight }: { isNight: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: 24, filter: "blur(8px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: "easeOut" }}
      className="relative flex h-[400px] w-full items-center justify-center sm:h-[480px] lg:h-[560px]"
    >
      <div
        aria-hidden="true"
        className={`absolute h-72 w-72 rounded-full border sm:h-96 sm:w-96 ${
          isNight
            ? "border-gold/30 bg-radial from-gold/20 via-brown/10 to-transparent"
            : "border-[#EAB308]/35 bg-radial from-[#FEF3C7]/80 via-[#FFFBEB]/40 to-transparent"
        }`}
      />
      <img
        src="/images/astrologer.webp"
        alt="Vedic astrologer with Kundli chart"
        className="relative z-10 max-h-[82%] w-auto object-contain drop-shadow-[0_18px_36px_rgba(180,130,20,0.18)]"
      />
    </motion.div>
  );
}

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const { isNight } = useTheme();
  const [dashaIndex, setDashaIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile viewport for DPR, particle count, and pointer parallax toggle
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Cycle Current Dasha pair every ~8s (paused when tab is hidden)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setDashaIndex((prev) => (prev + 1) % DASHA_PAIRS.length);
      }
    }, 8000);
    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion]);

  const scrollToScene = () => {
    const target = document.getElementById("hero-astro-3d");
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <Section
      surface="base"
      className="relative flex min-h-[90vh] flex-col justify-between overflow-hidden pt-4"
    >
      {/* Radial glow: warm bronze/gold in night mode, ivory-gold in day mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(circle at 72% 45%, rgba(124, 77, 43, 0.25) 0%, rgba(212, 175, 55, 0.08) 34%, transparent 70%)"
            : "radial-gradient(circle at 72% 45%, #FEF3C7 0%, #FFFBEB 34%, #FFFDF7 68%, #FFFFFF 100%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-6 py-10 lg:grid-cols-12 lg:gap-6 lg:py-8">
        {/* LEFT (~45%): Headline, subtext, CTAs & trust points */}
        <div className="text-left lg:col-span-5">
          <h1 className="mt-4 font-heading text-4xl leading-[1.08] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.4rem]">
            {HEADLINE_WORDS.map((word, index) => {
              const isExplained = word === "Explained";
              return (
                <motion.span
                  key={`${word}-${index}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 18 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.45,
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                    ease: "easeOut",
                  }}
                  className="mr-[0.26em] inline-block"
                >
                  {isExplained ? (
                    isNight ? (
                      <span className="underline decoration-gold decoration-4 underline-offset-8">
                        {word}
                      </span>
                    ) : (
                      <span className="relative inline-block">
                        <span className="relative z-10">{word}</span>
                        <svg
                          viewBox="0 0 220 20"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-1 left-0 z-0 h-4 w-full text-gold-bright"
                        >
                          <path
                            d="M3 13C55 5 155 4 217 11"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="12"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )
                  ) : (
                    word
                  )}
                </motion.span>
              );
            })}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-(--tone-body) sm:text-lg">
            Free Kundli, daily horoscope, matching and dasha, calculated from
            your exact birth time and place.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              to={PATHS.services.kundli}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FACC15] px-7 py-3.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#EAB308] sm:w-auto ${
                isNight
                  ? "shadow-[0_10px_28px_-6px_rgba(250,204,21,0.45)]"
                  : "shadow-[0_10px_28px_-6px_#FACC15]"
              }`}
            >
              <span>Get Your Free Kundli</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={scrollToScene}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-colors sm:w-auto ${
                isNight
                  ? "border-(--tone-border) bg-transparent text-(--tone-text) hover:border-gold hover:text-gold"
                  : "border-[#F5E9B8] bg-white text-[#1C1917] hover:bg-[#FFFBEB]"
              }`}
            >
              <Play
                className={`h-3.5 w-3.5 ${
                  isNight ? "text-gold" : "fill-[#EAB308] text-[#EAB308]"
                }`}
                aria-hidden="true"
              />
              <span>See a sample chart</span>
            </button>
          </div>

          {/* Trust points */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-2.5" aria-hidden="true">
              {AVATARS.map(({ initials, dayBg }, idx) => (
                <span
                  key={idx}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-semibold shadow-2xs ${
                    isNight
                      ? "border-(--tone-bg) bg-(--tone-brown-soft) text-gold"
                      : `border-white ${dayBg} text-[#1C1917]`
                  }`}
                >
                  {initials}
                </span>
              ))}
            </div>

            <div>
              <div
                className="flex items-center gap-0.5"
                aria-label="Rated 5 out of 5 stars"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      isNight
                        ? "fill-gold text-gold"
                        : "fill-[#EAB308] text-[#EAB308]"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="mt-0.5 text-xs font-medium text-(--tone-body)">
                Trusted by{" "}
                <strong className="font-semibold text-(--tone-text)">
                  10,000+
                </strong>{" "}
                users
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT (~55%): 3D Astrologer, Zodiac Wheel, 3D Kundli & Orbiting Planets */}
        <div
          id="hero-astro-3d"
          className="relative flex items-center justify-center lg:col-span-7"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.94, filter: "blur(6px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.12,
              ease: "easeOut",
            }}
            className="relative w-full"
          >
            <Suspense fallback={<SceneStaticFallback isNight={isNight} />}>
              <HeroAstroScene isMobile={isMobile} isNight={isNight} />
            </Suspense>

            {/* Floating glass card 1: Today's Tithi */}
            <HeroGlassCard
              icon={CalendarDays}
              label="Today's Tithi"
              value="Shukla Panchami"
              isNight={isNight}
              delay={0.45}
              floatDuration={4.2}
              floatDistance={6}
              className="absolute top-2 right-2 z-20 flex sm:top-4 sm:right-4"
            />

            {/* Floating glass card 2: Current Dasha */}
            <HeroGlassCard
              icon={Hourglass}
              label="Current Dasha"
              value={DASHA_PAIRS[dashaIndex]}
              isNight={isNight}
              delay={0.6}
              floatDuration={5.2}
              floatDistance={7}
              className="absolute bottom-3 left-2 z-20 hidden sm:flex"
            />

            {/* Floating glass card 3: Kundli Match */}
            <HeroGlassCard
              icon={HeartHandshake}
              label="Kundli Match"
              value="28 / 36 Gunas"
              isNight={isNight}
              delay={0.75}
              floatDuration={4.8}
              floatDistance={5}
              className="absolute right-2 bottom-4 z-20 flex sm:right-4 sm:bottom-6"
            />
          </motion.div>
        </div>
      </div>

      {/* BOTTOM: Existing tools marquee */}
      <ToolsMarquee />
    </Section>
  );
}
