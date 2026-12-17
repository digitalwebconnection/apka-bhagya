import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import SparklesText from "../../../../components/ui/SparklesText";
import { useTheme } from "../../../../hooks/useTheme";
import { PLANET_DASHA_DATA } from "../data/dashaContent";
import type { DashaPlanetId } from "../types/dasha.types";

const CelestialGlobe3D = lazy(
  () => import("../../../../components/ui/CelestialGlobe3D"),
);

const TRUST_POINTS = ["Free", "Vedic Accurate", "Instant"];

export default function DashaHeroSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedPlanet, setSelectedPlanet] =
    useState<DashaPlanetId>("Saturn");

  const heroRef = useRef<HTMLElement | null>(null);
  const isScrollingRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const planetInfo = PLANET_DASHA_DATA[selectedPlanet] ?? PLANET_DASHA_DATA.Sun;

  const scrollToNextSection = useCallback(() => {
    const nextEl = document.getElementById("dasha-form-section");
    if (!nextEl || isScrollingRef.current) return;

    isScrollingRef.current = true;
    nextEl.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });

    window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 750);
  }, [prefersReducedMotion]);

  const scrollToTopHero = useCallback(() => {
    if (isScrollingRef.current) return;
    isScrollingRef.current = true;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });

    window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 750);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const isNearFormTop = () => {
      const nextEl = document.getElementById("dasha-form-section");
      if (!nextEl) return false;
      const formTop = nextEl.offsetTop;
      return window.scrollY > 10 && window.scrollY <= formTop + 140;
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 10 && window.scrollY < heroEl.offsetHeight * 0.65) {
        e.preventDefault();
        scrollToNextSection();
        return;
      }
      if (e.deltaY < -10 && isNearFormTop()) {
        e.preventDefault();
        scrollToTopHero();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - currentY;
      if (deltaY > 36 && window.scrollY < heroEl.offsetHeight * 0.65) {
        touchStartYRef.current = null;
        scrollToNextSection();
      } else if (deltaY < -36 && isNearFormTop()) {
        touchStartYRef.current = null;
        scrollToTopHero();
      }
    };

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel, { capture: true });
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [scrollToNextSection, scrollToTopHero]);

  return (
    <section
      ref={heroRef}
      className="relative h-screen overflow-hidden border-b border-(--tone-border) bg-[#0B0907] pt-28 pb-14 text-[#FAF7F2] sm:min-h-[540px] sm:pt-52 sm:pb-16"
    >
      {/* Full-bleed 3D Stars & Solar System Universe Background */}
      <div className="pointer-events-auto absolute inset-0 z-0">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#0B0907]">
              <div className="h-44 w-44 animate-pulse rounded-full bg-gold/10" />
            </div>
          }
        >
          <div className="h-full w-full lg:translate-x-[15%]">
            <CelestialGlobe3D
              isNight={isNight}
              selectedPlanet={selectedPlanet}
              subLordPlanet="Venus"
              onSelectPlanet={(planet) => {
                if (planet in PLANET_DASHA_DATA) {
                  setSelectedPlanet(planet as DashaPlanetId);
                }
              }}
            />
          </div>
        </Suspense>
      </div>

      {/* Subtle directional scrim for crisp text legibility over starfield */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-linear-to-r from-black/90 via-black/55 to-transparent"
      />

      {/* Foreground Hero Content */}
      <div className="pointer-events-none relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <BlurFade delay={0.04} inView={false}>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-gold uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vimshottari Dasha</span>
            </p>

            <h1 className="mt-3 font-heading text-3xl leading-[1.12] font-bold tracking-tight text-[#FAF7F2] sm:text-5xl">
              Know Your{" "} <br />
              <SparklesText
                className="inline-block font-heading text-3xl font-bold italic text-gold sm:text-5xl"
                sparklesCount={5}
              >
                Running Dasha
              </SparklesText>
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#D6CFC7] sm:text-base">
              Check your active Mahadasha, Antardasha &amp; 120-year life
              timeline.
            </p>

            <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#FAF7F2]">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <Check
                    className="h-3.5 w-3.5 text-gold"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {/* Interactive Selected Planet Readout synced with 3D Universe */}
            <div className="pointer-events-auto mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-[#14100C]/80 px-4 py-2.5 backdrop-blur-md">
              <span
                aria-hidden="true"
                style={{ backgroundColor: planetInfo.accentHex }}
                className="h-2.5 w-2.5 rounded-full"
              />
              <div className="text-xs">
                <span className="font-bold text-[#FAF7F2]">
                  {planetInfo.planet} Mahadasha · {planetInfo.years} Years
                </span>
                <span className="ml-2 text-[#B8ADA0]">
                  (Click any planet in 3D)
                </span>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
