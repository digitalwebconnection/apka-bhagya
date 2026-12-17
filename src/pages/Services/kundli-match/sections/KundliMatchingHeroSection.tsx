import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  HeartHandshake,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import FloatingGlassBadge from "../components/FloatingGlassBadge";
import MatchingStaticVisual from "../components/MatchingStaticVisual";
import {
  FLOATING_GLASS_CARDS,
  HERO_BADGE,
  HERO_SUBTEXT,
  HERO_TRUST_STATS,
  HOW_IT_WORKS_STEPS,
} from "../data/matchingContent";

const MatchingCouple3D = lazy(() => import("../components/MatchingCouple3D"));

function detectLowEndOrNoWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return true;
    if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) {
      return true;
    }
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      return true;
    }
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !gl;
  } catch {
    return true;
  }
}

export default function KundliMatchingHeroSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);
  const [lowEndOrNoWebGL] = useState(() => detectLowEndOrNoWebGL());
  const useStaticFallback = prefersReducedMotion || lowEndOrNoWebGL;
  const [celebrateCount, setCelebrateCount] = useState(0);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onCelebrate = () => setCelebrateCount((c) => c + 1);
    window.addEventListener("kundli-match-celebrate", onCelebrate);
    return () =>
      window.removeEventListener("kundli-match-celebrate", onCelebrate);
  }, []);

  const scrollToForm = () => {
    setCelebrateCount((c) => c + 1);
    const target = document.getElementById("partner-details-form");
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const openHowItWorks = () => {
    dialogRef.current?.showModal();
  };

  const closeHowItWorks = () => {
    dialogRef.current?.close();
  };

  const staggerItem = (delay: number) => ({
    initial: prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: prefersReducedMotion ? 0 : 0.48,
      delay: prefersReducedMotion ? 0 : delay,
      ease: "easeOut" as const,
    },
  });

  const badgeIconMap = {
    guna: HeartHandshake,
    manglik: ShieldCheck,
    nadi: Sparkles,
  } as const;

  const badgePositionMap: Record<string, string> = {
    guna: "absolute top-3 left-1/2 -translate-x-1/2 z-20 flex sm:top-5",
    manglik: "absolute bottom-2 left-2 z-20 hidden sm:flex sm:bottom-3 sm:left-3",
    nadi: "absolute right-2 bottom-2 z-20 flex sm:right-3 sm:bottom-3",
  };

  return (
    <Section
      surface="base"
      className="relative overflow-hidden py-10 sm:py-14 lg:py-16"
    >
      {/* Soft layered gradient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(circle at 74% 42%, rgba(124, 77, 43, 0.28) 0%, rgba(250, 204, 21, 0.09) 34%, transparent 68%), radial-gradient(circle at 15% 20%, rgba(250, 204, 21, 0.06) 0%, transparent 45%)"
            : "radial-gradient(circle at 74% 42%, #FEF3C7 0%, #FFFBEB 36%, #FFFDF7 68%, #FFFFFF 100%)",
        }}
      />

      {/* Subtle decorative orbital rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-128 w-128 rounded-full border border-gold/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 right-[-2%] h-96 w-96 rounded-full border border-dashed border-gold/20"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Content */}
          <div className="min-w-0 text-left lg:col-span-6">
            <motion.div {...staggerItem(0.06)}>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${isNight
                    ? "border-gold/35 bg-gold/10 text-gold"
                    : "border-brown/25 bg-[#FEF3C7]/80 text-brown"
                  }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{HERO_BADGE}</span>
              </span>
            </motion.div>

            <motion.h1
              {...staggerItem(0.12)}
              className="mt-4 font-heading text-4xl leading-[1.08] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.35rem]"
            >
              Kundli{" "}
              {isNight ? (
                <span className="text-gold underline decoration-gold/80 decoration-4 underline-offset-8">
                  Matching
                </span>
              ) : (
                <span className="relative inline-block">
                  <span className="relative z-10 text-brown">Matching</span>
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
              )}{" "}
              Online
            </motion.h1>

            <motion.p
              {...staggerItem(0.18)}
              className="mt-5 max-w-xl text-base leading-relaxed text-(--tone-body) sm:text-lg"
            >
              {HERO_SUBTEXT}
            </motion.p>

            {/* Two CTAs */}
            <motion.div
              {...staggerItem(0.24)}
              className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={scrollToForm}
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.02] sm:w-auto ${isNight
                    ? "shadow-[0_10px_28px_-6px_rgba(250,204,21,0.42)]"
                    : "shadow-[0_10px_28px_-6px_rgba(250,204,21,0.75)]"
                  }`}
              >
                <span>Match Kundli Now</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={openHowItWorks}
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-colors sm:w-auto ${isNight
                    ? "border-(--tone-border) bg-transparent text-(--tone-text) hover:border-gold hover:text-gold"
                    : "border-[#E5DDD0] bg-white text-[#1C1510] hover:border-brown hover:bg-[#FFFBEB]"
                  }`}
              >
                <HelpCircle
                  className={`h-4 w-4 ${isNight ? "text-gold" : "text-brown"}`}
                  aria-hidden="true"
                />
                <span>How it works</span>
              </button>
            </motion.div>

            {/* Trust Row: 3 mini stats */}
            <motion.div
              {...staggerItem(0.3)}
              className="mt-8 grid grid-cols-3 divide-x divide-(--tone-border)/70 rounded-2xl border border-(--tone-border)/70 bg-(--tone-surface)/60 px-3 py-3.5 backdrop-blur-xs sm:max-w-lg"
            >
              {HERO_TRUST_STATS.map((stat) => (
                <div key={stat.value} className="px-2.5 text-center sm:px-4 sm:text-left">
                  <div
                    className={`font-heading text-base font-bold sm:text-lg ${isNight ? "text-gold" : "text-brown"
                      }`}
                  >
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-(--tone-body) sm:text-xs">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Column: 3D Boy & Girl Characters + Floating Kundli Chart */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.94 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.14,
              ease: "easeOut",
            }}
            className="order-first relative flex min-w-0 items-center justify-center lg:order-none lg:col-span-6"
          >
            {/* Ambient radial glow behind canvas */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-radial from-gold/20 via-brown/10 to-transparent blur-2xl"
            />

            <div className="relative w-full max-w-full overflow-hidden sm:overflow-visible">
              {useStaticFallback ? (
                <MatchingStaticVisual isNight={isNight} />
              ) : (
                <Suspense fallback={<MatchingStaticVisual isNight={isNight} />}>
                  <MatchingCouple3D
                    isMobile={isMobile}
                    isNight={isNight}
                    celebrateCount={celebrateCount}
                  />
                </Suspense>
              )}

              {/* Floating Glass Cards (28/36 centered above chart + Manglik & Nadi at bottom corners) */}
              {FLOATING_GLASS_CARDS.map((card, idx) => {
                const Icon =
                  badgeIconMap[card.id as keyof typeof badgeIconMap] ??
                  Sparkles;
                return (
                  <FloatingGlassBadge
                    key={card.id}
                    icon={Icon}
                    label={card.label}
                    value={card.value}
                    accentTone={card.tone}
                    isNight={isNight}
                    delay={0.35 + idx * 0.14}
                    floatDuration={4.4 + idx * 0.45}
                    floatDistance={5 + (idx % 2)}
                    className={badgePositionMap[card.id]}
                  />
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Native Accessible "How it works" Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="how-matching-works-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeHowItWorks();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-(--tone-border) bg-(--tone-card) p-6 text-(--tone-text) shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-xs"
      >
        <div className="flex items-start justify-between gap-4 border-b border-(--tone-border) pb-4">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-gold uppercase">
              Vedic Methodology
            </span>
            <h2
              id="how-matching-works-title"
              className="mt-1 font-heading text-2xl font-bold text-(--tone-text)"
            >
              How Ashtakoota Guna Milan Works
            </h2>
          </div>
          <button
            type="button"
            onClick={closeHowItWorks}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-(--tone-border) text-(--tone-body) transition-colors hover:border-gold hover:text-gold"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-5 space-y-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex items-start gap-3.5 rounded-xl border border-(--tone-border)/70 bg-(--tone-surface)/60 p-3.5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 font-heading text-xs font-bold text-gold">
                {item.step}
              </span>
              <div>
                <h3 className="font-heading text-sm font-bold text-(--tone-text)">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-(--tone-body)">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeHowItWorks}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-(--tone-border) px-5 py-2 text-xs font-semibold text-(--tone-text) transition-colors hover:border-gold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              closeHowItWorks();
              scrollToForm();
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 py-2 text-xs font-semibold text-black transition-transform hover:scale-[1.02]"
          >
            <span>Enter Partner Details</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </Section>
  );
}
