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
import { useIsLowEndOrMobile } from "../../../../lib/devicePerf";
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
  const isLowEnd = useIsLowEndOrMobile();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden border-b border-(--border) py-20 sm:py-14"
    >
      {/* Celestial zodiac wheel & constellation star-chart behind the frosted glass cards */}
      <AstroConstellationBg isNight={isNight} />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-4xl">
            Readings Tailored to Your Journey
          </h2>
          <p className="mt-3 text-base text-(--tone-body)">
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
                  className={`h-full transition-all duration-300 hover:-translate-y-1.5 ${isNight
                      ? "shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)] hover:shadow-[0_24px_52px_-12px_rgba(250,204,21,0.32)]"
                      : "shadow-[0_18px_42px_-12px_rgba(28,21,16,0.14),0_6px_16px_-4px_rgba(28,21,16,0.06)] hover:shadow-[0_24px_52px_-12px_rgba(250,204,21,0.48)]"
                    }`}
                  gradientColor={
                    isNight
                      ? "rgba(255, 176, 2, 0.2)"
                      : "rgba(255, 176, 2, 0.18)"
                  }
                  borderColor="var(--border)"
                  surfaceClassName="bg-(--surface)/80 !backdrop-blur-lg p-6 transition-all duration-300 group-hover:bg-(--surface)"
                >
                  {/* Subtle top-left glass specular sheen */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-14 -left-14 h-36 w-36 rounded-full blur-2xl ${isNight ? "bg-white/6" : "bg-white/75"
                      }`}
                  />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {/* Glossy 3D Astro Model on desktop hover (yellow icon tile by default) */}
                      {!isLowEnd && hoveredSlug === slug ? (
                        <Suspense
                          fallback={
                            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-gold to-[#FF8003] text-ink-light shadow-card ring-1 ring-white/30">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                          }
                        >
                          <ServiceCard3DModel
                            kind={slug as ServiceModelKind}
                            isHovered
                            isNight={isNight}
                          />
                        </Suspense>
                      ) : (
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-gold to-[#FF8003] text-ink-light shadow-card ring-1 ring-white/30">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}

                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${isNight
                            ? "bg-[#FACC15]/15 text-[#FACC15]"
                            : "bg-[#FEF3C7] text-ink-light"
                          }`}
                      >
                        {badge}
                      </span>
                    </div>

                    <h3 className="mt-2 font-heading text-lg font-bold text-(--text)">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-(--text-muted)">
                      {description}
                    </p>
                  </div>

                  <Link
                    to={path}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-primary-text transition-colors hover:text-(--text)"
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
