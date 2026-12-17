import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  Clock,
  Compass,
  Grid2x2,
  Layers,
  Sparkles,
} from "lucide-react";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import MiniChart from "../components/MiniChart";
import RefractiveGlassCard from "../components/RefractiveGlassCard";

const PREVIEW_TABS = [
  {
    id: "kundli",
    icon: Compass,
    title: "Lagna & Navamsa Charts",
    desc: "Switch between North and South Indian layouts, tap houses, and inspect planetary degrees.",
    highlights: ["D1 Lagna", "D9 Navamsa", "Retrograde Flags"],
  },
  {
    id: "basic",
    icon: Sparkles,
    title: "Basic, Panchang & Avakhada",
    desc: "Birth coordinates, sunrise/sunset, Tithi, Nakshatra, Yoga, Karana, and Avakhada attributes.",
    highlights: ["Krishna Panchami", "Uttara Ashadha", "Shubha Yoga"],
  },
  {
    id: "ashtakvarga",
    icon: BarChart3,
    title: "Ashtakvarga Strength",
    desc: "Sarvashtakvarga (337 bindus) and all 8 Bhinnashtakvarga charts with strongest/weakest houses.",
    highlights: ["SAV 337", "House Bars", "8 BAV Charts"],
  },
  {
    id: "kp",
    icon: Layers,
    title: "KP Sub-Lord System",
    desc: "Krishnamurti Paddhati planet and 12-cusp sub-lords plus a house-by-planet significator grid.",
    highlights: ["12 Cusps", "Sub-Lords", "Levels A–D"],
  },
  {
    id: "charts",
    icon: Grid2x2,
    title: "16+ Divisional Charts",
    desc: "Explore D1 through D60 varga charts filtered by Wealth, Marriage, Career, and Health.",
    highlights: ["D10 Career", "D7 Children", "D2 Wealth"],
  },
  {
    id: "dasha",
    icon: Clock,
    title: "Dasha Life Timelines",
    desc: "Vimshottari Mahadasha, Antardasha, and Pratyantar timelines with running period progress.",
    highlights: ["120-Yr Cycle", "Running Period", "Sub-Periods"],
  },
] as const;

const SAMPLE_SAV = [28, 31, 25, 29, 24, 33, 27, 22, 34, 29, 30, 25];

export default function WhatYouGetSection() {
  const [activeId, setActiveId] = useState<string>("kundli");
  const prefersReducedMotion = useReducedMotion();
  const { isNight } = useTheme();

  const activeItem =
    PREVIEW_TABS.find((t) => t.id === activeId) ?? PREVIEW_TABS[0];

  return (
    <Section surface="base" className="relative overflow-hidden py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Complete Report
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
            Explore What&apos;s Inside
          </h2>
        </div>

        {/* Interactive Split Showcase (List + Live Preview, no 6-box grid) */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Clean hairline list */}
          <div className="divide-y divide-(--tone-border)/60 border-y border-(--tone-border)/60 lg:col-span-6">
            {PREVIEW_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`group flex w-full items-start gap-4 border-l-2 py-4 pr-3 pl-4 text-left transition-colors ${
                    isActive
                      ? "border-gold bg-gold/5"
                      : "border-transparent hover:border-gold/40 hover:bg-(--tone-surface)/40"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isActive
                        ? "bg-gold text-black"
                        : "bg-(--tone-surface) text-(--tone-body) group-hover:text-gold"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      className={`font-heading text-base font-semibold sm:text-lg ${
                        isActive ? "text-gold" : "text-(--tone-text)"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-(--tone-body) sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Single elevated glassy live preview stage */}
          <div className="lg:col-span-6">
            <RefractiveGlassCard
              isNight={isNight}
              refraction={16}
              rimWidth={10}
              className="p-6 sm:p-8"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                  className="space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-xl font-semibold text-(--tone-text)">
                      {activeItem.title}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeItem.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-gold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contextual visual preview per tab */}
                  {activeItem.id === "ashtakvarga" ? (
                    <div className="rounded-2xl border border-(--tone-border)/70 bg-(--tone-surface)/40 p-4">
                      <p className="mb-3 text-xs font-medium text-(--tone-body)">
                        Sample SAV House Totals (337 Bindus)
                      </p>
                      <div className="grid grid-cols-12 items-end gap-1.5 h-32">
                        {SAMPLE_SAV.map((pts, i) => (
                          <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[10px] font-semibold text-(--tone-text)">
                              {pts}
                            </span>
                            <div
                              style={{ height: `${Math.round((pts / 34) * 84)}%` }}
                              className={`w-full rounded-t-md ${
                                i === 8
                                  ? "bg-emerald-500"
                                  : i === 7
                                    ? "bg-amber-500"
                                    : "bg-gold/80"
                              }`}
                            />
                            <span className="text-[9px] text-(--tone-body)">
                              H{i + 1}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeItem.id === "dasha" ? (
                    <div className="space-y-3 rounded-2xl border border-(--tone-border)/70 bg-(--tone-surface)/40 p-4">
                      {[
                        { lord: "Rahu Mahadasha", span: "2008 – 2026", pct: 100, active: false },
                        { lord: "Jupiter Mahadasha", span: "2026 – 2042", pct: 24, active: true },
                        { lord: "Saturn Mahadasha", span: "2042 – 2061", pct: 0, active: false },
                      ].map((d) => (
                        <div key={d.lord} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={d.active ? "font-semibold text-gold" : "text-(--tone-text)"}>
                              {d.lord}
                            </span>
                            <span className="text-(--tone-body)">{d.span}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-(--tone-border)">
                            <div
                              style={{ width: `${d.pct}%` }}
                              className={`h-full rounded-full ${d.active ? "bg-gold" : "bg-(--tone-body)/40"}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mx-auto max-w-[230px] py-1">
                      <MiniChart
                        mode={activeItem.id === "kp" ? "bindus" : "planets"}
                        houseBindus={
                          activeItem.id === "kp"
                            ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
                            : undefined
                        }
                        houses={
                          activeItem.id === "kp"
                            ? undefined
                            : [
                                { house: 1, signNumber: 4, signName: "Cancer", planets: [{ id: "Ke", name: "Ketu", house: 1, signNumber: 4, signName: "Cancer", degree: "18°" }] },
                                { house: 2, signNumber: 5, signName: "Leo", planets: [] },
                                { house: 3, signNumber: 6, signName: "Virgo", planets: [] },
                                { house: 4, signNumber: 7, signName: "Libra", planets: [] },
                                { house: 5, signNumber: 8, signName: "Scorpio", planets: [] },
                                { house: 6, signNumber: 9, signName: "Sagittarius", planets: [{ id: "Mo", name: "Moon", house: 6, signNumber: 9, signName: "Sagittarius", degree: "29°" }] },
                                { house: 7, signNumber: 10, signName: "Capricorn", planets: [{ id: "Sa", name: "Saturn", house: 7, signNumber: 10, signName: "Capricorn", degree: "01°" }, { id: "Ra", name: "Rahu", house: 7, signNumber: 10, signName: "Capricorn", degree: "18°" }] },
                                { house: 8, signNumber: 11, signName: "Aquarius", planets: [{ id: "Ma", name: "Mars", house: 8, signNumber: 11, signName: "Aquarius", degree: "11°" }] },
                                { house: 9, signNumber: 12, signName: "Pisces", planets: [{ id: "Ve", name: "Venus", house: 9, signNumber: 12, signName: "Pisces", degree: "19°" }] },
                                { house: 10, signNumber: 1, signName: "Aries", planets: [{ id: "Me", name: "Mercury", house: 10, signNumber: 1, signName: "Aries", degree: "22°" }] },
                                { house: 11, signNumber: 2, signName: "Taurus", planets: [{ id: "Su", name: "Sun", house: 11, signNumber: 2, signName: "Taurus", degree: "00°" }] },
                                { house: 12, signNumber: 3, signName: "Gemini", planets: [{ id: "Ju", name: "Jupiter", house: 12, signNumber: 3, signName: "Gemini", degree: "14°" }] },
                              ]
                        }
                        ariaLabel={`${activeItem.title} preview`}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </RefractiveGlassCard>
          </div>
        </div>
      </div>
    </Section>
  );
}
