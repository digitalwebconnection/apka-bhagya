import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import KundliChart from "../components/KundliChart";
import { getPlanetDignity, HOUSE_MEANINGS } from "../components/kundliChartUtils";
import type {
  ChartHouseData,
  ChartPlanetItem,
  ChartStyle,
  MockKundliResult,
  PlanetaryPositionRow,
} from "../types/kundli";

interface KundliTabProps {
  data: MockKundliResult;
  chartStyle: ChartStyle;
  onChartStyleChange: (style: ChartStyle) => void;
}

type ElementKey = "Fire" | "Earth" | "Air" | "Water";
type PlanetFilter = "all" | "strong" | "retrograde" | "vargottama";
type SortKey = "planet" | "sign" | "degree" | "house" | "dignity";

interface SortState {
  key: SortKey;
  dir: "asc" | "desc";
}

interface EnrichedPlanetRow extends PlanetaryPositionRow {
  degreeDecimal: number;
  d9House: number | null;
  d9Sign: string;
  isVargottama: boolean;
}

const CLASSICAL_SEVEN = new Set<ChartPlanetItem["id"]>([
  "Su",
  "Mo",
  "Ma",
  "Me",
  "Ju",
  "Ve",
  "Sa",
]);

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const SIGN_ELEMENTS: Record<number, ElementKey> = {
  1: "Fire",
  2: "Earth",
  3: "Air",
  4: "Water",
  5: "Fire",
  6: "Earth",
  7: "Air",
  8: "Water",
  9: "Fire",
  10: "Earth",
  11: "Air",
  12: "Water",
};

const ELEMENT_META: Array<{
  key: ElementKey;
  label: string;
  sanskrit: string;
  trait: string;
  colorLight: string;
  colorDark: string;
}> = [
    {
      key: "Fire",
      label: "Fire",
      sanskrit: "Agni",
      trait: "Drive & will",
      colorLight: "#B45309",
      colorDark: "#F59E0B",
    },
    {
      key: "Earth",
      label: "Earth",
      sanskrit: "Prithvi",
      trait: "Stability & form",
      colorLight: "#047857",
      colorDark: "#34D399",
    },
    {
      key: "Air",
      label: "Air",
      sanskrit: "Vayu",
      trait: "Thought & motion",
      colorLight: "#0369A1",
      colorDark: "#38BDF8",
    },
    {
      key: "Water",
      label: "Water",
      sanskrit: "Jala",
      trait: "Intuition & depth",
      colorLight: "#6D28D9",
      colorDark: "#A78BFA",
    },
  ];

function renderElementSymbol(key: ElementKey, strokeColor: string) {
  return (
    <svg
      viewBox="0 0 12 12"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke={strokeColor}
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {key === "Fire" && <polygon points="6,1.5 10.5,10 1.5,10" />}
      {key === "Earth" && (
        <>
          <polygon points="1.5,2 10.5,2 6,10.5" />
          <line x1="3.2" y1="7.2" x2="8.8" y2="7.2" />
        </>
      )}
      {key === "Air" && (
        <>
          <polygon points="6,1.5 10.5,10 1.5,10" />
          <line x1="3.2" y1="5.2" x2="8.8" y2="5.2" />
        </>
      )}
      {key === "Water" && <polygon points="1.5,2 10.5,2 6,10.5" />}
    </svg>
  );
}

interface PlanetDashaMeta {
  short: string;
  glyph: string;
  theme: string;
  colorLight: string;
  colorDark: string;
}

const PLANET_DASHA_META: Record<string, PlanetDashaMeta> = {
  Sun: {
    short: "Su",
    glyph: "☉",
    theme: "Vitality, authority & self-realization",
    colorLight: "#B45309",
    colorDark: "#F59E0B",
  },
  Moon: {
    short: "Mo",
    glyph: "☽",
    theme: "Emotional flow, home & nourishment",
    colorLight: "#475569",
    colorDark: "#CBD5E1",
  },
  Mars: {
    short: "Ma",
    glyph: "♂",
    theme: "Drive, courage & decisive action",
    colorLight: "#B91C1C",
    colorDark: "#F87171",
  },
  Rahu: {
    short: "Ra",
    glyph: "☊",
    theme: "Ambition, breakthroughs & worldly reach",
    colorLight: "#4338CA",
    colorDark: "#818CF8",
  },
  Jupiter: {
    short: "Ju",
    glyph: "♃",
    theme: "Wisdom, expansion, dharma & fortune",
    colorLight: "#7C4D2B",
    colorDark: "#FACC15",
  },
  Saturn: {
    short: "Sa",
    glyph: "♄",
    theme: "Discipline, mastery & enduring structure",
    colorLight: "#1E40AF",
    colorDark: "#60A5FA",
  },
  Mercury: {
    short: "Me",
    glyph: "☿",
    theme: "Intellect, commerce & communication",
    colorLight: "#047857",
    colorDark: "#34D399",
  },
  Ketu: {
    short: "Ke",
    glyph: "☋",
    theme: "Detachment, intuition & spiritual insight",
    colorLight: "#6D28D9",
    colorDark: "#C084FC",
  },
  Venus: {
    short: "Ve",
    glyph: "♀",
    theme: "Harmony, creativity, wealth & partnerships",
    colorLight: "#BE185D",
    colorDark: "#F472B6",
  },
};

function parseIsoToDayNumber(iso: string): number {
  const parts = iso.split("-");
  if (parts.length !== 3) return 0;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return 0;
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

function extractYear(iso: string): string {
  return iso.split("-")[0] ?? iso;
}

function formatDurationSpan(startIso: string, endIso: string): string {
  const days = Math.max(
    1,
    Math.round(parseIsoToDayNumber(endIso) - parseIsoToDayNumber(startIso)),
  );
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const remMonths = Math.floor((days % 365) / 30);
    return remMonths > 0 ? `${years}y ${remMonths}m` : `${years}y`;
  }
  if (days >= 30) {
    const months = Math.floor(days / 30);
    const remDays = days % 30;
    return remDays >= 3 ? `${months}m ${remDays}d` : `${months}m`;
  }
  return `${days}d`;
}

const DIGNITY_ORDER: Record<PlanetaryPositionRow["dignity"], number> = {
  Exalted: 3,
  Own: 2,
  Neutral: 1,
  Debilitated: 0,
};

function parseDegreeToDecimal(degree: string): number {
  const match = degree.match(/(\d+)\D+(\d+)(?:\D+(\d+))?/);
  if (!match) return 0;
  const deg = Number(match[1]) || 0;
  const min = Number(match[2]) || 0;
  const sec = Number(match[3] ?? 0) || 0;
  return deg + min / 60 + sec / 3600;
}

function formatReadableDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  const monthName = SHORT_MONTHS[monthIdx];
  if (!monthName || Number.isNaN(day) || !year) return iso;
  return `${String(day).padStart(2, "0")} ${monthName} ${year}`;
}

function shortSign(signName: string): string {
  const idx = signName.indexOf(" (");
  return (idx >= 0 ? signName.slice(0, idx) : signName).trim();
}

export default function KundliTab({
  data,
  chartStyle,
  onChartStyleChange,
}: KundliTabProps) {
  const { isNight } = useTheme();

  const [chartView] = useState<"both" | "lagna" | "navamsa">(
    "both",
  );
  const [mobileChart, setMobileChart] = useState<"lagna" | "navamsa">("lagna");
  const [inspectorTarget, setInspectorTarget] = useState<{
    chart: "D1" | "D9";
    houseNumber: number;
  }>({ chart: "D1", houseNumber: 1 });
  const [selectedPlanetId, setSelectedPlanetId] = useState<
    ChartPlanetItem["id"] | null
  >(null);
  const [planetFilter] = useState<PlanetFilter>("all");
  const [sortState, setSortState] = useState<SortState | null>(null);

  const defaultMaha =
    data.kundli.mahadashas.find((m) => m.status === "Running") ??
    data.kundli.mahadashas[0];
  const defaultRunningAntar = defaultMaha?.antardashas.find(
    (a) => a.status === "Running",
  );

  const [selectedMahaLord, setSelectedMahaLord] = useState<string>(
    defaultMaha?.lord ?? "",
  );
  const [expandedAntarKey, setExpandedAntarKey] = useState<string | null>(
    defaultMaha && defaultRunningAntar
      ? `${defaultMaha.lord}-${defaultRunningAntar.lord}`
      : null,
  );

  // Theme tokens with strict Day/Night WCAG contrast
  const accentText = isNight ? "text-gold" : "text-brown";
  const accentBorder = isNight ? "border-gold" : "border-brown";
  const accentBgSoft = isNight ? "bg-gold/10" : "bg-brown/8";
  const ruleClass = isNight ? "border-white/12" : "border-[#DDD3C3]";
  const divideClass = isNight ? "divide-white/12" : "divide-[#DDD3C3]";
  const surfaceTint = isNight ? "bg-white/[0.025]" : "bg-[#FAF7F2]/80";
  const activeBtnClass = isNight
    ? "bg-gold text-black font-semibold"
    : "bg-brown text-white font-semibold";
  const inactiveBtnClass = "text-(--tone-body) hover:text-(--tone-text)";
  const retrogradeClass = isNight ? "text-violet-400" : "text-violet-700";

  const dignityColorMap: Record<PlanetaryPositionRow["dignity"], string> = {
    Exalted: isNight ? "text-emerald-400" : "text-emerald-700",
    Own: isNight ? "text-amber-400" : "text-amber-700",
    Debilitated: isNight ? "text-rose-400" : "text-rose-700",
    Neutral: "text-(--tone-body)",
  };

  // Derived Jyotish lookups & analytics
  const jyotish = useMemo(() => {
    const d1Houses = data.kundli.lagnaChart.houses;
    const d9Houses = data.kundli.navamsaChart.houses;
    const d1Planets = d1Houses.flatMap((h) => h.planets);
    const d9Planets = d9Houses.flatMap((h) => h.planets);

    const d1ByPlanet = new Map<ChartPlanetItem["id"], ChartPlanetItem>();
    for (const p of d1Planets) d1ByPlanet.set(p.id, p);

    const d9ByPlanet = new Map<ChartPlanetItem["id"], ChartPlanetItem>();
    for (const p of d9Planets) d9ByPlanet.set(p.id, p);

    const tableByPlanet = new Map<ChartPlanetItem["id"], PlanetaryPositionRow>();
    for (const row of data.kundli.planetsTable) {
      tableByPlanet.set(row.id, row);
    }

    const vargottamaIds = new Set<ChartPlanetItem["id"]>();
    const vargottamaNames: string[] = [];
    for (const p of d1Planets) {
      const d9p = d9ByPlanet.get(p.id);
      if (d9p && d9p.signNumber === p.signNumber) {
        vargottamaIds.add(p.id);
        vargottamaNames.push(p.name);
      }
    }

    let atmakaraka: PlanetaryPositionRow | null = null;
    let highestDeg = -1;
    for (const row of data.kundli.planetsTable) {
      if (!CLASSICAL_SEVEN.has(row.id)) continue;
      const dec = parseDegreeToDecimal(row.degree);
      if (dec > highestDeg) {
        highestDeg = dec;
        atmakaraka = row;
      }
    }

    const enrichedRows: EnrichedPlanetRow[] = data.kundli.planetsTable.map(
      (row) => {
        const d9p = d9ByPlanet.get(row.id);
        return {
          ...row,
          degreeDecimal: parseDegreeToDecimal(row.degree),
          d9House: d9p?.house ?? null,
          d9Sign: d9p ? shortSign(d9p.signName) : "—",
          isVargottama: vargottamaIds.has(row.id),
        };
      },
    );

    const strongCount = enrichedRows.filter(
      (r) => r.dignity === "Exalted" || r.dignity === "Own",
    ).length;
    const retrogradeCount = enrichedRows.filter((r) => r.retrograde).length;
    const vargottamaCount = vargottamaIds.size;

    const totalD1 = Math.max(1, d1Planets.length);
    const elementPlanets: Record<ElementKey, ChartPlanetItem[]> = {
      Fire: [],
      Earth: [],
      Air: [],
      Water: [],
    };
    for (const p of d1Planets) {
      const el = SIGN_ELEMENTS[p.signNumber];
      if (el) elementPlanets[el].push(p);
    }
    const elements = ELEMENT_META.map((meta) => {
      const planets = elementPlanets[meta.key];
      return {
        ...meta,
        planets,
        count: planets.length,
        pct: Math.round((planets.length / totalD1) * 100),
      };
    });
    const dominantElement = elements.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      elements[0],
    );

    const houseArchetypeSpecs: Array<{
      label: string;
      role: string;
      houses: number[];
    }> = [
        {
          label: "Kendra",
          role: "Pillars of Action",
          houses: [1, 4, 7, 10],
        },
        {
          label: "Trikona",
          role: "Dharma & Grace",
          houses: [1, 5, 9],
        },
        {
          label: "Upachaya",
          role: "Growth Over Time",
          houses: [3, 6, 10, 11],
        },
        {
          label: "Dusthana",
          role: "Refinement & Depth",
          houses: [6, 8, 12],
        },
      ];

    const houseArchetypes = houseArchetypeSpecs.map((spec) => ({
      ...spec,
      count: d1Planets.filter((p) => spec.houses.includes(p.house)).length,
      houseCells: spec.houses.map((houseNumber) => ({
        houseNumber,
        planets: d1Planets.filter((p) => p.house === houseNumber),
      })),
    }));

    return {
      d1ByPlanet,
      d9ByPlanet,
      tableByPlanet,
      vargottamaIds,
      vargottamaNames,
      atmakaraka,
      enrichedRows,
      strongCount,
      retrogradeCount,
      vargottamaCount,
      elements,
      dominantElement,
      houseArchetypes,
    };
  }, [
    data.kundli.lagnaChart.houses,
    data.kundli.navamsaChart.houses,
    data.kundli.planetsTable,
  ]);

  // Filtered & sorted rows for Graha Sthiti
  const displayedPlanets = useMemo(() => {
    const filtered = jyotish.enrichedRows.filter((row) => {
      if (planetFilter === "strong") {
        return row.dignity === "Exalted" || row.dignity === "Own";
      }
      if (planetFilter === "retrograde") return row.retrograde;
      if (planetFilter === "vargottama") return row.isVargottama;
      return true;
    });

    if (!sortState) return filtered;

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortState.key === "planet") {
        cmp = a.planet.localeCompare(b.planet);
      } else if (sortState.key === "sign") {
        cmp = a.sign.localeCompare(b.sign);
      } else if (sortState.key === "degree") {
        cmp = a.degreeDecimal - b.degreeDecimal;
      } else if (sortState.key === "house") {
        cmp = a.house - b.house;
      } else if (sortState.key === "dignity") {
        cmp = DIGNITY_ORDER[a.dignity] - DIGNITY_ORDER[b.dignity];
      }
      return sortState.dir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [jyotish.enrichedRows, planetFilter, sortState]);

  const toggleSort = (key: SortKey) => {
    setSortState((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  };

  // Active house objects for Inspector
  const inspectorHouses =
    inspectorTarget.chart === "D1"
      ? data.kundli.lagnaChart.houses
      : data.kundli.navamsaChart.houses;

  const activeHouse: ChartHouseData | undefined =
    inspectorHouses.find((h) => h.house === inspectorTarget.houseNumber) ??
    inspectorHouses[0];

  const activeMeaning = activeHouse
    ? HOUSE_MEANINGS[activeHouse.house]
    : HOUSE_MEANINGS[1];


  const handleHouseClick = (chart: "D1" | "D9", house: ChartHouseData) => {
    setSelectedPlanetId(null);
    setInspectorTarget({ chart, houseNumber: house.house });
  };

  const handlePlanetSync = (planetId: ChartPlanetItem["id"]) => {
    if (selectedPlanetId === planetId) {
      setSelectedPlanetId(null);
      return;
    }
    const d1Match = jyotish.d1ByPlanet.get(planetId);
    setSelectedPlanetId(planetId);
    if (d1Match) {
      setInspectorTarget({ chart: "D1", houseNumber: d1Match.house });
    }
  };

  const d1SelectedHouse = selectedPlanetId
    ? (jyotish.d1ByPlanet.get(selectedPlanetId)?.house ?? null)
    : inspectorTarget.chart === "D1"
      ? inspectorTarget.houseNumber
      : null;

  const d9SelectedHouse = selectedPlanetId
    ? (jyotish.d9ByPlanet.get(selectedPlanetId)?.house ?? null)
    : inspectorTarget.chart === "D9"
      ? inspectorTarget.houseNumber
      : null;

  const syncedD1Planet = selectedPlanetId
    ? jyotish.d1ByPlanet.get(selectedPlanetId)
    : undefined;
  const syncedD9Planet = selectedPlanetId
    ? jyotish.d9ByPlanet.get(selectedPlanetId)
    : undefined;

  // Active Mahadasha object
  const activeMaha =
    data.kundli.mahadashas.find((m) => m.lord === selectedMahaLord) ??
    defaultMaha;

  const selectMahadasha = (lord: string) => {
    setSelectedMahaLord(lord);
    const found = data.kundli.mahadashas.find((m) => m.lord === lord);
    const runningAd = found?.antardashas.find((a) => a.status === "Running");
    const withPratyantar = found?.antardashas.find(
      (a) => a.pratyantars && a.pratyantars.length > 0,
    );
    const targetAd = runningAd ?? withPratyantar;
    setExpandedAntarKey(targetAd ? `${lord}-${targetAd.lord}` : null);
  };

  const renderSortIcon = (key: SortKey) => {
    if (!sortState || sortState.key !== key) {
      return (
        <ArrowUpDown
          className="h-3.5 w-3.5 opacity-45"
          aria-hidden="true"
        />
      );
    }
    return sortState.dir === "asc" ? (
      <ArrowUp className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
    ) : (
      <ArrowDown className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
    );
  };

  const getAriaSort = (
    key: SortKey,
  ): "ascending" | "descending" | "none" => {
    if (!sortState || sortState.key !== key) return "none";
    return sortState.dir === "asc" ? "ascending" : "descending";
  };

  return (
    <div className="space-y-12">
      {/* ===================================================================== */}
      {/* A. UNIFIED WORKBENCH HEADER & JYOTISH VITALS LEDGER                   */}
      {/* ===================================================================== */}
      <section aria-labelledby="kundli-desk-heading">
        <div
          className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${ruleClass}`}
        >
          <div>
            <h2
              id="kundli-desk-heading"
              className="font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl"
            >
              Janma Kundli
            </h2>

          </div>

          <div className="flex flex-wrap items-center gap-2.5">


            {/* Chart Tradition Style Switcher */}
            <div
              role="group"
              aria-label="Chart tradition"
              className={`inline-flex rounded-lg border p-0.5 text-xs ${ruleClass} ${surfaceTint}`}
            >
              {(
                [
                  { id: "north", label: "North Indian" },
                  { id: "south", label: "South Indian" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={chartStyle === opt.id}
                  onClick={() => onChartStyleChange(opt.id)}
                  className={`min-h-8 rounded-md px-3 transition-colors ${chartStyle === opt.id ? activeBtnClass : inactiveBtnClass
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5-Column Jyotish Vitals Strip */}
        <dl
          className={`grid grid-cols-2 border-b sm:grid-cols-3 lg:grid-cols-5 lg:divide-x ${ruleClass} ${divideClass}`}
        >
          <div className={`border-b py-3.5 pr-4 lg:border-b-0 ${ruleClass}`}>
            <dt className="text-[11px] font-medium tracking-wider text-(--tone-body) uppercase">
              Lagna (Ascendant)
            </dt>
            <dd className="mt-1 font-heading text-base font-semibold text-(--tone-text)">
              {data.summary.lagnaSign}
            </dd>
          </div>

          <div
            className={`border-b py-3.5 pr-4 sm:px-4 lg:border-b-0 ${ruleClass}`}
          >
            <dt className="text-[11px] font-medium tracking-wider text-(--tone-body) uppercase">
              Moon Rashi
            </dt>
            <dd className="mt-1 font-heading text-base font-semibold text-(--tone-text)">
              {data.summary.moonSign}
            </dd>
          </div>

          <div
            className={`border-b py-3.5 pr-4 lg:border-b-0 lg:px-4 ${ruleClass}`}
          >
            <dt className="text-[11px] font-medium tracking-wider text-(--tone-body) uppercase">
              Atmakaraka
            </dt>
            <dd className="mt-1 font-heading text-base font-semibold text-(--tone-text) tabular-nums">
              {jyotish.atmakaraka
                ? `${jyotish.atmakaraka.planet.split(" ")[0]} · ${jyotish.atmakaraka.degree}`
                : "—"}
            </dd>
          </div>

          <div
            className={`border-b py-3.5 pr-4 sm:border-b-0 sm:px-4 ${ruleClass}`}
          >
            <dt className="text-[11px] font-medium tracking-wider text-(--tone-body) uppercase">
              Vargottama
            </dt>
            <dd className={`mt-1 font-heading text-base font-semibold ${accentText}`}>
              {jyotish.vargottamaNames.length > 0
                ? jyotish.vargottamaNames.join(", ")
                : "None"}
            </dd>
          </div>

          <div className="col-span-2 py-3.5 sm:col-span-1 lg:pl-4">
            <dt className="text-[11px] font-medium tracking-wider text-(--tone-body) uppercase">
              Active Dasha
            </dt>
            <dd className="mt-1 inline-flex items-center gap-2 font-heading text-base font-semibold text-(--tone-text)">
              <span
                className={`h-1.5 w-1.5 rounded-full ${isNight ? "bg-gold" : "bg-emerald-600"
                  }`}
                aria-hidden="true"
              />
              <span>
                {data.kundli.vimshottariHighlight.mahadasha} ›{" "}
                {data.kundli.vimshottariHighlight.antardasha}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      {/* ===================================================================== */}
      {/* B. INTERACTIVE CHART DESK & LIVE BHAVA INSPECTOR                      */}
      {/* ===================================================================== */}
      <section aria-label="Birth charts and live house inspector">
        {/* Mobile Chart Tabs (ARIA tablist with underline indicator) */}
        <div
          role="tablist"
          aria-label="Select birth chart"
          className={`mb-5 flex border-b md:hidden ${ruleClass}`}
        >
          {(
            [
              { id: "lagna", label: "Lagna Chart (D1)" },
              { id: "navamsa", label: "Navamsa Chart (D9)" },
            ] as const
          ).map((tab) => {
            const selected = mobileChart === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMobileChart(tab.id)}
                className={`relative min-h-11 flex-1 px-3 text-sm font-medium transition-colors ${selected
                  ? `${accentText} font-semibold`
                  : "text-(--tone-body) hover:text-(--tone-text)"
                  }`}
              >
                {tab.label}
                {selected && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 ${isNight ? "bg-gold" : "bg-brown"
                      }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-0">
          {/* Charts Canvas Column */}
          <div
            className={
              chartView === "both"
                ? "lg:col-span-8 lg:pr-7"
                : "lg:col-span-7 lg:pr-7"
            }
          >
            <div
              className={`grid gap-8 ${chartView === "both"
                ? `md:grid-cols-2 md:gap-0 md:divide-x ${divideClass}`
                : "md:grid-cols-1"
                }`}
            >
              {(chartView === "both" || chartView === "lagna") && (
                <div
                  className={`${chartView === "both" ? "md:pr-6" : "mx-auto w-full max-w-105"
                    } ${mobileChart !== "lagna" ? "hidden md:block" : ""}`}
                >
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-(--tone-text)">
                      Lagna Chart · D1
                    </h3>
                    <span className="text-xs text-(--tone-body)">
                      {data.summary.lagnaSign}
                    </span>
                  </div>
                  <KundliChart
                    houses={data.kundli.lagnaChart.houses}
                    lagnaSignNumber={data.kundli.lagnaChart.lagnaSignNumber}
                    style={chartStyle}
                    size="lg"
                    title="Lagna D1"
                    ariaLabel={`Lagna D1 chart, ${data.summary.lagnaSign}`}
                    selectedHouse={d1SelectedHouse}
                    onHouseSelect={(house) => handleHouseClick("D1", house)}
                    showStyleToggle={false}
                    showToolbar={false}
                  />
                </div>
              )}

              {(chartView === "both" || chartView === "navamsa") && (
                <div
                  className={`${chartView === "both" ? "md:pl-6" : "mx-auto w-full max-w-105"
                    } ${mobileChart !== "navamsa" ? "hidden md:block" : ""}`}
                >
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-(--tone-text)">
                      Navamsa Chart · D9
                    </h3>
                    <span className="text-xs text-(--tone-body)">
                      Marriage &amp; Inner Strength
                    </span>
                  </div>
                  <KundliChart
                    houses={data.kundli.navamsaChart.houses}
                    lagnaSignNumber={data.kundli.navamsaChart.lagnaSignNumber}
                    style={chartStyle}
                    size="lg"
                    title="Navamsa D9"
                    ariaLabel="Navamsa D9 divisional chart"
                    selectedHouse={d9SelectedHouse}
                    onHouseSelect={(house) => handleHouseClick("D9", house)}
                    showStyleToggle={false}
                    showToolbar={false}
                  />
                </div>
              )}
            </div>

            {/* Active Cross-Chart Planet Sync Banner */}
            {selectedPlanetId && syncedD1Planet && syncedD9Planet && (
              <div
                className={`mt-6 flex flex-wrap items-center justify-between gap-3 border-l-2 py-2 pl-4 text-xs sm:text-sm ${accentBorder} ${surfaceTint}`}
              >
                <p className="text-(--tone-text)">
                  <span className="font-semibold">
                    Highlighting {syncedD1Planet.name}:
                  </span>{" "}
                  D1 House {syncedD1Planet.house} ({syncedD1Planet.signName}) ↔{" "}
                  D9 House {syncedD9Planet.house} ({syncedD9Planet.signName})
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedPlanetId(null)}
                  className={`inline-flex items-center gap-1 pr-3 text-xs font-semibold hover:underline ${accentText}`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear sync</span>
                </button>
              </div>
            )}
          </div>

          {/* Live Bhava & Graha Inspector Panel */}
          <aside
            aria-label="House inspector"
            className={`${chartView === "both" ? "lg:col-span-4" : "lg:col-span-5"
              } border-t pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 ${ruleClass}`}
          >


            {/* Bhava Heading & Summary */}
            {activeHouse && (
              <div className="mt-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-xl font-bold text-(--tone-text)">
                    {activeMeaning.title}
                  </h3>
                  <span className={`text-xs font-semibold ${accentText}`}>
                    {activeHouse.signName}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-(--tone-body)">
                  {activeMeaning.summary}
                </p>

                {/* Occupants List */}
                <div className={`mt-5 border-t pt-4 ${ruleClass}`}>
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-(--tone-body) uppercase">
                    Grahas in House {activeHouse.house} ({inspectorTarget.chart})
                  </p>

                  {activeHouse.planets.length === 0 ? (
                    <p className="mt-3 text-xs text-(--tone-body)">
                      No Grahas placed in this Bhava in {inspectorTarget.chart}.
                    </p>
                  ) : (
                    <ul className={`mt-2 divide-y ${divideClass}`}>
                      {activeHouse.planets.map((planet) => {
                        const dignity = getPlanetDignity(
                          planet.id,
                          planet.signNumber,
                        );
                        const tableRow = jyotish.tableByPlanet.get(planet.id);
                        const isVargottama = jyotish.vargottamaIds.has(planet.id);
                        const otherChart: "D1" | "D9" =
                          inspectorTarget.chart === "D1" ? "D9" : "D1";
                        const otherPlacement =
                          otherChart === "D9"
                            ? jyotish.d9ByPlanet.get(planet.id)
                            : jyotish.d1ByPlanet.get(planet.id);

                        return (
                          <li key={planet.id} className="py-3">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-(--tone-text)">
                                  {planet.name}
                                </span>
                                {planet.isRetrograde && (
                                  <span
                                    className={`text-[11px] font-bold ${retrogradeClass}`}
                                  >
                                    (R)
                                  </span>
                                )}
                                {isVargottama && (
                                  <span
                                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${ruleClass} ${accentText}`}
                                  >
                                    Vargottama
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-xs font-semibold ${dignityColorMap[dignity]}`}
                              >
                                {dignity}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-(--tone-body) tabular-nums">
                              {tableRow
                                ? `${tableRow.degree} · ${tableRow.nakshatra} (Pada ${tableRow.pada})`
                                : `${planet.degree} · ${planet.signName}`}
                            </p>

                            {otherPlacement && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPlanetId(planet.id);
                                  setInspectorTarget({
                                    chart: otherChart,
                                    houseNumber: otherPlacement.house,
                                  });
                                }}
                                className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium hover:underline ${accentText}`}
                              >
                                <span>
                                  In {otherChart}: House {otherPlacement.house} ·{" "}
                                  {shortSign(otherPlacement.signName)} →
                                </span>
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* 12-House Quick Matrix */}
                <div className={`mt-5 border-t pt-4 ${ruleClass}`}>
                  <div className="mb-2.5 flex items-center justify-between text-[11px]">
                    <span className="font-semibold tracking-[0.12em] text-(--tone-body) uppercase">
                      Jump to Bhava
                    </span>
                    <span className="text-(--tone-body)">
                      Dot = occupied
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {inspectorHouses.map((h) => {
                      const isCurrent = activeHouse.house === h.house;
                      const hasPlanets = h.planets.length > 0;
                      return (
                        <button
                          key={h.house}
                          type="button"
                          aria-label={`Inspect House ${h.house}`}
                          aria-pressed={isCurrent}
                          onClick={() => {
                            setSelectedPlanetId(null);
                            setInspectorTarget((prev) => ({
                              ...prev,
                              houseNumber: h.house,
                            }));
                          }}
                          className={`relative flex h-9 items-center justify-center rounded-md border text-xs font-semibold tabular-nums transition-colors ${isCurrent
                            ? `${accentBorder} ${accentBgSoft} ${accentText}`
                            : `${ruleClass} text-(--tone-body) hover:text-(--tone-text)`
                            }`}
                        >
                          {h.house}
                          {hasPlanets && (
                            <span
                              aria-hidden="true"
                              className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${isNight ? "bg-gold" : "bg-brown"
                                }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* C. GRAHA STHITI — SORTABLE & FILTERABLE PLANETARY LEDGER              */}
      {/* ===================================================================== */}
      <section aria-labelledby="graha-sthiti-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="graha-sthiti-heading"
              className="font-heading text-xl font-bold text-(--tone-text) sm:text-2xl"
            >
              Graha Sthiti
            </h2>

          </div>


        </div>

        {/* Accessible Responsive Table (WCAG + Modern Web Guidance) */}
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="graha-sthiti-heading"
          className={`w-full overflow-x-auto rounded-xl border ${ruleClass}`}
        >
          <table className="w-full min-w-175 border-collapse text-left text-sm">
            <caption className="sr-only">
              Sidereal planetary longitudes, nakshatras, D1 houses, D9 placements,
              and dignities
            </caption>
            <thead className="sticky top-0 z-10">
              <tr
                className={`border-b bg-(--tone-surface) ${ruleClass}`}
              >
                <th
                  scope="col"
                  aria-sort={getAriaSort("planet")}
                  className="sticky left-0 z-20 bg-(--tone-surface) px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)]"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("planet")}
                    className="inline-flex items-center gap-1 hover:text-(--tone-text)"
                  >
                    <span>Planet</span>
                    {renderSortIcon("planet")}
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={getAriaSort("sign")}
                  className="px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("sign")}
                    className="inline-flex items-center gap-1 hover:text-(--tone-text)"
                  >
                    <span>Sign (D1)</span>
                    {renderSortIcon("sign")}
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={getAriaSort("degree")}
                  className="px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("degree")}
                    className="inline-flex items-center gap-1 hover:text-(--tone-text)"
                  >
                    <span>Degree</span>
                    {renderSortIcon("degree")}
                  </button>
                </th>
                <th
                  scope="col"
                  className="px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  Nakshatra (Pada)
                </th>
                <th
                  scope="col"
                  aria-sort={getAriaSort("house")}
                  className="px-3.5 py-3 text-center text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("house")}
                    className="inline-flex items-center gap-1 hover:text-(--tone-text)"
                  >
                    <span>D1 House</span>
                    {renderSortIcon("house")}
                  </button>
                </th>
                <th
                  scope="col"
                  className="px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  D9 Navamsa
                </th>
                <th
                  scope="col"
                  aria-sort={getAriaSort("dignity")}
                  className="px-3.5 py-3 text-xs font-semibold tracking-wider text-(--tone-body) uppercase"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("dignity")}
                    className="inline-flex items-center gap-1 hover:text-(--tone-text)"
                  >
                    <span>Dignity</span>
                    {renderSortIcon("dignity")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y bg-(--tone-card) ${divideClass}`}>
              {displayedPlanets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-xs text-(--tone-body)"
                  >
                    No planets match the selected filter.
                  </td>
                </tr>
              ) : (
                displayedPlanets.map((row) => {
                  const isSelected = selectedPlanetId === row.id;
                  const stickyRowBg = isSelected
                    ? isNight
                      ? "bg-[#1F1A11]"
                      : "bg-[#F4ECE0]"
                    : "bg-(--tone-card)";

                  return (
                    <tr
                      key={row.id}
                      onClick={() => handlePlanetSync(row.id)}
                      className={`cursor-pointer transition-colors ${isSelected
                        ? isNight
                          ? "bg-gold/10"
                          : "bg-brown/8"
                        : "hover:bg-(--tone-surface)/60"
                        }`}
                    >
                      <th
                        scope="row"
                        className={`sticky left-0 z-10 px-3.5 py-3 text-left font-medium shadow-[2px_0_6px_-2px_rgba(0,0,0,0.12)] ${stickyRowBg}`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlanetSync(row.id);
                          }}
                          className="inline-flex flex-wrap items-center gap-1.5 text-left font-semibold text-(--tone-text)"
                        >
                          <span>{row.planet}</span>
                          {row.retrograde && (
                            <span
                              className={`text-[11px] font-bold ${retrogradeClass}`}
                            >
                              (R)
                            </span>
                          )}
                          {row.isVargottama && (
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${ruleClass} ${accentText}`}
                            >
                              Vargottama
                            </span>
                          )}
                        </button>
                      </th>
                      <td className="px-3.5 py-3 text-(--tone-text)">
                        {row.sign}
                      </td>
                      <td className="px-3.5 py-3 text-(--tone-text) tabular-nums">
                        {row.degree}
                      </td>
                      <td className="px-3.5 py-3 text-(--tone-text)">
                        {row.nakshatra} ({row.pada})
                      </td>
                      <td className="px-3.5 py-3 text-center font-semibold text-(--tone-text) tabular-nums">
                        H{row.house}
                      </td>
                      <td className="px-3.5 py-3 text-xs text-(--tone-body) tabular-nums">
                        {row.d9House ? `H${row.d9House} · ${row.d9Sign}` : "—"}
                      </td>
                      <td className="px-3.5 py-3">
                        <span
                          className={`text-xs font-semibold ${dignityColorMap[row.dignity]}`}
                        >
                          {row.dignity}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tattva & Bhava Composition Instrument (D1) */}
        <div
          className={`mt-8 grid rounded-xl border bg-(--tone-card) lg:grid-cols-12 lg:divide-x ${ruleClass} ${divideClass}`}
        >
          {/* Left Panel: Tattva Balance + Elemental Compass */}
          <div className="p-5 sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                  Tattva Balance
                </h3>
                <p className="mt-0.5 text-xs text-(--tone-body)">
                  Elemental distribution across 9 Grahas (D1)
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                  Dominant
                </span>
                <span
                  className={`font-heading text-sm font-bold tabular-nums ${accentText}`}
                >
                  {jyotish.dominantElement.label} ·{" "}
                  {jyotish.dominantElement.pct}%
                </span>
              </div>
            </div>

            {(() => {
              const maxAxis = Math.max(
                3,
                ...jyotish.elements.map((e) => e.count),
              );
              const radiusFor = (count: number) =>
                12 + (count / maxAxis) * 28;
              const byKey = new Map(jyotish.elements.map((e) => [e.key, e]));
              const fireEl = byKey.get("Fire");
              const earthEl = byKey.get("Earth");
              const airEl = byKey.get("Air");
              const waterEl = byKey.get("Water");

              const rFire = radiusFor(fireEl?.count ?? 0);
              const rEarth = radiusFor(earthEl?.count ?? 0);
              const rAir = radiusFor(airEl?.count ?? 0);
              const rWater = radiusFor(waterEl?.count ?? 0);

              const cx = 84;
              const cy = 84;
              const pts = [
                `${cx},${cy - rFire}`,
                `${cx + rEarth},${cy}`,
                `${cx},${cy + rAir}`,
                `${cx - rWater},${cy}`,
              ].join(" ");

              const ringStroke = isNight
                ? "rgba(255,255,255,0.10)"
                : "rgba(124,77,43,0.14)";
              const axisStroke = isNight
                ? "rgba(255,255,255,0.14)"
                : "rgba(124,77,43,0.18)";
              const polyStroke = isNight ? "#FACC15" : "#7C4D2B";
              const polyFill = isNight
                ? "rgba(250,204,21,0.14)"
                : "rgba(124,77,43,0.12)";
              const labelFill = isNight ? "#B8ADA0" : "#5C5046";

              const getDotColor = (elKey: ElementKey) => {
                const el = byKey.get(elKey);
                if (!el) return polyStroke;
                return isNight ? el.colorDark : el.colorLight;
              };

              return (
                <div className="mt-5 grid items-center gap-6 sm:grid-cols-[168px_1fr]">
                  {/* Fine-Line Elemental Compass SVG */}
                  <svg
                    viewBox="0 0 168 168"
                    className="mx-auto h-42 w-42 shrink-0"
                    role="img"
                    aria-label={`Elemental compass: Fire ${fireEl?.count ?? 0}, Earth ${earthEl?.count ?? 0}, Air ${airEl?.count ?? 0}, Water ${waterEl?.count ?? 0}`}
                  >
                    {[16, 28, 40].map((r) => (
                      <circle
                        key={r}
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={ringStroke}
                        strokeWidth="0.75"
                      />
                    ))}
                    <line
                      x1={cx}
                      y1={cy - 44}
                      x2={cx}
                      y2={cy + 44}
                      stroke={axisStroke}
                      strokeWidth="0.75"
                    />
                    <line
                      x1={cx - 44}
                      y1={cy}
                      x2={cx + 44}
                      y2={cy}
                      stroke={axisStroke}
                      strokeWidth="0.75"
                    />

                    <polygon
                      points={pts}
                      fill={polyFill}
                      stroke={polyStroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />

                    <circle
                      cx={cx}
                      cy={cy - rFire}
                      r="2.75"
                      fill={getDotColor("Fire")}
                    />
                    <circle
                      cx={cx + rEarth}
                      cy={cy}
                      r="2.75"
                      fill={getDotColor("Earth")}
                    />
                    <circle
                      cx={cx}
                      cy={cy + rAir}
                      r="2.75"
                      fill={getDotColor("Air")}
                    />
                    <circle
                      cx={cx - rWater}
                      cy={cy}
                      r="2.75"
                      fill={getDotColor("Water")}
                    />

                    <text
                      x={cx}
                      y="24"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill={labelFill}
                    >
                      Agni
                    </text>
                    <text
                      x="130"
                      y={cy + 3}
                      textAnchor="start"
                      fontSize="9"
                      fontWeight="600"
                      fill={labelFill}
                    >
                      Prithvi
                    </text>
                    <text
                      x={cx}
                      y="148"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill={labelFill}
                    >
                      Vayu
                    </text>
                    <text
                      x="38"
                      y={cy + 3}
                      textAnchor="end"
                      fontSize="9"
                      fontWeight="600"
                      fill={labelFill}
                    >
                      Jala
                    </text>
                  </svg>

                  {/* 4 Hairline-Divided Tattva Rows */}
                  <div className={`divide-y ${divideClass}`}>
                    {jyotish.elements.map((el) => {
                      const elColor = isNight ? el.colorDark : el.colorLight;
                      return (
                        <div key={el.key} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {renderElementSymbol(el.key, elColor)}
                              <span className="text-sm font-semibold text-(--tone-text)">
                                {el.label}
                              </span>
                              <span className="text-xs text-(--tone-body)">
                                ({el.sanskrit})
                              </span>
                              <span className="hidden text-[11px] text-(--tone-body)/80 sm:inline">
                                · {el.trait}
                              </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 tabular-nums">
                              <span className="font-heading text-base font-bold text-(--tone-text)">
                                {el.count}
                              </span>
                              <span className="text-[11px] text-(--tone-body)">
                                {el.pct}%
                              </span>
                            </div>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {el.planets.length === 0 ? (
                              <span className="text-[11px] text-(--tone-body)/75">
                                None
                              </span>
                            ) : (
                              el.planets.map((p) => {
                                const active = selectedPlanetId === p.id;
                                const glyph =
                                  PLANET_DASHA_META[p.name]?.glyph ?? "";
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => handlePlanetSync(p.id)}
                                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${active
                                      ? `${accentBorder} ${accentBgSoft} font-semibold ${accentText}`
                                      : `${ruleClass} text-(--tone-body) hover:text-(--tone-text)`
                                      }`}
                                  >
                                    {glyph && (
                                      <span
                                        aria-hidden="true"
                                        style={{ color: elColor }}
                                      >
                                        {glyph}
                                      </span>
                                    )}
                                    <span>{p.id}</span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Panel: Bhava Architecture Matrix */}
          <div
            className={`border-t p-5 sm:p-6 lg:col-span-6 lg:border-t-0 ${ruleClass}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                  Bhava Architecture
                </h3>
                <p className="mt-0.5 text-xs text-(--tone-body)">
                  Planetary weight across classical house groups (D1)
                </p>
              </div>
              <span className="text-[11px] text-(--tone-body)">
                Click any house to inspect
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {jyotish.houseArchetypes.map((group) => (
                <div
                  key={group.label}
                  className={`rounded-lg border p-3.5 ${ruleClass} ${surfaceTint}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-heading text-base font-bold text-(--tone-text)">
                        {group.label}
                      </h4>
                      <p className="text-[11px] text-(--tone-body)">
                        {group.role}
                      </p>
                    </div>
                    <span
                      className={`font-heading text-2xl leading-none font-bold tabular-nums ${accentText}`}
                    >
                      {group.count}
                    </span>
                  </div>

                  <div
                    className={`mt-3 grid gap-1.5 ${group.houseCells.length === 4
                      ? "grid-cols-4"
                      : "grid-cols-3"
                      }`}
                  >
                    {group.houseCells.map((cell) => {
                      const occupied = cell.planets.length > 0;
                      const isInspected =
                        inspectorTarget.chart === "D1" &&
                        inspectorTarget.houseNumber === cell.houseNumber &&
                        !selectedPlanetId;

                      return (
                        <button
                          key={cell.houseNumber}
                          type="button"
                          aria-label={`Inspect House ${cell.houseNumber} in D1`}
                          aria-pressed={isInspected}
                          onClick={() => {
                            setSelectedPlanetId(null);
                            setInspectorTarget({
                              chart: "D1",
                              houseNumber: cell.houseNumber,
                            });
                          }}
                          className={`flex flex-col items-center justify-center rounded-md border px-1 py-1.5 text-center transition-colors ${isInspected
                            ? `${accentBorder} ${accentBgSoft}`
                            : occupied
                              ? `${ruleClass} bg-(--tone-card) hover:border-(--tone-text)/40`
                              : `${ruleClass} opacity-75 hover:opacity-100`
                            }`}
                        >
                          <span
                            className={`font-mono text-[10px] font-semibold tabular-nums ${isInspected ? accentText : "text-(--tone-body)"
                              }`}
                          >
                            H{cell.houseNumber}
                          </span>
                          <span
                            className={`mt-0.5 text-[11px] font-semibold ${occupied
                              ? "text-(--tone-text)"
                              : "text-(--tone-body)/65"
                              }`}
                          >
                            {occupied
                              ? cell.planets.map((p) => p.id).join(" ")
                              : "—"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* D. VIMSHOTTARI DASHA — PLANETARY EPOCH CHRONOMETER & INTERVAL TIMELINE */}
      {/* ===================================================================== */}
      <section aria-labelledby="dasha-explorer-heading" className="space-y-6">
        {/* Part 1: Header & Active 3-Tier Alignment Strip */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="dasha-explorer-heading"
              className="font-heading text-xl font-bold text-(--tone-text) sm:text-2xl"
            >
              Vimshottari Dasha
            </h2>
            <p className="mt-1 text-xs text-(--tone-body) sm:text-sm">
              120-Year Planetary Cycle · Balance at birth:{" "}
              <span className="font-medium text-(--tone-text)">
                {data.kundli.vimshottariHighlight.balanceAtBirth}
              </span>
            </p>
          </div>

          {defaultMaha && activeMaha?.lord !== defaultMaha.lord && (
            <button
              type="button"
              onClick={() => selectMahadasha(defaultMaha.lord)}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors hover:bg-(--tone-surface) ${accentBorder} ${accentText}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isNight ? "bg-gold" : "bg-emerald-600"
                  }`}
                aria-hidden="true"
              />
              <span>Jump to Current ({defaultMaha.lord})</span>
            </button>
          )}
        </div>

        {/* Active 3-Tier Alignment Cascade Strip ("Now" Chronometer) */}
        {(() => {
          const runningMd = defaultMaha;
          const runningAd = defaultRunningAntar;
          const runningPd = runningAd?.pratyantars?.find(
            (p) => p.status === "Running",
          );
          const pct = runningMd?.progressPercent ?? 0;
          const ringRadius = 18;
          const ringCirc = 2 * Math.PI * ringRadius;
          const ringOffset = ringCirc * (1 - pct / 100);

          const mdMeta =
            PLANET_DASHA_META[data.kundli.vimshottariHighlight.mahadasha];
          const adMeta =
            PLANET_DASHA_META[data.kundli.vimshottariHighlight.antardasha];
          const pdMeta =
            PLANET_DASHA_META[data.kundli.vimshottariHighlight.pratyantar];

          return (
            <div
              className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:p-5 md:flex-row md:items-center ${ruleClass} ${surfaceTint}`}
            >
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center sm:gap-2.5">
                {/* Tier 1: Mahadasha */}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                    Mahadasha
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-heading text-base font-bold text-(--tone-text)">
                    <span className={accentText} aria-hidden="true">
                      {mdMeta?.glyph ?? "✦"}
                    </span>
                    <span className="truncate">
                      {data.kundli.vimshottariHighlight.mahadasha}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-(--tone-body) tabular-nums">
                    {runningMd
                      ? `${extractYear(runningMd.startDate)} – ${extractYear(runningMd.endDate)}`
                      : "Current Era"}
                  </p>
                </div>

                <ChevronRight
                  className="hidden h-4 w-4 text-(--tone-body)/60 sm:block"
                  aria-hidden="true"
                />

                {/* Tier 2: Antardasha */}
                <div className={`min-w-0 border-t pt-2.5 sm:border-t-0 sm:pt-0 ${ruleClass}`}>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                    Antardasha
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-heading text-base font-bold text-(--tone-text)">
                    <span className={accentText} aria-hidden="true">
                      {adMeta?.glyph ?? "✦"}
                    </span>
                    <span className="truncate">
                      {data.kundli.vimshottariHighlight.antardasha}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-(--tone-body) tabular-nums">
                    {runningAd
                      ? `${formatReadableDate(runningAd.startDate)} – ${formatReadableDate(runningAd.endDate)}`
                      : "Active Sub-Period"}
                  </p>
                </div>

                <ChevronRight
                  className="hidden h-4 w-4 text-(--tone-body)/60 sm:block"
                  aria-hidden="true"
                />

                {/* Tier 3: Pratyantar */}
                <div className={`min-w-0 border-t pt-2.5 sm:border-t-0 sm:pt-0 ${ruleClass}`}>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                    Pratyantar
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-heading text-base font-bold text-(--tone-text)">
                    <span className={accentText} aria-hidden="true">
                      {pdMeta?.glyph ?? "✦"}
                    </span>
                    <span className="truncate">
                      {data.kundli.vimshottariHighlight.pratyantar}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-(--tone-body) tabular-nums">
                    {runningPd
                      ? `${formatReadableDate(runningPd.startDate)} – ${formatReadableDate(runningPd.endDate)}`
                      : "Active Micro-Period"}
                  </p>
                </div>
              </div>

              {/* Mini Radial Elapsed Dial */}
              <div
                className={`flex items-center gap-3 border-t pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-5 ${ruleClass}`}
              >
                <svg
                  viewBox="0 0 44 44"
                  className="h-11 w-11 shrink-0"
                  aria-hidden="true"
                >
                  <circle
                    cx="22"
                    cy="22"
                    r={ringRadius}
                    fill="none"
                    stroke={
                      isNight
                        ? "rgba(255,255,255,0.12)"
                        : "rgba(124,77,43,0.16)"
                    }
                    strokeWidth="3"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r={ringRadius}
                    fill="none"
                    stroke={isNight ? "#FACC15" : "#7C4D2B"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 22 22)"
                  />
                  <text
                    x="22"
                    y="25.5"
                    textAnchor="middle"
                    className="fill-current text-[10px] font-bold tabular-nums"
                    style={{
                      fill: isNight ? "#FAF7F2" : "#1C1510",
                    }}
                  >
                    {pct}%
                  </text>
                </svg>
                <div className="text-xs">
                  <span className="block font-semibold text-(--tone-text)">
                    Era Elapsed
                  </span>
                  <span className="text-[11px] text-(--tone-body)">
                    {runningMd?.lord ?? "Current"} ({runningMd?.years ?? 0}y)
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Part 2: Interactive 120-Year Planetary Epoch Track */}
        <div>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-(--tone-body)">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold tracking-[0.12em] uppercase">
                120-Year Epoch Track
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-(--tone-body)/35" />
                Past
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isNight ? "bg-gold" : "bg-emerald-600"
                    }`}
                />
                Active Era
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm border border-(--tone-body)/50" />
                Upcoming
              </span>
            </div>
            {data.kundli.mahadashas.length > 0 && (
              <span className="tabular-nums">
                {extractYear(data.kundli.mahadashas[0].startDate)} –{" "}
                {extractYear(
                  data.kundli.mahadashas[data.kundli.mahadashas.length - 1]
                    .endDate,
                )}
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto pb-1">
            <div
              role="tablist"
              aria-label="120-year Mahadasha epochs"
              className={`flex min-w-185 overflow-hidden rounded-xl border ${ruleClass} ${surfaceTint}`}
            >
              {data.kundli.mahadashas.map((maha) => {
                const isSelected = activeMaha?.lord === maha.lord;
                const isRunning = maha.status === "Running";
                const isPast = maha.status === "Past";
                const meta = PLANET_DASHA_META[maha.lord];
                const barColor = isNight
                  ? (meta?.colorDark ?? "#FACC15")
                  : (meta?.colorLight ?? "#7C4D2B");

                return (
                  <button
                    key={maha.lord}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectMahadasha(maha.lord)}
                    style={{ flexGrow: maha.years }}
                    className={`relative flex min-w-17 flex-col justify-between border-r px-2.5 pt-3 pb-2.5 text-left transition-colors last:border-r-0 ${ruleClass} ${isSelected
                      ? accentBgSoft
                      : isRunning
                        ? isNight
                          ? "bg-white/[0.035]"
                          : "bg-brown/[0.035]"
                        : "hover:bg-(--tone-surface)"
                      }`}
                  >
                    {/* Top Planetary Color Accent Bar */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-0.75 transition-opacity ${isSelected || isRunning
                        ? "opacity-100"
                        : isPast
                          ? "opacity-35"
                          : "opacity-65"
                        }`}
                      style={{ backgroundColor: barColor }}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-1">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${isPast && !isSelected
                          ? "text-(--tone-body)"
                          : "text-(--tone-text)"
                          }`}
                      >
                        <span aria-hidden="true" style={{ color: barColor }}>
                          {meta?.glyph ?? "✦"}
                        </span>
                        <span>
                          {maha.years >= 16
                            ? maha.lord
                            : (meta?.short ?? maha.lord.slice(0, 2))}
                        </span>
                      </span>
                      {isRunning && (
                        <span
                          aria-label="Currently running"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${isNight ? "bg-gold" : "bg-emerald-600"
                            }`}
                        />
                      )}
                    </div>

                    <div className="relative z-10 mt-1.5 flex items-baseline justify-between gap-1 text-[10px] text-(--tone-body) tabular-nums">
                      <span>{maha.years}y</span>
                      <span>{extractYear(maha.startDate)}</span>
                    </div>

                    {/* Running Epoch Elapsed Fill & NOW Marker */}
                    {isRunning && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 opacity-12"
                          style={{
                            width: `${maha.progressPercent}%`,
                            backgroundColor: barColor,
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute top-0.75 bottom-0 z-0 w-px opacity-35 ${isNight ? "bg-gold" : "bg-brown"
                            }`}
                          style={{ left: `${maha.progressPercent}%` }}
                        />
                      </>
                    )}

                    {/* Active Non-Color Bottom Indicator */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-0.5 ${isNight ? "bg-gold" : "bg-brown"
                          }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Part 3: Selected Mahadasha — Antardasha Interval Timeline & Pratyantardasha Stepper */}
        {activeMaha &&
          (() => {
            const activeIdx = data.kundli.mahadashas.findIndex(
              (m) => m.lord === activeMaha.lord,
            );
            const prevMaha =
              activeIdx > 0 ? data.kundli.mahadashas[activeIdx - 1] : null;
            const nextMaha =
              activeIdx >= 0 && activeIdx < data.kundli.mahadashas.length - 1
                ? data.kundli.mahadashas[activeIdx + 1]
                : null;

            const mahaMeta = PLANET_DASHA_META[activeMaha.lord];
            const mahaColor = isNight
              ? (mahaMeta?.colorDark ?? "#FACC15")
              : (mahaMeta?.colorLight ?? "#7C4D2B");

            const startYear = extractYear(activeMaha.startDate);
            const endYear = extractYear(activeMaha.endDate);
            const midYear = String(
              Math.round((Number(startYear) + Number(endYear)) / 2),
            );

            const mahaStartDay = parseIsoToDayNumber(activeMaha.startDate);
            const mahaEndDay = parseIsoToDayNumber(activeMaha.endDate);
            const totalMahaDays = Math.max(1, mahaEndDay - mahaStartDay);

            return (
              <div
                className={`rounded-xl border bg-(--tone-card) ${ruleClass}`}
              >
                {/* Selected Epoch Banner */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 sm:px-6 ${ruleClass}`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-lg font-bold ${ruleClass} ${surfaceTint}`}
                      style={{ color: mahaColor }}
                    >
                      {mahaMeta?.glyph ?? "✦"}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                          {activeMaha.lord} Mahadasha · {activeMaha.years} Years
                        </h3>
                        <span className="text-xs text-(--tone-body) tabular-nums">
                          ({formatReadableDate(activeMaha.startDate)} –{" "}
                          {formatReadableDate(activeMaha.endDate)})
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-(--tone-body)">
                        {mahaMeta?.theme ??
                          "Planetary influence & sub-period progression"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold ${activeMaha.status === "Running"
                        ? accentText
                        : "text-(--tone-body)"
                        }`}
                    >
                      {activeMaha.status === "Running"
                        ? `Running · ${activeMaha.progressPercent}% elapsed`
                        : activeMaha.status === "Past"
                          ? "Completed"
                          : "Upcoming"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous Mahadasha"
                        disabled={!prevMaha}
                        onClick={() =>
                          prevMaha && selectMahadasha(prevMaha.lord)
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:bg-(--tone-surface) disabled:cursor-not-allowed disabled:opacity-40 ${ruleClass} text-(--tone-text)`}
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next Mahadasha"
                        disabled={!nextMaha}
                        onClick={() =>
                          nextMaha && selectMahadasha(nextMaha.lord)
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:bg-(--tone-surface) disabled:cursor-not-allowed disabled:opacity-40 ${ruleClass} text-(--tone-text)`}
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Timeline Scale Header */}
                <div
                  className={`hidden border-b px-4 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase md:grid md:grid-cols-12 md:items-center md:gap-4 sm:px-6 ${ruleClass} ${surfaceTint}`}
                >
                  <div className="md:col-span-3">Antardasha (Bhukti)</div>
                  <div className="flex items-center justify-between md:col-span-6 tabular-nums">
                    <span>{startYear}</span>
                    <span>{midYear}</span>
                    <span>{endYear}</span>
                  </div>
                  <div className="text-right md:col-span-3">
                    Period &amp; Duration
                  </div>
                </div>

                {/* Antardasha Interval Lanes */}
                <div className={`divide-y ${divideClass}`}>
                  {activeMaha.antardashas.map((antar) => {
                    const key = `${activeMaha.lord}-${antar.lord}`;
                    const hasPratyantars = Boolean(
                      antar.pratyantars && antar.pratyantars.length > 0,
                    );
                    const isExpanded = expandedAntarKey === key;
                    const isRunning = antar.status === "Running";

                    const antarMeta = PLANET_DASHA_META[antar.lord];
                    const antarColor = isNight
                      ? (antarMeta?.colorDark ?? "#FACC15")
                      : (antarMeta?.colorLight ?? "#7C4D2B");

                    const startDay = parseIsoToDayNumber(antar.startDate);
                    const endDay = parseIsoToDayNumber(antar.endDate);
                    const rawLeft =
                      ((startDay - mahaStartDay) / totalMahaDays) * 100;
                    const rawWidth = ((endDay - startDay) / totalMahaDays) * 100;
                    const leftPct = Math.max(0, Math.min(96, rawLeft));
                    const widthPct = Math.max(
                      4,
                      Math.min(100 - leftPct, rawWidth),
                    );

                    const durationLabel = formatDurationSpan(
                      antar.startDate,
                      antar.endDate,
                    );

                    return (
                      <div key={key} className="px-4 py-3.5 sm:px-6">
                        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:items-center md:gap-4">
                          {/* Left Cell: Lord + PD Toggle */}
                          <div className="flex items-center justify-between gap-2 md:col-span-3">
                            <div className="flex items-center gap-2">
                              {hasPratyantars ? (
                                <button
                                  type="button"
                                  aria-expanded={isExpanded}
                                  onClick={() =>
                                    setExpandedAntarKey(isExpanded ? null : key)
                                  }
                                  className="inline-flex items-center gap-1.5 text-left font-semibold text-(--tone-text) hover:opacity-85"
                                >
                                  {isExpanded ? (
                                    <ChevronDown
                                      className={`h-4 w-4 shrink-0 ${accentText}`}
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <ChevronRight
                                      className="h-4 w-4 shrink-0 text-(--tone-body)"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span
                                    aria-hidden="true"
                                    className="text-sm"
                                    style={{ color: antarColor }}
                                  >
                                    {antarMeta?.glyph ?? "✦"}
                                  </span>
                                  <span className="text-sm">{antar.lord}</span>
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1.5 pl-5.5 font-semibold text-(--tone-text)">
                                  <span
                                    aria-hidden="true"
                                    className="text-sm"
                                    style={{ color: antarColor }}
                                  >
                                    {antarMeta?.glyph ?? "✦"}
                                  </span>
                                  <span className="text-sm">{antar.lord}</span>
                                </div>
                              )}

                              {isRunning && (
                                <span
                                  className={`text-[10px] font-bold tracking-wider uppercase ${accentText}`}
                                >
                                  NOW
                                </span>
                              )}
                            </div>

                            {hasPratyantars && antar.pratyantars && (
                              <span className="text-[11px] text-(--tone-body)">
                                {antar.pratyantars.length} sub-periods
                              </span>
                            )}
                          </div>

                          {/* Middle Cell: Visual Gantt Interval Track */}
                          <div className="md:col-span-6">
                            <div
                              className={`relative h-2.5 w-full overflow-hidden rounded-sm ${isNight ? "bg-white/6" : "bg-[#EFE8DC]"
                                }`}
                            >
                              <div
                                className={`absolute top-0 bottom-0 rounded-sm transition-all ${antar.status === "Running"
                                  ? "opacity-100"
                                  : antar.status === "Past"
                                    ? "opacity-45"
                                    : "opacity-75"
                                  }`}
                                style={{
                                  left: `${leftPct}%`,
                                  width: `${widthPct}%`,
                                  backgroundColor: antarColor,
                                }}
                                title={`${activeMaha.lord} / ${antar.lord}: ${formatReadableDate(antar.startDate)} – ${formatReadableDate(antar.endDate)} (${durationLabel})`}
                              />

                              {activeMaha.status === "Running" && (
                                <span
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute top-0 bottom-0 w-px border-l border-dashed ${isNight ? "border-gold" : "border-brown"
                                    }`}
                                  style={{
                                    left: `${activeMaha.progressPercent}%`,
                                  }}
                                />
                              )}
                            </div>
                          </div>

                          {/* Right Cell: Date Span & Computed Duration */}
                          <div className="flex items-baseline justify-between gap-2 text-xs md:col-span-3 md:justify-end">
                            <span className="text-(--tone-body) tabular-nums">
                              {formatReadableDate(antar.startDate)} –{" "}
                              {formatReadableDate(antar.endDate)}
                            </span>
                            <span className="font-semibold text-(--tone-text) tabular-nums">
                              {durationLabel}
                            </span>
                          </div>
                        </div>

                        {/* Expandable 3rd-Tier Pratyantardasha Connected Stepper */}
                        {hasPratyantars && isExpanded && antar.pratyantars && (
                          <div
                            className={`mt-3.5 rounded-lg border p-3.5 sm:p-4 ${ruleClass} ${surfaceTint}`}
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[11px] font-semibold tracking-[0.12em] text-(--tone-body) uppercase">
                                Pratyantardasha Sub-Periods · {activeMaha.lord}{" "}
                                › {antar.lord}
                              </p>
                              <span className="text-[11px] text-(--tone-body) tabular-nums">
                                {antar.pratyantars.length} phases
                              </span>
                            </div>

                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              {antar.pratyantars.map((pd, idx) => {
                                const pdMeta = PLANET_DASHA_META[pd.lord];
                                const pdColor = isNight
                                  ? (pdMeta?.colorDark ?? "#FACC15")
                                  : (pdMeta?.colorLight ?? "#7C4D2B");
                                const pdRunning = pd.status === "Running";

                                return (
                                  <div
                                    key={`${key}-${pd.lord}-${pd.startDate}`}
                                    className={`relative overflow-hidden rounded-lg border bg-(--tone-card) p-3 ${pdRunning ? accentBorder : ruleClass
                                      }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`absolute inset-x-0 top-0 h-0.5 ${pdRunning ? "opacity-100" : "opacity-65"
                                        }`}
                                      style={{ backgroundColor: pdColor }}
                                    />

                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-mono text-[10px] text-(--tone-body) tabular-nums">
                                          {String(idx + 1).padStart(2, "0")}
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="text-xs"
                                          style={{ color: pdColor }}
                                        >
                                          {pdMeta?.glyph ?? "✦"}
                                        </span>
                                        <span className="text-sm font-semibold text-(--tone-text)">
                                          {pd.lord}
                                        </span>
                                      </div>

                                      {pdRunning ? (
                                        <span
                                          className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase ${accentText}`}
                                        >
                                          <span
                                            className={`h-1.5 w-1.5 rounded-full ${isNight
                                              ? "bg-gold"
                                              : "bg-emerald-600"
                                              }`}
                                          />
                                          Running
                                        </span>
                                      ) : (
                                        <span className="text-[11px] font-medium text-(--tone-body) tabular-nums">
                                          {formatDurationSpan(
                                            pd.startDate,
                                            pd.endDate,
                                          )}
                                        </span>
                                      )}
                                    </div>

                                    <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[11px] text-(--tone-body) tabular-nums">
                                      <span>
                                        {formatReadableDate(pd.startDate)} –{" "}
                                        {formatReadableDate(pd.endDate)}
                                      </span>
                                      {pdRunning && (
                                        <span className="font-medium text-(--tone-text)">
                                          {formatDurationSpan(
                                            pd.startDate,
                                            pd.endDate,
                                          )}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
      </section>
    </div>
  );
}
