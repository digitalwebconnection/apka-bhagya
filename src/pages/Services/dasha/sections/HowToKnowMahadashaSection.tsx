import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  Home,
  Layers,
  RefreshCw,
  ShieldCheck,
  Star,
} from "lucide-react";
import dashaBgAspects from "../../../../assets/dasha-bg-aspects.jpg";
import dashaBgHouses from "../../../../assets/dasha-bg-houses.jpg";
import dashaBgSunOrbit from "../../../../assets/dasha-bg-sun-orbit.jpg";
import dashaBgZodiac from "../../../../assets/dasha-bg-zodiac.jpg";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import { useTheme } from "../../../../hooks/useTheme";

type ViewFilter = "all" | "positive" | "negative";

const MAHADASHA_PARAMETERS = [
  {
    code: "01",
    icon: Home,
    parameter: "House placement",
    positive: "Kendra or Trikona",
    negative: "6th, 8th, or 12th",
    bgImage: dashaBgHouses,
    bgAlt: "Glowing golden Vedic Janma Kundli house chart geometry",
  },
  {
    code: "02",
    icon: Compass,
    parameter: "Sign placement",
    positive: "Exalted or own sign",
    negative: "Debilitated or enemy sign",
    bgImage: dashaBgZodiac,
    bgAlt: "Golden zodiac constellation wheel in deep space",
  },
  {
    code: "03",
    icon: ShieldCheck,
    parameter: "Functional role",
    positive: "Yogakaraka or benefic",
    negative: "Functional malefic",
    bgImage: dashaBgAspects,
    bgAlt: "Luminous golden planetary alignment rings",
  },
  {
    code: "04",
    icon: Eye,
    parameter: "Aspects received",
    positive: "Jupiter or Venus aspect",
    negative: "Saturn, Rahu, or Ketu conjunction",
    bgImage: dashaBgAspects,
    bgAlt: "Cosmic planetary aspect beams and sacred geometry",
  },
  {
    code: "05",
    icon: Layers,
    parameter: "Navamsa strength",
    positive: "Strong or Vargottama",
    negative: "Weak or debilitated",
    bgImage: dashaBgHouses,
    bgAlt: "Golden divisional chart geometry in midnight nebula",
  },
  {
    code: "06",
    icon: Star,
    parameter: "Nakshatra lord",
    positive: "Friendly or same planet",
    negative: "Enemy or malefic",
    bgImage: dashaBgZodiac,
    bgAlt: "Golden Nakshatra star clusters and constellation wheel",
  },
  {
    code: "07",
    icon: Flame,
    parameter: "Combustion",
    positive: "Not combust",
    negative: "Combust by the Sun",
    bgImage: dashaBgSunOrbit,
    bgAlt: "Radiant golden solar corona in deep space",
  },
  {
    code: "08",
    icon: RefreshCw,
    parameter: "Retrograde",
    positive: "Direct",
    negative: "Retrograde (delays)",
    bgImage: dashaBgSunOrbit,
    bgAlt: "Sweeping elliptical planetary orbit trail in deep space",
  },
] as const;

const FILTER_TABS: { id: ViewFilter; label: string }[] = [
  { id: "all", label: "Compare Both" },
  { id: "positive", label: "Positive Signs" },
  { id: "negative", label: "Negative Signs" },
];

export default function HowToKnowMahadashaSection() {
  const { isNight } = useTheme();
  const [filter, setFilter] = useState<ViewFilter>("all");
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section className="relative overflow-hidden border-t border-(--tone-border) bg-(--tone-bg) py-14 text-(--tone-body) transition-colors duration-200 sm:py-14">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-80 bg-radial transition-opacity duration-200 ${isNight
            ? "from-gold/10 via-transparent to-transparent"
            : "from-[#F5C451]/22 via-[#FDE68A]/10 to-transparent"
          }`}
      />
      {!isNight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[10%] bottom-0 h-80 w-80 rounded-full bg-radial from-[#E3A82B]/15 via-[#FEF3C7]/10 to-transparent blur-3xl"
        />
      )}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header + Interactive Filter Pills */}
        <BlurFade delay={0.04}>
          <div className="mx-auto max-w-3xl text-center">

            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-4xl">
              Is Your Mahadasha Favorable?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-(--tone-body) sm:text-base">
              Eight key chart factors reveal whether a planetary period brings
              growth or friction. Compare the positive and negative signs below.
            </p>

            {/* Centered Interactive View Switcher */}
            <div className="mt-6 flex justify-center">
              <div
                role="group"
                aria-label="Filter Mahadasha indicators"
                className="inline-flex rounded-full border border-(--tone-border) bg-(--tone-card) p-1 transition-colors duration-200"
              >
                {FILTER_TABS.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors ${active
                          ? "text-black"
                          : "text-(--tone-body) hover:text-(--tone-text)"
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="mahadasha-filter-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 30 }
                          }
                          className="absolute inset-0 rounded-full bg-gold shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </BlurFade>

        {/* Staggered 8-Parameter Cards with Celestial Background Images */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MAHADASHA_PARAMETERS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <BlurFade key={item.parameter} delay={0.03 + idx * 0.04}>
                <motion.article
                  whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                  transition={{ duration: 0.22 }}
                  className={`group relative flex h-full min-h-67.5 flex-col justify-between overflow-hidden rounded-2xl border bg-card-dark p-5 text-[#FAF7F2] transition-colors hover:border-gold/55 ${isNight
                      ? "border-border-dark shadow-md"
                      : "border-[#D97706]/30 shadow-[0_10px_28px_-12px_rgba(180,83,9,0.28)]"
                    }`}
                >
                  {/* Background Genre Image */}
                  <img
                    src={item.bgImage}
                    alt={item.bgAlt}
                    loading="lazy"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Dark Gradient Scrim for Crisp Content Contrast Above Image */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/95 via-black/70 to-black/45"
                  />

                  {idx === 0 && (
                    <BorderBeam
                      size={120}
                      duration={10}
                      colorFrom="#FACC15"
                      colorTo="#D97706"
                    />
                  )}

                  {/* Card Header Above Image */}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5C451]/35 bg-[#0B1124]/80 text-[#F5C451] backdrop-blur-xs">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-bold tracking-widest text-[#F5C451]/90 tabular-nums">
                        {item.code}
                      </span>
                    </div>

                    <h3 className="mt-4 font-heading text-lg font-bold text-white drop-shadow-xs">
                      {item.parameter}
                    </h3>
                  </div>

                  {/* Positive / Negative Indicators Above Image */}
                  <div className="relative z-10 mt-5 space-y-2.5 border-t border-white/15 pt-4">
                    {(filter === "all" || filter === "positive") && (
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-950/65 px-3 py-2 backdrop-blur-xs">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <div className="text-xs">
                          <span className="block text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                            Positive Sign
                          </span>
                          <span className="font-semibold text-white">
                            {item.positive}
                          </span>
                        </div>
                      </div>
                    )}

                    {(filter === "all" || filter === "negative") && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-950/65 px-3 py-2 backdrop-blur-xs">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                          aria-hidden="true"
                        />
                        <div className="text-xs">
                          <span className="block text-[10px] font-bold tracking-wider text-rose-300 uppercase">
                            Negative Sign
                          </span>
                          <span className="font-semibold text-white">
                            {item.negative}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.article>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </section>
  );
}
