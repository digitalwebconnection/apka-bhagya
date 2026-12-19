import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import AnimatedShinyText from "../../../../components/ui/AnimatedShinyText";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import ShineBorder from "../../../../components/ui/ShineBorder";
import TiltGlowCard from "../../../../components/ui/TiltGlowCard";
import { useTheme } from "../../../../hooks/useTheme";
import Loader from "../../../../components/common/Loader";
import KundliChart from "../components/KundliChart";
import type { ChartStyle, MockKundliResult } from "../types/kundli";

const Floating3DParticles = lazy(
  () => import("../../../../components/ui/Floating3DParticles"),
);
const CelestialGlobe3D = lazy(
  () => import("../../../../components/ui/CelestialGlobe3D"),
);

interface KpTabProps {
  data: MockKundliResult;
  chartStyle: ChartStyle;
  onChartStyleChange?: (style: ChartStyle) => void;
}

type StudioPanelId = "ruling" | "planets" | "cusps";

const STUDIO_PANELS: Array<{
  id: StudioPanelId;
  label: string;
  count?: number;
}> = [
    { id: "ruling", label: "Ruling Planets" },
    { id: "planets", label: "KP Planets", count: 9 },
    { id: "cusps", label: "KP Cusps", count: 12 },
  ];

const PLANET_META: Record<
  string,
  {
    glyph: string;
    dotClass: string;
    nightBadge: string;
    dayBadge: string;
  }
> = {
  Sun: {
    glyph: "☉",
    dotClass: "bg-amber-400",
    nightBadge: "border-amber-400/35 bg-amber-500/15 text-amber-300",
    dayBadge: "border-amber-600/30 bg-amber-500/12 text-amber-800",
  },
  Moon: {
    glyph: "☽",
    dotClass: "bg-slate-300",
    nightBadge: "border-slate-300/30 bg-slate-400/15 text-slate-200",
    dayBadge: "border-slate-500/30 bg-slate-500/10 text-slate-700",
  },
  Mars: {
    glyph: "♂",
    dotClass: "bg-rose-500",
    nightBadge: "border-rose-400/35 bg-rose-500/15 text-rose-300",
    dayBadge: "border-rose-600/30 bg-rose-500/10 text-rose-800",
  },
  Mercury: {
    glyph: "☿",
    dotClass: "bg-emerald-400",
    nightBadge: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
    dayBadge: "border-emerald-600/30 bg-emerald-500/10 text-emerald-800",
  },
  Jupiter: {
    glyph: "♃",
    dotClass: "bg-yellow-400",
    nightBadge: "border-yellow-400/35 bg-yellow-500/15 text-yellow-300",
    dayBadge: "border-amber-700/30 bg-amber-500/12 text-amber-900",
  },
  Venus: {
    glyph: "♀",
    dotClass: "bg-pink-400",
    nightBadge: "border-pink-400/35 bg-pink-500/15 text-pink-300",
    dayBadge: "border-pink-600/30 bg-pink-500/10 text-pink-800",
  },
  Saturn: {
    glyph: "♄",
    dotClass: "bg-sky-400",
    nightBadge: "border-sky-400/35 bg-sky-500/15 text-sky-300",
    dayBadge: "border-sky-700/30 bg-sky-500/10 text-sky-800",
  },
  Rahu: {
    glyph: "☊",
    dotClass: "bg-indigo-400",
    nightBadge: "border-indigo-400/35 bg-indigo-500/15 text-indigo-300",
    dayBadge: "border-indigo-600/30 bg-indigo-500/10 text-indigo-800",
  },
  Ketu: {
    glyph: "☋",
    dotClass: "bg-purple-400",
    nightBadge: "border-purple-400/35 bg-purple-500/15 text-purple-300",
    dayBadge: "border-purple-600/30 bg-purple-500/10 text-purple-800",
  },
};

const NAKSHATRA_LORD: Record<string, string> = {
  ashwini: "Ketu",
  bharani: "Venus",
  krittika: "Sun",
  rohini: "Moon",
  mrigashira: "Mars",
  ardra: "Rahu",
  punarvasu: "Jupiter",
  pushya: "Saturn",
  ashlesha: "Mercury",
  magha: "Ketu",
  "purva phalguni": "Venus",
  "uttara phalguni": "Sun",
  uttara: "Sun",
  hasta: "Moon",
  chitra: "Mars",
  swati: "Rahu",
  vishakha: "Jupiter",
  anuradha: "Saturn",
  jyeshtha: "Mercury",
  mula: "Ketu",
  "purva ashadha": "Venus",
  "uttara ashadha": "Sun",
  shravana: "Moon",
  dhanishta: "Mars",
  shatabhisha: "Rahu",
  "purva bhadrapada": "Jupiter",
  "uttara bhadrapada": "Saturn",
  revati: "Mercury",
};

const VARA_FALLBACK: Record<string, { weekday: string; lord: string }> = {
  ravivara: { weekday: "Sunday", lord: "Sun" },
  somavara: { weekday: "Monday", lord: "Moon" },
  mangalavara: { weekday: "Tuesday", lord: "Mars" },
  budhavara: { weekday: "Wednesday", lord: "Mercury" },
  guruvara: { weekday: "Thursday", lord: "Jupiter" },
  shukravara: { weekday: "Friday", lord: "Venus" },
  shanivara: { weekday: "Saturday", lord: "Saturn" },
};

function resolvePlanetOrNakshatraLord(value: string): string {
  if (PLANET_META[value]) return value;
  const mapped = NAKSHATRA_LORD[value.trim().toLowerCase()];
  return mapped ?? value;
}

function getDayLord(
  panchang: Array<{ label: string; value: string; sub?: string }>,
): { weekday: string; lord: string } {
  const vara = panchang.find((item) => item.label.toLowerCase() === "vara");
  if (vara?.sub) {
    const match = vara.sub.match(/^([^(]+)\(([^)]+)\)/);
    if (match) {
      return {
        weekday: match[1].trim(),
        lord: match[2].trim(),
      };
    }
  }
  if (vara?.value) {
    const fallback = VARA_FALLBACK[vara.value.trim().toLowerCase()];
    if (fallback) return fallback;
  }
  return { weekday: "Day", lord: "Sun" };
}

function parseDegreeToDecimal(degree: string): number {
  const match = degree.match(/(\d+)\D+(\d+)/);
  if (!match) return 0;
  const deg = Number(match[1]) || 0;
  const min = Number(match[2]) || 0;
  return deg + min / 60;
}

function shortSign(signName: string): string {
  const idx = signName.indexOf(" (");
  return (idx >= 0 ? signName.slice(0, idx) : signName).trim();
}

export default function KpTab({
  data,
  chartStyle,
  onChartStyleChange,
}: KpTabProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [localChartStyle, setLocalChartStyle] =
    useState<ChartStyle>(chartStyle);
  const activeChartStyle = onChartStyleChange ? chartStyle : localChartStyle;

  const handleStyleSwitch = (next: ChartStyle) => {
    setLocalChartStyle(next);
    onChartStyleChange?.(next);
  };

  const [activePanel, setActivePanel] = useState<StudioPanelId>("ruling");
  const [overridePlanet, setOverridePlanet] = useState<string | null>(null);
  const [selectedHouse, setSelectedHouse] = useState<number | null>(1);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Auto-fetch the user's primary Kundli planet (Running Mahadasha -> Lagna Lord -> first KP planet)
  const autoKundliPlanet = useMemo(() => {
    const maha = data.kundli.vimshottariHighlight.mahadasha;
    if (maha && data.kp.planets.some((p) => p.planet === maha)) {
      return maha;
    }
    const lagnaLord = data.kp.cusps[0]?.signLord;
    if (lagnaLord && data.kp.planets.some((p) => p.planet === lagnaLord)) {
      return lagnaLord;
    }
    return data.kp.planets[0]?.planet ?? "Sun";
  }, [
    data.kundli.vimshottariHighlight.mahadasha,
    data.kp.cusps,
    data.kp.planets,
  ]);

  const selectedPlanet = overridePlanet ?? autoKundliPlanet;

  // Auto-fetch user's Kundli planetary longitudes for the 3D Celestial Globe
  const kundliGlobePlanets = useMemo(() => {
    return data.kp.kpChart.houses.flatMap((h) =>
      h.planets.map((p) => {
        const degInSign = parseDegreeToDecimal(p.degree);
        const longitudeDeg = (p.signNumber - 1) * 30 + degInSign;
        return {
          name: p.name,
          angleRad: (longitudeDeg * Math.PI) / 180,
          house: p.house,
        };
      }),
    );
  }, [data.kp.kpChart.houses]);

  const activeKundliPlacement = useMemo(() => {
    for (const h of data.kp.kpChart.houses) {
      const match = h.planets.find((p) => p.name === selectedPlanet);
      if (match) return match;
    }
    return null;
  }, [data.kp.kpChart.houses, selectedPlanet]);

  const activeSubLord = useMemo(() => {
    const row =
      data.kp.planets.find((p) => p.planet === selectedPlanet) ??
      data.kp.planets[0];
    return row?.subLord ?? "Rahu";
  }, [data.kp.planets, selectedPlanet]);

  const enrichedPlanets = useMemo(() => {
    const chartPlanets = data.kp.kpChart.houses.flatMap((h) => h.planets);
    return data.kp.planets.map((row) => {
      const chartMatch = chartPlanets.find(
        (p) => p.name.toLowerCase() === row.planet.toLowerCase(),
      );
      const tableMatch = data.kundli.planetsTable.find((p) =>
        p.planet.toLowerCase().startsWith(row.planet.toLowerCase()),
      );
      return {
        planet: row.planet,
        cusp: chartMatch?.house ?? tableMatch?.house ?? null,
        sign: shortSign(chartMatch?.signName ?? tableMatch?.sign ?? "—"),
        signLord: row.signLord,
        star: tableMatch?.nakshatra ?? "—",
        starLord: row.starLord,
        subLord: row.subLord,
      };
    });
  }, [data.kp.planets, data.kp.kpChart.houses, data.kundli.planetsTable]);

  const enrichedCusps = useMemo(() => {
    return data.kp.cusps.map((row) => {
      const houseMatch = data.kp.kpChart.houses.find(
        (h) => h.house === row.house,
      );
      const isPlanetStar = Boolean(PLANET_META[row.starLord]);
      return {
        house: row.house,
        degree: row.degree,
        sign: shortSign(houseMatch?.signName ?? "—"),
        signLord: row.signLord,
        star: isPlanetStar ? "—" : row.starLord,
        starLord: resolvePlanetOrNakshatraLord(row.starLord),
        subLord: row.subLord,
      };
    });
  }, [data.kp.cusps, data.kp.kpChart.houses]);

  const ruling = useMemo(() => {
    const moonRow =
      data.kp.planets.find((p) => p.planet === "Moon") ?? data.kp.planets[0];
    const lagnaCusp = data.kp.cusps[0];
    const lagnaStarLord = lagnaCusp
      ? resolvePlanetOrNakshatraLord(lagnaCusp.starLord)
      : "—";
    const dayLord = getDayLord(data.basic.panchang);

    const uniquePlanets = Array.from(
      new Set(
        [
          dayLord.lord,
          moonRow?.signLord,
          moonRow?.starLord,
          moonRow?.subLord,
          lagnaCusp?.signLord,
          lagnaStarLord,
          lagnaCusp?.subLord,
        ].filter((p): p is string => Boolean(p && PLANET_META[p])),
      ),
    );

    return {
      moonRow,
      lagnaCusp,
      lagnaStarLord,
      dayLord,
      uniquePlanets,
    };
  }, [data.kp.planets, data.kp.cusps, data.basic.panchang]);

  const handlePanelKeyDown = (idx: number, key: string) => {
    let nextIdx = idx;
    if (key === "ArrowRight") nextIdx = (idx + 1) % STUDIO_PANELS.length;
    else if (key === "ArrowLeft") {
      nextIdx = (idx - 1 + STUDIO_PANELS.length) % STUDIO_PANELS.length;
    } else if (key === "Home") nextIdx = 0;
    else if (key === "End") nextIdx = STUDIO_PANELS.length - 1;
    else return;

    const next = STUDIO_PANELS[nextIdx];
    setActivePanel(next.id);
    tabRefs.current[nextIdx]?.focus();
  };

  const focusPlanet = (name: string) => {
    if (PLANET_META[name]) setOverridePlanet(name);
  };

  const accentText = isNight ? "text-gold" : "text-brown";
  const accentBg = isNight ? "bg-gold" : "bg-brown";
  const accentPill = isNight
    ? "border-gold/45 bg-gold/15 text-gold"
    : "border-brown/35 bg-brown/10 text-brown";
  const ruleClass = isNight ? "border-white/12" : "border-[#DDD3C3]";
  const divideClass = isNight ? "divide-white/10" : "divide-[#E5DDD0]";
  const surfaceTint = isNight ? "bg-white/[0.03]" : "bg-[#FAF7F2]/85";
  const tiltGlowPrimary = isNight ? "#FACC15" : "#B45309";
  const tiltGlowSecondary = isNight ? "#F59E0B" : "#7C4D2B";
  const shineColors = isNight
    ? ["#FACC15", "#F59E0B", "#FDE047"]
    : ["#B45309", "#7C4D2B", "#D97706"];

  return (
    <div className="space-y-10 sm:space-y-14">
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ================================================================= */}
        {/* LEFT STICKY STUDIO: BHAV CHALIT CHART                             */}
        {/* ================================================================= */}
        <BlurFade
          delay={0.02}
          direction="up"
          className="lg:sticky lg:top-33 lg:col-span-5"
        >
          <section
            aria-labelledby="kp-studio-chart-heading"
            className={`relative overflow-hidden rounded-xl border shadow-sm ${ruleClass} ${isNight
                ? "bg-linear-to-b from-[#16110B] via-[#0F0C08] to-[#140F0A]"
                : "bg-linear-to-b from-[#FAF7F2] via-white to-[#F6EFE4]"
              }`}
          >
            <ShineBorder
              borderWidth={1.25}
              duration={16}
              shineColor={shineColors}
            />
            <Suspense fallback={null}>
              <Floating3DParticles
                quantity={45}
                color={isNight ? "#FACC15" : "#9A5B1F"}
                size={2.2}
                opacity={isNight ? 0.25 : 0.22}
                drift={0.25}
                depth={0.55}
              />
            </Suspense>
            {!isNight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-amber-300/20 blur-3xl"
              />
            )}

            <div className="relative z-10 p-5 sm:p-6">
              {/* Studio Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${ruleClass}`}
              >
                <div>
                  <AnimatedShinyText
                    className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${accentText}`}
                  >
                    Krishnamurti Paddhati
                  </AnimatedShinyText>
                  <h2
                    id="kp-studio-chart-heading"
                    className="mt-0.5 font-heading text-xl font-bold text-(--tone-text)"
                  >
                    Bhav Chalit Chart
                  </h2>
                </div>

                <div
                  role="group"
                  aria-label="Chart tradition"
                  className={`inline-flex rounded-lg border p-0.5 text-xs ${ruleClass} ${surfaceTint}`}
                >
                  {(
                    [
                      { id: "north", label: "North" },
                      { id: "south", label: "South" },
                    ] as const
                  ).map((opt) => {
                    const active = activeChartStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleStyleSwitch(opt.id)}
                        className={`relative min-h-7 rounded-md px-2.5 transition-colors ${active
                            ? isNight
                              ? "font-semibold text-black"
                              : "font-semibold text-white"
                            : "text-(--tone-body) hover:text-(--tone-text)"
                          }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="kp-studio-tradition"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }
                            }
                            className={`absolute inset-0 rounded-md ${accentBg}`}
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="py-5">
                <KundliChart
                  houses={data.kp.kpChart.houses}
                  lagnaSignNumber={data.kp.kpChart.lagnaSignNumber}
                  style={activeChartStyle}
                  size="md"
                  selectedHouse={selectedHouse}
                  onHouseSelect={(h) => setSelectedHouse(h.house)}
                  showStyleToggle={false}
                  title="Bhav Chalit Chart"
                  ariaLabel="Bhav Chalit chart"
                />
              </div>
            </div>
          </section>
        </BlurFade>

        {/* =================================================================== */}
        {/* RIGHT WORKSPACE: TABBED EXPLORER FOR RULING / PLANETS / CUSPS       */}
        {/* =================================================================== */}
        <div className="space-y-5 lg:col-span-7">
          {/* Segmented Tab Rail */}
          <div
            role="tablist"
            aria-label="KP Astrology sections"
            className={`flex flex-wrap items-center gap-1.5 rounded-2xl border p-1.5 ${ruleClass} ${surfaceTint}`}
          >
            {STUDIO_PANELS.map((panel, idx) => {
              const isActive = activePanel === panel.id;
              return (
                <button
                  key={panel.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`kp-studio-tab-${panel.id}`}
                  aria-selected={isActive}
                  aria-controls={`kp-studio-panel-${panel.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActivePanel(panel.id)}
                  onKeyDown={(e) => handlePanelKeyDown(idx, e.key)}
                  className={`relative flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm transition-colors ${isActive
                      ? isNight
                        ? "font-semibold text-black"
                        : "font-semibold text-white"
                      : "font-medium text-(--tone-body) hover:text-(--tone-text)"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="kp-studio-tab"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                      className={`absolute inset-0 rounded-xl ${accentBg}`}
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {panel.label}
                  </span>
                  {panel.count !== undefined && (
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${isActive
                          ? isNight
                            ? "bg-black/15 text-black"
                            : "bg-white/20 text-white"
                          : isNight
                            ? "bg-white/10 text-(--tone-body)"
                            : "bg-black/6 text-(--tone-body)"
                        }`}
                    >
                      {panel.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <AnimatePresence mode="wait">
            {/* --------------------------------------------------------------- */}
            {/* PANEL 1: RULING PLANETS                                         */}
            {/* --------------------------------------------------------------- */}
            {activePanel === "ruling" && (
              <motion.section
                key="ruling"
                role="tabpanel"
                id="kp-studio-panel-ruling"
                aria-labelledby="kp-studio-tab-ruling"
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className="space-y-5"
              >
                {/* Day Lord + Active Ruling Planets Tilt Card */}
                <TiltGlowCard
                  as="div"
                  maxTilt={5}
                  padding="md"
                  glowColor={tiltGlowPrimary}
                  accentColor={tiltGlowSecondary}
                >
                  <BorderBeam
                    size={105}
                    duration={9}
                    colorFrom={shineColors[0]}
                    colorTo={shineColors[1]}
                    borderWidth={1.5}
                  />

                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-2xl ${accentPill}`}
                      >
                        {PLANET_META[ruling.dayLord.lord]?.glyph ?? "✦"}
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-(--tone-body) uppercase">
                          Day Lord · Vara
                        </span>
                        <p className="mt-0.5 font-heading text-2xl font-bold text-(--tone-text)">
                          {ruling.dayLord.lord}
                        </p>
                        <p className="text-xs text-(--tone-body)">
                          {ruling.dayLord.weekday}
                        </p>
                      </div>
                    </div>

                    <div className="sm:max-w-xs sm:text-right">
                      <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                        Active Ruling Planets
                      </p>
                      <div className="flex flex-wrap gap-1.5 sm:justify-end">
                        {ruling.uniquePlanets.map((planet) => {
                          const isSelected = selectedPlanet === planet;
                          return (
                            <button
                              key={planet}
                              type="button"
                              onClick={() => focusPlanet(planet)}
                              aria-pressed={isSelected}
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-transform hover:-translate-y-0.5 ${isSelected
                                  ? isNight
                                    ? "border-gold bg-gold text-black"
                                    : "border-brown bg-brown text-white"
                                  : accentPill
                                }`}
                            >
                              <span>{PLANET_META[planet]?.glyph}</span>
                              <span>{planet}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </TiltGlowCard>

                {/* Moon & Ascendant Ruling Matrix */}
                <div
                  className={`relative overflow-hidden rounded-2xl border bg-(--tone-card) shadow-sm ${ruleClass}`}
                >
                  <ShineBorder
                    borderWidth={1.25}
                    duration={15}
                    shineColor={shineColors}
                  />

                  <div className={`divide-y ${divideClass}`}>
                    {ruling.moonRow && (
                      <div className="grid items-center gap-4 p-5 sm:grid-cols-12">
                        <div className="flex items-center gap-3 sm:col-span-4">
                          <span
                            aria-hidden="true"
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border text-lg ${isNight
                                ? PLANET_META.Moon.nightBadge
                                : PLANET_META.Moon.dayBadge
                              }`}
                          >
                            ☽
                          </span>
                          <div>
                            <p className="font-heading text-lg font-bold text-(--tone-text)">
                              Moon
                            </p>
                            <p className="text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Mo · Janma Rashi
                            </p>
                          </div>
                        </div>

                        <dl className="grid grid-cols-3 gap-2.5 sm:col-span-8">
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.moonRow.signLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${ruleClass} ${surfaceTint} hover:border-(--tone-text)/30`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Sign Lord
                            </dt>
                            <dd className="mt-1 text-sm font-semibold text-(--tone-text)">
                              {ruling.moonRow.signLord}
                            </dd>
                          </button>
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.moonRow.starLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${ruleClass} ${surfaceTint} hover:border-(--tone-text)/30`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Star Lord
                            </dt>
                            <dd className="mt-1 text-sm font-semibold text-(--tone-text)">
                              {ruling.moonRow.starLord}
                            </dd>
                          </button>
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.moonRow.subLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-transform hover:-translate-y-0.5 ${accentPill}`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider uppercase opacity-80">
                              Sub Lord
                            </dt>
                            <dd className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                              <span>
                                {PLANET_META[ruling.moonRow.subLord]?.glyph}
                              </span>
                              <span>{ruling.moonRow.subLord}</span>
                            </dd>
                          </button>
                        </dl>
                      </div>
                    )}

                    {ruling.lagnaCusp && (
                      <div className="grid items-center gap-4 p-5 sm:grid-cols-12">
                        <div className="flex items-center gap-3 sm:col-span-4">
                          <span
                            aria-hidden="true"
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border font-heading text-xs font-bold tracking-wider uppercase ${accentPill}`}
                          >
                            Asc
                          </span>
                          <div>
                            <p className="font-heading text-lg font-bold text-(--tone-text)">
                              Ascendant
                            </p>
                            <p className="text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Asc · Lagna Cusp
                            </p>
                          </div>
                        </div>

                        <dl className="grid grid-cols-3 gap-2.5 sm:col-span-8">
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.lagnaCusp.signLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${ruleClass} ${surfaceTint} hover:border-(--tone-text)/30`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Sign Lord
                            </dt>
                            <dd className="mt-1 text-sm font-semibold text-(--tone-text)">
                              {ruling.lagnaCusp.signLord}
                            </dd>
                          </button>
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.lagnaStarLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${ruleClass} ${surfaceTint} hover:border-(--tone-text)/30`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                              Star Lord
                            </dt>
                            <dd className="mt-1 text-sm font-semibold text-(--tone-text)">
                              {ruling.lagnaStarLord}
                            </dd>
                          </button>
                          <button
                            type="button"
                            onClick={() => focusPlanet(ruling.lagnaCusp.subLord)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-transform hover:-translate-y-0.5 ${accentPill}`}
                          >
                            <dt className="text-[10px] font-semibold tracking-wider uppercase opacity-80">
                              Sub Lord
                            </dt>
                            <dd className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                              <span>
                                {PLANET_META[ruling.lagnaCusp.subLord]?.glyph}
                              </span>
                              <span>{ruling.lagnaCusp.subLord}</span>
                            </dd>
                          </button>
                        </dl>
                      </div>
                    )}
                  </div>
                </div>
              </motion.section>
            )}

            {/* --------------------------------------------------------------- */}
            {/* PANEL 2: KP PLANETS (7 COLUMNS)                                 */}
            {/* --------------------------------------------------------------- */}
            {activePanel === "planets" && (
              <motion.section
                key="planets"
                role="tabpanel"
                id="kp-studio-panel-planets"
                aria-labelledby="kp-studio-tab-planets"
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className={`relative overflow-hidden rounded-2xl border bg-(--tone-card) shadow-sm ${ruleClass}`}
              >
                <ShineBorder
                  borderWidth={1.25}
                  duration={16}
                  shineColor={shineColors}
                />

                <div
                  tabIndex={0}
                  role="region"
                  aria-label="KP Planets"
                  className="w-full overflow-x-auto"
                >
                  <table className="w-full min-w-165 border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">
                      KP Planets showing Cusp, Sign, Sign Lord, Star, Star Lord,
                      and Sub Lord
                    </caption>
                    <thead>
                      <tr className="border-b border-(--tone-border) bg-(--tone-surface)">
                        <th
                          scope="col"
                          className="sticky left-0 z-10 bg-(--tone-surface) px-3.5 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)]"
                        >
                          Planet
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Cusp
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sign
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sign Lord
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Star
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Star Lord
                        </th>
                        <th
                          scope="col"
                          className="px-3.5 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sub Lord
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-(--tone-border)/70 bg-(--tone-card)">
                      {enrichedPlanets.map((row) => {
                        const meta = PLANET_META[row.planet];
                        const isSelected = selectedPlanet === row.planet;
                        const badgeTone = isNight
                          ? (meta?.nightBadge ?? accentPill)
                          : (meta?.dayBadge ?? accentPill);

                        return (
                          <tr
                            key={row.planet}
                            onClick={() => focusPlanet(row.planet)}
                            className={`cursor-pointer transition-colors ${isSelected
                                ? isNight
                                  ? "bg-gold/10"
                                  : "bg-brown/8"
                                : "hover:bg-(--tone-surface)/60"
                              }`}
                          >
                            <th
                              scope="row"
                              className={`sticky left-0 z-10 px-3.5 py-3 text-left font-semibold text-(--tone-text) shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)] ${isSelected
                                  ? isNight
                                    ? "bg-[#221B0F]"
                                    : "bg-[#F3ECE2]"
                                  : "bg-(--tone-card)"
                                }`}
                            >
                              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                <span
                                  aria-hidden="true"
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs ${badgeTone}`}
                                >
                                  {meta?.glyph ?? "✦"}
                                </span>
                                <span>{row.planet}</span>
                              </span>
                            </th>
                            <td className="px-3 py-3 font-semibold tabular-nums whitespace-nowrap text-(--tone-text)">
                              {row.cusp !== null ? row.cusp : "—"}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-text)">
                              {row.sign}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-body)">
                              {row.signLord}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-text)">
                              {row.star}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-body)">
                              {row.starLord}
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accentPill}`}
                              >
                                {row.subLord}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.section>
            )}

            {/* --------------------------------------------------------------- */}
            {/* PANEL 3: KP CUSPS (7 COLUMNS)                                   */}
            {/* --------------------------------------------------------------- */}
            {activePanel === "cusps" && (
              <motion.section
                key="cusps"
                role="tabpanel"
                id="kp-studio-panel-cusps"
                aria-labelledby="kp-studio-tab-cusps"
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className={`relative overflow-hidden rounded-2xl border bg-(--tone-card) shadow-sm ${ruleClass}`}
              >
                <ShineBorder
                  borderWidth={1.25}
                  duration={16}
                  shineColor={shineColors}
                />

                <div
                  tabIndex={0}
                  role="region"
                  aria-label="KP Cusps"
                  className="w-full overflow-x-auto"
                >
                  <table className="w-full min-w-165 border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">
                      KP Cusps showing Degree, Sign, Sign Lord, Star, Star Lord,
                      and Sub Lord
                    </caption>
                    <thead>
                      <tr className="border-b border-(--tone-border) bg-(--tone-surface)">
                        <th
                          scope="col"
                          className="sticky left-0 z-10 bg-(--tone-surface) px-3.5 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)]"
                        >
                          Cusp
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Degree
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sign
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sign Lord
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Star
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Star Lord
                        </th>
                        <th
                          scope="col"
                          className="px-3.5 py-3 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase"
                        >
                          Sub Lord
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-(--tone-border)/70 bg-(--tone-card)">
                      {enrichedCusps.map((row) => {
                        const isSelectedHouse = selectedHouse === row.house;
                        return (
                          <tr
                            key={row.house}
                            onClick={() => {
                              setSelectedHouse(row.house);
                              focusPlanet(row.subLord);
                            }}
                            className={`cursor-pointer transition-colors ${isSelectedHouse
                                ? isNight
                                  ? "bg-gold/10"
                                  : "bg-brown/8"
                                : "hover:bg-(--tone-surface)/60"
                              }`}
                          >
                            <th
                              scope="row"
                              className={`sticky left-0 z-10 px-3.5 py-3 text-left font-semibold text-(--tone-text) shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)] ${isSelectedHouse
                                  ? isNight
                                    ? "bg-[#221B0F]"
                                    : "bg-[#F3ECE2]"
                                  : "bg-(--tone-card)"
                                }`}
                            >
                              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                <span
                                  className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold tabular-nums ${ruleClass} ${surfaceTint} ${accentText}`}
                                >
                                  {String(row.house).padStart(2, "0")}
                                </span>
                                <span>House {row.house}</span>
                              </span>
                            </th>
                            <td className="px-3 py-3 tabular-nums whitespace-nowrap text-(--tone-text)">
                              {row.degree}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-text)">
                              {row.sign}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-body)">
                              {row.signLord}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-text)">
                              {row.star}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-(--tone-body)">
                              {row.starLord}
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accentPill}`}
                              >
                                {row.subLord}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* =================================================================== */}
      {/* FULL-SCREEN BOTTOM 3D UNIVERSE SOLAR SYSTEM STAGE                   */}
      {/* =================================================================== */}
      <BlurFade delay={0.12} direction="up">
        <section
          aria-label="Full-screen 3D Solar System Universe"
          className={`relative left-1/2 h-[74vh] min-h-125 max-h-195 w-screen -translate-x-1/2 overflow-hidden border-y ${ruleClass} bg-radial from-[#0E162B] via-[#060913] to-[#020308]`}
        >
          {/* Deep-Space Nebula Ambient Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-105 w-105 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-16 h-80 w-80 rounded-full bg-indigo-900/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-violet-700/18 blur-3xl"
          />

          {/* Interactive 3D Solar System Universe (auto-synced with user's Kundli) */}
          <Suspense
            fallback={
              <Loader
                variant="section"
                size="sm"
                label="Loading 3D Solar System Universe…"
                className="h-full"
              />
            }
          >
            <CelestialGlobe3D
              isNight={isNight}
              selectedPlanet={selectedPlanet}
              subLordPlanet={activeSubLord}
              planets={kundliGlobePlanets}
              onSelectPlanet={focusPlanet}
              className="h-full w-full"
            />
          </Suspense>

          {/* Overlay HUD (pointer-events-none wrapper so dragging works across entire stage) */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-8">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-3">
              <div className="pointer-events-auto rounded-2xl border border-white/15 bg-black/55 px-4 py-3 text-[#FAF7F2] shadow-sm backdrop-blur-md">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-300 uppercase">
                  {data.summary.name}&apos;s Kundli ·{" "}
                  {overridePlanet ? "Selected Graha" : "Active Dasha Lord"}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-xl text-gold">
                    {PLANET_META[selectedPlanet]?.glyph ?? "✦"}
                  </span>
                  <span className="font-heading text-lg font-bold text-white">
                    {selectedPlanet}
                  </span>
                  <span className="text-xs text-slate-300">
                    Sub-Lord:{" "}
                    <strong className="text-gold">{activeSubLord}</strong>
                  </span>
                </div>
                {activeKundliPlacement && (
                  <p className="mt-1 text-[11px] tabular-nums text-slate-300">
                    House {activeKundliPlacement.house} ·{" "}
                    {activeKundliPlacement.signName} ·{" "}
                    {activeKundliPlacement.degree}
                  </p>
                )}
              </div>

              <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-[11px] font-medium text-slate-200 shadow-sm backdrop-blur-md">
                Drag to orbit · Click a planet
              </span>
            </div>
          </div>
        </section>
      </BlurFade>
    </div>
  );
}
