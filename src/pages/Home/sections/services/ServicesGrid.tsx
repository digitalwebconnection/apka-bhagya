import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  HeartHandshake,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import AstroConstellationBg from "./AstroConstellationBg";
import MagicCard from "../../../../components/ui/MagicCard";
import Section from "../../../../components/ui/Section";
import { PATHS } from "../../../../routes/paths";
import type { ServiceModelKind } from "./ServiceCard3DModel";

const ServiceCard3DModel = lazy(() => import("./ServiceCard3DModel"));

const FEATURED_SERVICES = [
  {
    slug: "kundli-generator",
    path: PATHS.services.kundli,
    title: "Get Free Kundli",
    description:
      "Detailed birth chart analysis with Lagna, houses, and planetary degrees.",
    badge: "Most Popular",
    icon: Sun,
  },
  {
    slug: "kundli-matching",
    path: PATHS.services.kundliMatch,
    title: "Kundli Matching",
    description:
      "Ashtakoota compatibility and 36-Guna insights for lasting harmony.",
    badge: "36 Gunas",
    icon: HeartHandshake,
  },
  {
    slug: "daily-horoscope",
    path: PATHS.services.dailyHoroscope,
    title: "Daily Horoscope",
    description:
      "Your personalized daily reading aligned with lunar and solar transits.",
    badge: "Updated Daily",
    icon: Sparkles,
  },
  {
    slug: "panchang",
    path: PATHS.services.dailyTithi,
    title: "Today's Panchang",
    description:
      "Live Tithi, Nakshatra, Yoga, and auspicious Muhurat timing windows.",
    badge: "Live Timing",
    icon: Calendar,
  },
];

export default function ServicesGrid() {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  return (
    <Section
      surface="alt"
      className={`relative overflow-hidden border-b border-[var(--tone-border)] py-20 sm:py-14 ${
        isNight ? "" : "!bg-white"
      }`}
    >
      {/* Celestial zodiac wheel & constellation star-chart behind the frosted glass cards */}
      <AstroConstellationBg isNight={isNight} />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-4xl">
            Readings Tailored to Your Journey
          </h2>
          <p className="mt-3 text-base text-[var(--tone-body)]">
            Every tool blends traditional Vedic calculations with clear,
            practical guidance.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_SERVICES.map(
            ({ slug, path, title, description, badge, icon: Icon }, idx) => (
              <motion.div
                key={slug}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : idx * 0.07,
                  ease: "easeOut",
                }}
                onMouseEnter={() => setHoveredSlug(slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                className="h-full"
              >
                <MagicCard
                  className={`h-full transition-all duration-300 hover:-translate-y-1.5 ${
                    isNight
                      ? "shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)] hover:shadow-[0_24px_52px_-12px_rgba(250,204,21,0.32)]"
                      : "shadow-[0_18px_42px_-12px_rgba(28,21,16,0.14),0_6px_16px_-4px_rgba(28,21,16,0.06)] hover:shadow-[0_24px_52px_-12px_rgba(250,204,21,0.48)]"
                  }`}
                  gradientColor={
                    isNight
                      ? "rgba(250, 204, 21, 0.22)"
                      : "rgba(250, 204, 21, 0.28)"
                  }
                  borderColor={
                    isNight
                      ? "rgba(250, 204, 21, 0.22)"
                      : "rgba(255, 255, 255, 0.85)"
                  }
                  surfaceClassName={
                    isNight
                      ? "bg-[#14100C]/55 !backdrop-blur-lg p-6 ring-1 ring-inset ring-white/12 transition-all duration-300 group-hover:bg-[#1C1610]/68"
                      : "bg-white/45 !backdrop-blur-lg p-6 ring-1 ring-inset ring-white/95 transition-all duration-300 group-hover:bg-[#FFFDF2]/65"
                  }
                >
                  {/* Subtle top-left glass specular sheen */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-14 -left-14 h-36 w-36 rounded-full blur-2xl ${
                      isNight ? "bg-white/6" : "bg-white/75"
                    }`}
                  />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {/* Glossy 3D Astro Model (with yellow icon tile fallback) */}
                      <Suspense
                        fallback={
                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#FDE047] via-[#FACC15] to-[#EAB308] text-[#1C1917] shadow-[0_10px_24px_-6px_rgba(250,204,21,0.65)] ring-1 ring-white/40 inset-shadow-xs">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                        }
                      >
                        <ServiceCard3DModel
                          kind={slug as ServiceModelKind}
                          isHovered={hoveredSlug === slug}
                          isNight={isNight}
                        />
                      </Suspense>

                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                          isNight
                            ? "bg-[#FACC15]/15 text-[#FACC15]"
                            : "bg-[#FEF3C7] text-ink-light"
                        }`}
                      >
                        {badge}
                      </span>
                    </div>

                    <h3
                      className={`mt-2 font-heading text-lg font-bold ${
                        isNight ? "text-[#FAF7F2]" : "text-[#1C1510]"
                      }`}
                    >
                      {title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed font-medium ${
                        isNight ? "text-[#D6CFC6]" : "text-[#3E352E]"
                      }`}
                    >
                      {description}
                    </p>
                  </div>

                  <Link
                    to={path}
                    className={`mt-6 inline-flex items-center gap-1.5 text-sm font-bold transition-colors ${
                      isNight
                        ? "text-[#FACC15] hover:text-white"
                        : "text-[#1C1510] hover:text-[#CA8A04]"
                    }`}
                  >
                    <span>Explore</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </MagicCard>
              </motion.div>
            ),
          )}
        </div>
      </div>
    </Section>
  );
}
