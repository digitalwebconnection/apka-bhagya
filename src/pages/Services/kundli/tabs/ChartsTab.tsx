import { useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  LayoutGrid,
  Maximize2,
  Search,
  Sparkles,
  Table2,
  X,
} from "lucide-react";
import AnimatedShinyText from "../../../../components/ui/AnimatedShinyText";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import DotPattern from "../../../../components/ui/DotPattern";
import MagicCard from "../../../../components/ui/MagicCard";
import NumberTicker from "../../../../components/ui/NumberTicker";
import SegmentedControl, {
  type SegmentedOption,
} from "../../../../components/ui/SegmentedControl";
import ShineBorder from "../../../../components/ui/ShineBorder";
import { useTheme } from "../../../../hooks/useTheme";
import ChartModal from "../components/ChartModal";
import ChartSvg from "../components/ChartSvg";
import KundliChart from "../components/KundliChart";
import PlanetBadge from "../components/PlanetBadge";
import VargaChartSvg from "../components/VargaChartSvg";
import {
  HOUSE_MEANINGS,
  downloadSvgAsPng,
  getPlanetDignity,
  type PlanetDignity,
} from "../components/kundliChartUtils";
import type {
  ChartHouseData,
  ChartPlanetItem,
  ChartStyle,
  MockKundliResult,
  VargaCategory,
  VargaChartItem,
} from "../types/kundli";

interface ChartsTabProps {
  data: MockKundliResult;
  chartStyle: ChartStyle;
  onChartStyleChange: (style: ChartStyle) => void;
}

type ViewMode = "gallery" | "compare" | "matrix";
type FilterCategory = VargaCategory | "Core";

const CATEGORIES: FilterCategory[] = [
  "All",
  "Core",
  "Wealth",
  "Marriage",
  "Career",
  "Children",
  "Health",
];

const CORE_VARGA_IDS = new Set(["D1", "D9", "D10", "Moon", "Sun"]);

const PLANET_LIST: Array<{
  id: ChartPlanetItem["id"];
  name: string;
  glyph: string;
}> = [
  { id: "Su", name: "Sun", glyph: "☉" },
  { id: "Mo", name: "Moon", glyph: "☽" },
  { id: "Ma", name: "Mars", glyph: "♂" },
  { id: "Me", name: "Mercury", glyph: "☿" },
  { id: "Ju", name: "Jupiter", glyph: "♃" },
  { id: "Ve", name: "Venus", glyph: "♀" },
  { id: "Sa", name: "Saturn", glyph: "♄" },
  { id: "Ra", name: "Rahu", glyph: "☊" },
  { id: "Ke", name: "Ketu", glyph: "☋" },
];

const SIGN_SHORT_3: Record<number, string> = {
  1: "Ari",
  2: "Tau",
  3: "Gem",
  4: "Can",
  5: "Leo",
  6: "Vir",
  7: "Lib",
  8: "Sco",
  9: "Sag",
  10: "Cap",
  11: "Aqu",
  12: "Pis",
};

const SIGN_SANSKRIT_SHORT: Record<number, string> = {
  1: "Mesha",
  2: "Vrishabha",
  3: "Mithuna",
  4: "Karka",
  5: "Simha",
  6: "Kanya",
  7: "Tula",
  8: "Vrishchika",
  9: "Dhanu",
  10: "Makara",
  11: "Kumbha",
  12: "Meena",
};

const COMPARE_PRESETS: Array<{ label: string; left: string; right: string }> = [
  { label: "D1 vs D9", left: "D1", right: "D9" },
  { label: "D1 vs D10", left: "D1", right: "D10" },
  { label: "D1 vs D2", left: "D1", right: "D2" },
  { label: "D1 vs D7", left: "D1", right: "D7" },
  { label: "D1 vs Moon", left: "D1", right: "Moon" },
];

const VIEW_OPTIONS: SegmentedOption<ViewMode>[] = [
  { value: "gallery", label: "Gallery", icon: <LayoutGrid /> },
  { value: "compare", label: "Compare", icon: <Columns2 /> },
  { value: "matrix", label: "Matrix", icon: <Table2 /> },
];

const TRADITION_OPTIONS: SegmentedOption<ChartStyle>[] = [
  { value: "north", label: "North Indian" },
  { value: "south", label: "South Indian" },
];

function buildPlanetMap(
  houses: ChartHouseData[],
): Map<ChartPlanetItem["id"], ChartPlanetItem> {
  const map = new Map<ChartPlanetItem["id"], ChartPlanetItem>();
  for (const h of houses) {
    for (const p of h.planets) {
      map.set(p.id, p);
    }
  }
  return map;
}

function getDignityTextClass(dignity: PlanetDignity, isNight: boolean): string {
  if (dignity === "Exalted") {
    return isNight ? "text-emerald-400" : "text-emerald-700";
  }
  if (dignity === "Debilitated") {
    return isNight ? "text-rose-400" : "text-rose-700";
  }
  if (dignity === "Own") {
    return isNight ? "text-amber-300" : "text-amber-700";
  }
  return "text-(--tone-text)";
}

export default function ChartsTab({
  data,
  chartStyle,
  onChartStyleChange,
}: ChartsTabProps) {
  const { isNight } = useTheme();
  const vargas = data.charts.vargas;

  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [category, setCategory] = useState<FilterCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [compareLeftId, setCompareLeftId] = useState<string>(
    () => vargas.find((v) => v.id === "D1")?.id ?? vargas[0]?.id ?? "",
  );
  const [compareRightId, setCompareRightId] = useState<string>(
    () => vargas.find((v) => v.id === "D9")?.id ?? vargas[1]?.id ?? vargas[0]?.id ?? "",
  );
  const [comparePlanetId, setComparePlanetId] =
    useState<ChartPlanetItem["id"] | null>(null);
  const [compareLeftHouse, setCompareLeftHouse] = useState<number | null>(null);
  const [compareRightHouse, setCompareRightHouse] = useState<number | null>(null);

  const [modalVargaId, setModalVargaId] = useState<string | null>(null);
  const [modalSelectedHouse, setModalSelectedHouse] = useState<number>(1);
  const [modalHoveredHouse, setModalHoveredHouse] = useState<number | null>(null);
  const modalSvgRef = useRef<SVGSVGElement | null>(null);

  // Theme tokens matching AshtakvargaTab & KpTab
  const accentText = isNight ? "text-gold" : "text-brown";
  const ruleClass = isNight ? "border-white/12" : "border-[#DDD3C3]";
  const surfaceTint = isNight ? "bg-white/[0.03]" : "bg-[#FAF7F2]/90";
  const shineColors = isNight
    ? ["#FACC15", "#F59E0B", "#FDE047"]
    : ["#B45309", "#7C4D2B", "#D97706"];

  // Derived Jyotish analytics
  const analytics = useMemo(() => {
    const d1Chart = vargas.find((v) => v.id === "D1") ?? vargas[0] ?? null;
    const d9Chart = vargas.find((v) => v.id === "D9") ?? null;

    const d1Planets = buildPlanetMap(
      d1Chart?.houses ?? data.kundli.lagnaChart.houses,
    );
    const d9Planets = buildPlanetMap(
      d9Chart?.houses ?? data.kundli.navamsaChart.houses,
    );

    const d1SignByPlanet = new Map<ChartPlanetItem["id"], number>();
    for (const [id, planet] of d1Planets) {
      d1SignByPlanet.set(id, planet.signNumber);
    }

    const vargottamaIds = new Set<ChartPlanetItem["id"]>();
    const vargottamaNames: string[] = [];
    for (const [id, d1Planet] of d1Planets) {
      const d9Planet = d9Planets.get(id);
      if (d9Planet && d9Planet.signNumber === d1Planet.signNumber) {
        vargottamaIds.add(id);
        vargottamaNames.push(d1Planet.name);
      }
    }

    const counts: Record<FilterCategory, number> = {
      All: vargas.length,
      Core: vargas.filter((v) => CORE_VARGA_IDS.has(v.id)).length,
      Wealth: vargas.filter((v) => v.category === "Wealth").length,
      Marriage: vargas.filter((v) => v.category === "Marriage").length,
      Career: vargas.filter((v) => v.category === "Career").length,
      Children: vargas.filter((v) => v.category === "Children").length,
      Health: vargas.filter((v) => v.category === "Health").length,
    };

    return {
      d1Chart,
      d9Chart,
      d1SignByPlanet,
      vargottamaIds,
      vargottamaNames,
      counts,
    };
  }, [vargas, data.kundli.lagnaChart.houses, data.kundli.navamsaChart.houses]);

  // Filtered vargas for Gallery & Matrix
  const filteredVargas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vargas.filter((v) => {
      const matchesCat =
        category === "All"
          ? true
          : category === "Core"
            ? CORE_VARGA_IDS.has(v.id)
            : v.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      const lagnaSanskrit = SIGN_SANSKRIT_SHORT[v.lagnaSignNumber] ?? "";
      const lagnaEng = SIGN_SHORT_3[v.lagnaSignNumber] ?? "";
      return (
        v.name.toLowerCase().includes(q) ||
        v.shortCode.toLowerCase().includes(q) ||
        v.represents.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        lagnaSanskrit.toLowerCase().includes(q) ||
        lagnaEng.toLowerCase().includes(q)
      );
    });
  }, [vargas, category, searchQuery]);

  // Compare workbench derived state
  const compareLeft = useMemo(
    () => vargas.find((v) => v.id === compareLeftId) ?? vargas[0] ?? null,
    [vargas, compareLeftId],
  );
  const compareRight = useMemo(
    () => vargas.find((v) => v.id === compareRightId) ?? vargas[1] ?? vargas[0] ?? null,
    [vargas, compareRightId],
  );

  const compareLeftPlanets = useMemo(
    () => (compareLeft ? buildPlanetMap(compareLeft.houses) : new Map()),
    [compareLeft],
  );
  const compareRightPlanets = useMemo(
    () => (compareRight ? buildPlanetMap(compareRight.houses) : new Map()),
    [compareRight],
  );

  const effectiveLeftHouse = comparePlanetId
    ? (compareLeftPlanets.get(comparePlanetId)?.house ?? null)
    : compareLeftHouse;
  const effectiveRightHouse = comparePlanetId
    ? (compareRightPlanets.get(comparePlanetId)?.house ?? null)
    : compareRightHouse;

  // Modal derived state
  const modalIndex = modalVargaId
    ? vargas.findIndex((v) => v.id === modalVargaId)
    : -1;
  const modalVarga = modalIndex >= 0 ? vargas[modalIndex] : null;
  const activeModalHouse = modalHoveredHouse ?? modalSelectedHouse;
  const activeModalHouseObj = modalVarga
    ? (modalVarga.houses.find((h) => h.house === activeModalHouse) ??
      modalVarga.houses[0])
    : null;
  const activeModalHouseMeaning = HOUSE_MEANINGS[activeModalHouse] ?? HOUSE_MEANINGS[1];

  const modalPlanetRows = useMemo(() => {
    if (!modalVarga) return [];
    const planetMap = buildPlanetMap(modalVarga.houses);
    return PLANET_LIST.map((meta) => {
      const p = planetMap.get(meta.id);
      if (!p) return null;
      const dignity = getPlanetDignity(p.id, p.signNumber);
      const matchesD1 =
        modalVarga.id !== "D1" &&
        analytics.d1SignByPlanet.get(p.id) === p.signNumber;
      return {
        planet: p,
        glyph: meta.glyph,
        dignity,
        matchesD1,
      };
    }).filter((row): row is NonNullable<typeof row> => Boolean(row));
  }, [modalVarga, analytics.d1SignByPlanet]);

  const openInspector = (varga: VargaChartItem) => {
    setModalVargaId(varga.id);
    setModalSelectedHouse(1);
    setModalHoveredHouse(null);
  };

  const openComparisonWith = (targetVarga: VargaChartItem) => {
    const d1Id = analytics.d1Chart?.id ?? vargas[0]?.id ?? targetVarga.id;
    const d9Id = analytics.d9Chart?.id ?? vargas[1]?.id ?? d1Id;
    setCompareLeftId(d1Id);
    setCompareRightId(targetVarga.id === d1Id ? d9Id : targetVarga.id);
    setComparePlanetId(null);
    setCompareLeftHouse(null);
    setCompareRightHouse(null);
    setModalVargaId(null);
    setViewMode("compare");
  };

  const switchModalVarga = (targetIdx: number) => {
    if (vargas.length === 0) return;
    const wrapped = (targetIdx + vargas.length) % vargas.length;
    const next = vargas[wrapped];
    if (next) openInspector(next);
  };

  const handleSwapCompare = () => {
    setCompareLeftId(compareRightId);
    setCompareRightId(compareLeftId);
    setCompareLeftHouse(compareRightHouse);
    setCompareRightHouse(compareLeftHouse);
  };

  const handleToggleComparePlanet = (id: ChartPlanetItem["id"]) => {
    setComparePlanetId((prev) => (prev === id ? null : id));
  };

  if (vargas.length === 0) {
    return (
      <div
        className={`rounded-2xl border p-8 text-center ${ruleClass} ${surfaceTint}`}
      >
        <p className="font-heading text-lg font-semibold text-(--tone-text)">
          No Divisional Charts Available
        </p>
        <p className="mt-1 text-sm text-(--tone-body)">
          Generate a Kundli report to explore Varga divisional layouts.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="charts-section-heading" className="relative py-2">
        {/* Editorial Section Header with Subtle DotPattern */}
        <div
          className={`relative mb-6 overflow-hidden border-b pb-5 ${ruleClass}`}
        >
          <DotPattern
            width={20}
            height={20}
            cr={1}
            className={`mask-[radial-gradient(ellipse_at_top_right,black,transparent_72%)] ${
              isNight ? "text-gold/18" : "text-brown/18"
            }`}
          />

          <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <AnimatedShinyText
                className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${accentText}`}
              >
                Shodashvarga · Divisional Atlas
              </AnimatedShinyText>
              <h2
                id="charts-section-heading"
                className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl"
              >
                Divisional Charts
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-(--tone-body)">
                Explore all {vargas.length} Vedic Varga divisions, compare charts
                side-by-side against Lagna (D1), and scan the Shodashvarga matrix.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Total Charts Ticker Chip */}
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${ruleClass} ${surfaceTint}`}
              >
                <span className="text-(--tone-body)">Total</span>
                <NumberTicker
                  value={vargas.length}
                  className={`font-semibold ${accentText}`}
                />
                <span className="text-(--tone-body)">Charts</span>
              </div>

              {/* Vargottama Highlight Chip */}
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${ruleClass} ${surfaceTint}`}
              >
                <Sparkles
                  className={`h-3.5 w-3.5 ${accentText}`}
                  aria-hidden="true"
                />
                <span className="text-(--tone-body)">Vargottama:</span>
                <span className="font-semibold text-(--tone-text)">
                  {analytics.vargottamaNames.length > 0
                    ? analytics.vargottamaNames.join(", ")
                    : "None"}
                </span>
              </div>

              {/* North / South Chart Tradition Switcher */}
              <SegmentedControl<ChartStyle>
                options={TRADITION_OPTIONS}
                value={chartStyle}
                onChange={onChartStyleChange}
                ariaLabel="Divisional chart tradition"
                isNight={isNight}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* Command Bar: View Switcher + Search */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SegmentedControl<ViewMode>
            options={VIEW_OPTIONS}
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="Charts workspace mode"
            isNight={isNight}
            idPrefix="charts-view"
          />

          {viewMode !== "compare" && (
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search D9, Navamsa, wealth, career..."
                aria-label="Filter divisional charts"
                className={`min-h-10 w-full rounded-xl border pr-9 pl-9 text-xs text-(--tone-text) placeholder:text-(--tone-body)/70 focus:border-gold focus:outline-none ${ruleClass} ${surfaceTint}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear chart search"
                  className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-(--tone-body) transition-colors hover:bg-(--tone-surface) hover:text-(--tone-text)"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* VIEW 1: GALLERY                                                   */}
        {/* ================================================================= */}
        {viewMode === "gallery" && (
          <div id="charts-view-panel" role="tabpanel" aria-labelledby="charts-view-tab-gallery">
            {/* Wrapped category filter chips */}
            <div
              role="group"
              aria-label="Filter divisional charts by life area"
              className="mb-6 flex flex-wrap gap-2"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? isNight
                          ? "border-gold bg-gold text-black shadow-sm"
                          : "border-brown bg-brown text-white shadow-sm"
                        : `${ruleClass} ${surfaceTint} text-(--tone-body) hover:border-gold/50 hover:text-(--tone-text)`
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        active
                          ? isNight
                            ? "bg-black/15 text-black"
                            : "bg-white/20 text-white"
                          : isNight
                            ? "bg-white/10 text-(--tone-body)"
                            : "bg-black/6 text-(--tone-body)"
                      }`}
                    >
                      {analytics.counts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredVargas.length === 0 ? (
              <div
                className={`rounded-2xl border p-8 text-center ${ruleClass} ${surfaceTint}`}
              >
                <p className="font-heading text-base font-semibold text-(--tone-text)">
                  No charts match your filter
                </p>
                <p className="mt-1 text-xs text-(--tone-body)">
                  Try clearing the search query or switching back to All charts.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setSearchQuery("");
                  }}
                  className={`mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
                    isNight ? "bg-gold text-black" : "bg-brown text-white"
                  }`}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredVargas.map((varga, idx) => {
                  const isPrimary = varga.id === "D1" || varga.id === "D9";
                  const lagnaShort =
                    SIGN_SANSKRIT_SHORT[varga.lagnaSignNumber] ??
                    `Sign ${varga.lagnaSignNumber}`;
                  const cardPlanets = Array.from(
                    buildPlanetMap(varga.houses).values(),
                  );
                  const exaltedCount = cardPlanets.filter(
                    (p) => getPlanetDignity(p.id, p.signNumber) === "Exalted",
                  ).length;

                  return (
                    <BlurFade
                      key={varga.id}
                      delay={Math.min(idx * 0.035, 0.35)}
                      direction="up"
                      inView
                    >
                      <MagicCard
                        gradientSize={220}
                        gradientColor={
                          isNight
                            ? "rgba(250, 204, 21, 0.14)"
                            : "rgba(180, 120, 40, 0.12)"
                        }
                        gradientFrom={isNight ? "#FACC15" : "#B45309"}
                        gradientTo={isNight ? "#F59E0B" : "#7C4D2B"}
                        borderColor={
                          isNight
                            ? "rgba(255, 255, 255, 0.14)"
                            : isPrimary
                              ? "rgba(176, 146, 102, 0.52)"
                              : "rgba(186, 162, 128, 0.48)"
                        }
                        surfaceClassName={
                          isPrimary
                            ? isNight
                              ? "bg-linear-to-br from-[#241D11]/75 via-[#18130C]/65 to-[#1F180D]/70 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(250,204,21,0.26),inset_0_0_0_1px_rgba(255,255,255,0.05)]"
                              : "bg-linear-to-br from-white/75 via-[#FFFBF0]/62 to-[#F8EED2]/68 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(124,77,43,0.1)]"
                            : isNight
                              ? "bg-linear-to-br from-white/[0.07] via-[#15110B]/68 to-[#120E09]/72 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_0_0_1px_rgba(255,255,255,0.04)]"
                              : "bg-linear-to-br from-white/72 via-white/58 to-[#FAF4E8]/65 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(124,77,43,0.08)]"
                        }
                        className={`h-full rounded-2xl transition-all duration-300 hover:-translate-y-1 ${
                          isNight
                            ? "shadow-[0_12px_32px_-10px_rgba(0,0,0,0.7),0_4px_12px_-2px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_42px_-10px_rgba(0,0,0,0.85),0_0_24px_-6px_rgba(250,204,21,0.18)]"
                            : "shadow-[0_10px_28px_-6px_rgba(92,62,28,0.18),0_4px_12px_-2px_rgba(92,62,28,0.11),0_1px_2px_rgba(92,62,28,0.08)] hover:shadow-[0_20px_38px_-8px_rgba(124,77,43,0.25),0_8px_16px_-4px_rgba(180,120,40,0.15)]"
                        }`}
                      >
                        {isPrimary && (
                          <BorderBeam
                            size={110}
                            duration={9}
                            colorFrom={shineColors[0]}
                            colorTo={shineColors[1]}
                            borderWidth={1.5}
                          />
                        )}

                        <article className="group relative flex h-full flex-col justify-between p-4 sm:p-5">
                          {/* Header */}
                          <header className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${
                                    isNight
                                      ? "border-gold/40 bg-gold/15 text-gold"
                                      : "border-brown/35 bg-brown/10 text-brown"
                                  }`}
                                >
                                  {varga.shortCode}
                                </span>
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${ruleClass} text-(--tone-body)`}
                                >
                                  {CORE_VARGA_IDS.has(varga.id)
                                    ? "Key Varga"
                                    : varga.category}
                                </span>
                              </div>
                              <span className="text-[11px] font-medium text-(--tone-body)">
                                {lagnaShort} Lagna
                              </span>
                            </div>

                            <h3 className="font-heading text-base font-bold text-(--tone-text) transition-colors group-hover:text-gold">
                              {varga.name}
                            </h3>
                            <p className="line-clamp-1 text-xs text-(--tone-body)">
                              {varga.represents}
                            </p>
                          </header>

                          {/* Clickable Manuscript Chart Canvas */}
                          <button
                            type="button"
                            onClick={() => openInspector(varga)}
                            aria-label={`Inspect ${varga.name} (${varga.shortCode}) chart`}
                            className={`mx-auto my-3.5 block w-full max-w-58.75 rounded-xl transition-transform duration-300 group-hover:scale-[1.015] focus-visible:outline-none ${
                              isNight
                                ? "drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
                                : "drop-shadow-[0_6px_14px_rgba(110,92,38,0.14)]"
                            }`}
                          >
                            <VargaChartSvg
                              houses={varga.houses}
                              lagnaSignNumber={varga.lagnaSignNumber}
                              shortCode={varga.shortCode}
                              style={chartStyle}
                              isNight={isNight}
                              vargottamaIds={analytics.vargottamaIds}
                              ariaLabel={`${varga.name} ${chartStyle} Indian divisional chart`}
                            />
                          </button>

                          {/* Footer Actions (non-nested sibling buttons) */}
                          <footer
                            className={`flex items-center justify-between gap-2 border-t pt-3 text-xs ${ruleClass}`}
                          >
                            <span className="text-[11px] font-medium text-(--tone-body)">
                              {exaltedCount > 0 ? (
                                <span
                                  className={
                                    isNight
                                      ? "font-semibold text-emerald-400"
                                      : "font-semibold text-emerald-700"
                                  }
                                >
                                  {exaltedCount} Exalted
                                </span>
                              ) : (
                                `${varga.category} focus`
                              )}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openComparisonWith(varga)}
                                className={`inline-flex min-h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium text-(--tone-body) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
                              >
                                <Columns2
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>Compare</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openInspector(varga)}
                                className={`inline-flex min-h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-opacity hover:opacity-90 ${accentText}`}
                              >
                                <span>Inspect</span>
                                <Maximize2
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </footer>
                        </article>
                      </MagicCard>
                    </BlurFade>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* VIEW 2: DUAL-CHART COMPARE WORKBENCH                              */}
        {/* ================================================================= */}
        {viewMode === "compare" && compareLeft && compareRight && (
          <div
            id="charts-view-panel"
            role="tabpanel"
            aria-labelledby="charts-view-tab-compare"
            className="space-y-6"
          >
            {/* Compare Controls & Planet Sync Bar */}
            <div
              className={`relative overflow-hidden rounded-2xl border bg-(--tone-card) p-4 shadow-sm sm:p-5 ${ruleClass}`}
            >
              <ShineBorder
                borderWidth={1.2}
                duration={15}
                shineColor={shineColors}
              />

              <div className="relative z-10 space-y-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Chart A & Chart B Selectors */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor="compare-left-select">
                      Left chart
                    </label>
                    <select
                      id="compare-left-select"
                      value={compareLeft.id}
                      onChange={(e) => {
                        setCompareLeftId(e.target.value);
                        setCompareLeftHouse(null);
                      }}
                      className={`min-h-9 rounded-lg border px-3 text-xs font-semibold text-(--tone-text) focus:border-gold focus:outline-none ${ruleClass} ${surfaceTint}`}
                    >
                      {vargas.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.shortCode} · {v.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleSwapCompare}
                      aria-label="Swap left and right charts"
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium text-(--tone-body) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Swap</span>
                    </button>

                    <label className="sr-only" htmlFor="compare-right-select">
                      Right chart
                    </label>
                    <select
                      id="compare-right-select"
                      value={compareRight.id}
                      onChange={(e) => {
                        setCompareRightId(e.target.value);
                        setCompareRightHouse(null);
                      }}
                      className={`min-h-9 rounded-lg border px-3 text-xs font-semibold text-(--tone-text) focus:border-gold focus:outline-none ${ruleClass} ${surfaceTint}`}
                    >
                      {vargas.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.shortCode} · {v.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COMPARE_PRESETS.map((preset) => {
                      const isMatch =
                        compareLeft.id === preset.left &&
                        compareRight.id === preset.right;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          aria-pressed={isMatch}
                          onClick={() => {
                            setCompareLeftId(preset.left);
                            setCompareRightId(preset.right);
                            setCompareLeftHouse(null);
                            setCompareRightHouse(null);
                          }}
                          className={`min-h-8 rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                            isMatch
                              ? isNight
                                ? "border-gold bg-gold text-black"
                                : "border-brown bg-brown text-white"
                              : `${ruleClass} ${surfaceTint} text-(--tone-body) hover:text-(--tone-text)`
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 9-Planet Cross-Chart Sync Bar */}
                <div
                  className={`flex flex-wrap items-center gap-2 border-t pt-3.5 ${ruleClass}`}
                >
                  <span className="text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                    Sync Planet:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PLANET_LIST.map((meta) => {
                      const pLeft = compareLeftPlanets.get(meta.id);
                      const pRight = compareRightPlanets.get(meta.id);
                      const sameSign =
                        Boolean(pLeft && pRight) &&
                        pLeft?.signNumber === pRight?.signNumber;
                      const active = comparePlanetId === meta.id;

                      return (
                        <button
                          key={meta.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleComparePlanet(meta.id)}
                          title={
                            sameSign
                              ? `${meta.name} occupies the same sign in both charts`
                              : `Highlight ${meta.name} in both charts`
                          }
                          className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                            active
                              ? isNight
                                ? "border-gold bg-gold text-black"
                                : "border-brown bg-brown text-white"
                              : `${ruleClass} ${surfaceTint} text-(--tone-text) hover:border-gold/60`
                          }`}
                        >
                          <span aria-hidden="true">{meta.glyph}</span>
                          <span>{meta.id}</span>
                          {sameSign && (
                            <span
                              aria-label="Same sign in both charts"
                              className={active ? "opacity-90" : accentText}
                            >
                              ★
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Side-by-Side Interactive Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              {[
                {
                  key: "left" as const,
                  chart: compareLeft,
                  selectedHouse: effectiveLeftHouse,
                  onHouseSelect: (h: ChartHouseData) => {
                    setComparePlanetId(null);
                    setCompareLeftHouse(h.house);
                  },
                  featured: true,
                },
                {
                  key: "right" as const,
                  chart: compareRight,
                  selectedHouse: effectiveRightHouse,
                  onHouseSelect: (h: ChartHouseData) => {
                    setComparePlanetId(null);
                    setCompareRightHouse(h.house);
                  },
                  featured: false,
                },
              ].map((panel) => {
                const lagnaShort =
                  SIGN_SANSKRIT_SHORT[panel.chart.lagnaSignNumber] ??
                  `Sign ${panel.chart.lagnaSignNumber}`;
                return (
                  <MagicCard
                    key={`${panel.key}-${panel.chart.id}`}
                    gradientSize={240}
                    gradientColor={
                      isNight
                        ? "rgba(250, 204, 21, 0.12)"
                        : "rgba(180, 120, 40, 0.1)"
                    }
                    gradientFrom={isNight ? "#FACC15" : "#B45309"}
                    gradientTo={isNight ? "#F59E0B" : "#7C4D2B"}
                    borderColor={
                      isNight
                        ? "rgba(255, 255, 255, 0.14)"
                        : "rgba(186, 162, 128, 0.5)"
                    }
                    surfaceClassName={
                      isNight
                        ? "bg-linear-to-br from-white/[0.06] via-[#15110B]/70 to-[#120E09]/75 backdrop-blur-xl"
                        : "bg-linear-to-br from-white/80 via-[#FFFBF0]/65 to-[#F8EED2]/70 backdrop-blur-xl"
                    }
                    className="rounded-2xl"
                  >
                    {panel.featured && (
                      <BorderBeam
                        size={110}
                        duration={10}
                        colorFrom={shineColors[0]}
                        colorTo={shineColors[1]}
                        borderWidth={1.5}
                      />
                    )}
                    <div className="p-5">
                      <div
                        className={`mb-4 flex items-start justify-between gap-3 border-b pb-3.5 ${ruleClass}`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                                isNight
                                  ? "border-gold/40 bg-gold/15 text-gold"
                                  : "border-brown/35 bg-brown/10 text-brown"
                              }`}
                            >
                              {panel.chart.shortCode}
                            </span>
                            <span className="text-xs font-medium text-(--tone-body)">
                              {lagnaShort} Lagna
                            </span>
                          </div>
                          <h3 className="mt-1 font-heading text-lg font-bold text-(--tone-text)">
                            {panel.chart.name}
                          </h3>
                          <p className="text-xs text-(--tone-body)">
                            {panel.chart.represents}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openInspector(panel.chart)}
                          className={`inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
                        >
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                      </div>

                      <KundliChart
                        houses={panel.chart.houses}
                        lagnaSignNumber={panel.chart.lagnaSignNumber}
                        style={chartStyle}
                        size="md"
                        title={panel.chart.shortCode}
                        selectedHouse={panel.selectedHouse}
                        onHouseSelect={panel.onHouseSelect}
                        showStyleToggle={false}
                        showToolbar={false}
                        ariaLabel={`${panel.chart.name} comparison chart`}
                      />
                    </div>
                  </MagicCard>
                );
              })}
            </div>

            {/* Planetary Shift Comparison Strip */}
            <div
              className={`rounded-2xl border bg-(--tone-card) p-4 sm:p-5 ${ruleClass}`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-base font-bold text-(--tone-text)">
                  Planetary Shift ({compareLeft.shortCode} → {compareRight.shortCode})
                </h3>
                <span className="text-xs text-(--tone-body)">
                  Click any planet to synchronize both charts
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {PLANET_LIST.map((meta) => {
                  const pLeft = compareLeftPlanets.get(meta.id);
                  const pRight = compareRightPlanets.get(meta.id);
                  const sameSign =
                    Boolean(pLeft && pRight) &&
                    pLeft?.signNumber === pRight?.signNumber;
                  const active = comparePlanetId === meta.id;

                  return (
                    <button
                      key={meta.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleToggleComparePlanet(meta.id)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                        active
                          ? isNight
                            ? "border-gold bg-gold/15"
                            : "border-brown bg-brown/10"
                          : `${ruleClass} ${surfaceTint} hover:border-gold/50`
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span aria-hidden="true">{meta.glyph}</span>
                          <span className="font-semibold text-(--tone-text)">
                            {meta.name}
                          </span>
                          {sameSign && (
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                isNight
                                  ? "border-gold/40 bg-gold/15 text-gold"
                                  : "border-brown/35 bg-brown/10 text-brown"
                              }`}
                            >
                              Same Sign ★
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-(--tone-body) tabular-nums">
                          {pLeft
                            ? `${SIGN_SHORT_3[pLeft.signNumber]} (H${pLeft.house})`
                            : "—"}{" "}
                          →{" "}
                          {pRight
                            ? `${SIGN_SHORT_3[pRight.signNumber]} (H${pRight.house})`
                            : "—"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* VIEW 3: SHODASHVARGA PLANETARY MATRIX                             */}
        {/* ================================================================= */}
        {viewMode === "matrix" && (
          <div
            id="charts-view-panel"
            role="tabpanel"
            aria-labelledby="charts-view-tab-matrix"
            className={`relative overflow-hidden rounded-2xl border bg-(--tone-card) shadow-sm ${ruleClass}`}
          >
            <ShineBorder
              borderWidth={1.25}
              duration={16}
              shineColor={shineColors}
            />

            <div className="relative z-10 p-5 sm:p-6">
              <div
                className={`mb-4 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-end sm:justify-between ${ruleClass}`}
              >
                <div>
                  <h3 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
                    Shodashvarga Planetary Matrix
                  </h3>
                  <p className="mt-0.5 text-xs text-(--tone-body)">
                    Sign &amp; house placement for every planet across divisional
                    charts. Click any chart name to inspect it in full detail.
                  </p>
                </div>

                {/* Inline Legend */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-(--tone-body)">
                  <span className="inline-flex items-center gap-1">
                    <span className={accentText}>★</span>
                    Same Sign as D1
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Exalted
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Own
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    Debilitated
                  </span>
                </div>
              </div>

              {filteredVargas.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-(--tone-text)">
                    No divisional charts match “{searchQuery}”
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className={`mt-3 inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold ${
                      isNight ? "bg-gold text-black" : "bg-brown text-white"
                    }`}
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Shodashvarga planetary sign matrix"
                  className="w-full overflow-x-auto"
                >
                  <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                    <thead>
                      <tr
                        className={`border-b text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase ${ruleClass}`}
                      >
                        <th className="sticky left-0 z-10 bg-(--tone-card) py-2.5 pr-4">
                          Chart
                        </th>
                        <th className="px-2.5 py-2.5">Lagna</th>
                        {PLANET_LIST.map((meta) => (
                          <th key={meta.id} className="px-2 py-2.5 text-center">
                            <span className="inline-flex items-center gap-1">
                              <span aria-hidden="true">{meta.glyph}</span>
                              <span>{meta.id}</span>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${ruleClass}`}>
                      {filteredVargas.map((varga) => {
                        const planetMap = buildPlanetMap(varga.houses);
                        const isD1 = varga.id === "D1";

                        return (
                          <tr
                            key={varga.id}
                            className="transition-colors hover:bg-(--tone-surface)/60"
                          >
                            <td className="sticky left-0 z-10 bg-(--tone-card) py-2.5 pr-4">
                              <button
                                type="button"
                                onClick={() => openInspector(varga)}
                                className="group flex items-center gap-2 text-left focus-visible:outline-none"
                              >
                                <span
                                  className={`inline-flex min-w-9 justify-center rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                    isNight
                                      ? "border-gold/35 bg-gold/12 text-gold"
                                      : "border-brown/30 bg-brown/10 text-brown"
                                  }`}
                                >
                                  {varga.shortCode}
                                </span>
                                <span className="font-semibold text-(--tone-text) group-hover:text-gold">
                                  {varga.name}
                                </span>
                              </button>
                            </td>

                            <td className="px-2.5 py-2.5 font-medium text-(--tone-body)">
                              {SIGN_SHORT_3[varga.lagnaSignNumber] ??
                                varga.lagnaSignNumber}
                            </td>

                            {PLANET_LIST.map((meta) => {
                              const p = planetMap.get(meta.id);
                              if (!p) {
                                return (
                                  <td
                                    key={meta.id}
                                    className="px-2 py-2.5 text-center text-(--tone-body)"
                                  >
                                    —
                                  </td>
                                );
                              }
                              const dignity = getPlanetDignity(
                                p.id,
                                p.signNumber,
                              );
                              const matchesD1 =
                                !isD1 &&
                                analytics.d1SignByPlanet.get(p.id) ===
                                  p.signNumber;

                              return (
                                <td
                                  key={meta.id}
                                  className="px-1.5 py-2 text-center"
                                >
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold tabular-nums ${
                                      matchesD1
                                        ? isNight
                                          ? "border border-gold/40 bg-gold/12"
                                          : "border border-brown/35 bg-brown/10"
                                        : ""
                                    } ${getDignityTextClass(dignity, isNight)}`}
                                  >
                                    <span>
                                      {SIGN_SHORT_3[p.signNumber]} H{p.house}
                                    </span>
                                    {matchesD1 && (
                                      <span
                                        title="Same sign as D1"
                                        className={accentText}
                                      >
                                        ★
                                      </span>
                                    )}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* INTERACTIVE ENLARGED CHART INSPECTOR MODAL                          */}
      {/* =================================================================== */}
      <ChartModal
        open={Boolean(modalVarga)}
        onClose={() => setModalVargaId(null)}
        maxWidthClassName="max-w-4xl"
        title={modalVarga ? `${modalVarga.name} (${modalVarga.shortCode})` : ""}
        subtitle={modalVarga?.represents}
        headerBadge={
          modalVarga && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium text-(--tone-body) ${ruleClass} ${surfaceTint}`}
              >
                {SIGN_SANSKRIT_SHORT[modalVarga.lagnaSignNumber]} Lagna
              </span>
              <SegmentedControl<ChartStyle>
                options={[
                  { value: "north", label: "North" },
                  { value: "south", label: "South" },
                ]}
                value={chartStyle}
                onChange={onChartStyleChange}
                ariaLabel="Inspector chart tradition"
                isNight={isNight}
                size="sm"
              />
              <button
                type="button"
                onClick={() =>
                  downloadSvgAsPng(
                    modalSvgRef.current,
                    `${modalVarga.shortCode}-${modalVarga.name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")}`,
                  )
                }
                className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>PNG</span>
              </button>
              {modalVarga.id !== "D1" && (
                <button
                  type="button"
                  onClick={() => openComparisonWith(modalVarga)}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                    isNight
                      ? "border-gold/45 bg-gold/15 text-gold hover:bg-gold hover:text-black"
                      : "border-brown/40 bg-brown/10 text-brown hover:bg-brown hover:text-white"
                  }`}
                >
                  <Columns2 className="h-3 w-3" aria-hidden="true" />
                  <span>Compare</span>
                </button>
              )}
            </div>
          )
        }
      >
        {modalVarga && activeModalHouseObj && (
          <div className="space-y-3.5">
            <div className="grid items-start gap-5 md:grid-cols-12">
              {/* Left: Compact Interactive SVG Chart */}
              <div className="space-y-2 md:col-span-5">
                <div
                  className={`mx-auto max-w-72 rounded-xl border p-2.5 ${ruleClass} ${surfaceTint}`}
                >
                  <ChartSvg
                    houses={modalVarga.houses}
                    lagnaSignNumber={modalVarga.lagnaSignNumber}
                    chartStyle={chartStyle}
                    title={modalVarga.shortCode}
                    ariaLabel={`${modalVarga.name} enlarged interactive chart`}
                    selectedHouse={activeModalHouse}
                    hoveredHouse={modalHoveredHouse}
                    isNight={isNight}
                    svgRef={modalSvgRef}
                    onHouseClick={(house) => setModalSelectedHouse(house.house)}
                    onHouseHover={(house) =>
                      setModalHoveredHouse(house ? house.house : null)
                    }
                  />
                </div>

                {/* Single-line Legend */}
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-(--tone-body)">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Exalted
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    Debilitated
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                    Retrograde (*)
                  </span>
                </div>
              </div>

              {/* Right: Live House Inspector + Compact 3x3 Planetary Grid */}
              <div className="space-y-3 md:col-span-7">
                {/* Live House Inspector Card */}
                <div className={`rounded-xl border p-3 ${ruleClass} ${surfaceTint}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={`text-[11px] font-semibold tracking-wider uppercase ${accentText}`}
                      >
                        House {activeModalHouseObj.house} ·{" "}
                        {activeModalHouseMeaning.title}
                      </span>
                      <span className="font-heading text-sm font-bold text-(--tone-text)">
                        {activeModalHouseObj.signName}
                      </span>
                    </div>

                    {activeModalHouseObj.house === 1 && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          isNight
                            ? "border-gold/40 bg-gold/15 text-gold"
                            : "border-brown/35 bg-brown/10 text-brown"
                        }`}
                      >
                        Lagna
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-snug text-(--tone-body)">
                    {activeModalHouseMeaning.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeModalHouseObj.planets.length > 0 ? (
                      activeModalHouseObj.planets.map((planet) => {
                        const matchesD1 =
                          modalVarga.id !== "D1" &&
                          analytics.d1SignByPlanet.get(planet.id) ===
                            planet.signNumber;
                        return (
                          <div
                            key={planet.id}
                            className="inline-flex items-center gap-1"
                          >
                            <PlanetBadge planet={planet} isNight={isNight} />
                            {matchesD1 && (
                              <span
                                title="Same sign as D1 Lagna chart"
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                  isNight
                                    ? "border-gold/40 bg-gold/15 text-gold"
                                    : "border-brown/35 bg-brown/10 text-brown"
                                }`}
                              >
                                D1 ★
                              </span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-xs text-(--tone-body)">
                        No planets placed in this house.
                      </span>
                    )}
                  </div>
                </div>

                {/* Compact 3x3 Planetary Grid */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-semibold tracking-wider text-(--tone-body) uppercase">
                      Planets ({modalVarga.shortCode})
                    </span>
                    <span className="text-(--tone-body)">
                      Click to highlight house
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {modalPlanetRows.map(
                      ({ planet, glyph, dignity, matchesD1 }) => {
                        const isRowSelected = planet.house === activeModalHouse;
                        return (
                          <button
                            key={planet.id}
                            type="button"
                            aria-pressed={isRowSelected}
                            onClick={() => setModalSelectedHouse(planet.house)}
                            onMouseEnter={() =>
                              setModalHoveredHouse(planet.house)
                            }
                            onMouseLeave={() => setModalHoveredHouse(null)}
                            className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                              isRowSelected
                                ? isNight
                                  ? "border-gold bg-gold/15"
                                  : "border-brown bg-brown/10"
                                : "border-(--tone-border) bg-(--tone-card) hover:border-gold/60"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-xs">
                              <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-(--tone-text)">
                                <span aria-hidden="true">{glyph}</span>
                                <span className="truncate">{planet.name}</span>
                                {planet.isRetrograde && (
                                  <span className="text-[10px] font-bold text-violet-400">
                                    R
                                  </span>
                                )}
                                {matchesD1 && (
                                  <span
                                    title="Matches D1 sign"
                                    className={accentText}
                                  >
                                    ★
                                  </span>
                                )}
                              </span>
                              <span className="shrink-0 text-[11px] font-bold text-(--tone-body) tabular-nums">
                                H{planet.house}
                              </span>
                            </div>

                            <div className="mt-1 flex items-center justify-between gap-1 text-[11px] tabular-nums">
                              <span className="text-(--tone-body)">
                                {SIGN_SHORT_3[planet.signNumber]} ·{" "}
                                {planet.degree}
                              </span>
                              {dignity !== "Neutral" && (
                                <span
                                  className={`font-semibold ${getDignityTextClass(
                                    dignity,
                                    isNight,
                                  )}`}
                                >
                                  {dignity === "Exalted"
                                    ? "Ex"
                                    : dignity === "Debilitated"
                                      ? "Deb"
                                      : "Own"}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Zero-Overflow Bottom Chart Switcher */}
            <div
              className={`flex items-center justify-between gap-3 border-t pt-3 ${ruleClass}`}
            >
              <button
                type="button"
                onClick={() => switchModalVarga(modalIndex - 1)}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Jump to divisional chart"
                  value={modalVarga.id}
                  onChange={(e) => {
                    const target = vargas.find((v) => v.id === e.target.value);
                    if (target) openInspector(target);
                  }}
                  className={`min-h-8 max-w-52 rounded-lg border px-2.5 text-xs font-semibold text-(--tone-text) focus:border-gold focus:outline-none ${ruleClass} ${surfaceTint}`}
                >
                  {vargas.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.shortCode} · {v.name}
                    </option>
                  ))}
                </select>
                <span className="hidden text-xs text-(--tone-body) tabular-nums sm:inline">
                  {modalIndex + 1} / {vargas.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => switchModalVarga(modalIndex + 1)}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </ChartModal>
    </div>
  );
}
