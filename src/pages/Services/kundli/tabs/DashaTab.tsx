import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Clock,
} from "lucide-react";
import AnimatedShinyText from "../../../../components/ui/AnimatedShinyText";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import MagicCard from "../../../../components/ui/MagicCard";
import SegmentedControl, {
  type SegmentedOption,
} from "../../../../components/ui/SegmentedControl";
import { useTheme } from "../../../../hooks/useTheme";
import VargaChartSvg from "../components/VargaChartSvg";
import { HOUSE_MEANINGS } from "../components/kundliChartUtils";
import {
  DASHA_SYSTEM_META,
  getDashaLordGuide,
  type DashaSystem,
} from "../data/dashaPeriods";
import type { ChartStyle, MockKundliResult } from "../types/kundli";

interface DashaTabProps {
  data: MockKundliResult;
}

const CHART_STYLE_KEY = "astro:kundliChartStyle";

const SYSTEM_OPTIONS: SegmentedOption<DashaSystem>[] = [
  { value: "vimshottari", label: "Vimshottari" },
  { value: "yogini", label: "Yogini" },
  { value: "char", label: "Char" },
];

const CHART_STYLE_OPTIONS: SegmentedOption<ChartStyle>[] = [
  { value: "north", label: "North" },
  { value: "south", label: "South" },
];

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

export default function DashaTab({ data }: DashaTabProps) {
  const { isNight } = useTheme();
  const [system, setSystem] = useState<DashaSystem>("vimshottari");
  const [expandedLord, setExpandedLord] = useState<string | null>(null);
  const [expandedAntarKey, setExpandedAntarKey] = useState<string | null>(null);
  const [drilledLord, setDrilledLord] = useState<string | null>(null);
  const [chartStyle, setChartStyle] = useState<ChartStyle>(() => {
    try {
      const saved = window.localStorage.getItem(CHART_STYLE_KEY);
      return saved === "south" ? "south" : "north";
    } catch {
      return "north";
    }
  });

  const handleChartStyleChange = (next: ChartStyle) => {
    setChartStyle(next);
    try {
      window.localStorage.setItem(CHART_STYLE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSystemChange = (next: DashaSystem) => {
    setSystem(next);
    setExpandedLord(null);
    setExpandedAntarKey(null);
    setDrilledLord(null);
  };

  const list = data.dasha[system];
  const systemMeta = DASHA_SYSTEM_META[system];

  const runningMaha = useMemo(
    () => list.find((m) => m.status === "Running") ?? list[0] ?? null,
    [list],
  );

  const runningAntar = useMemo(
    () =>
      runningMaha?.antardashas.find((a) => a.status === "Running") ??
      runningMaha?.antardashas[0] ??
      null,
    [runningMaha],
  );

  const planetPlacementByName = useMemo(() => {
    const map = new Map<
      string,
      MockKundliResult["kundli"]["planetsTable"][number]
    >();
    for (const row of data.kundli.planetsTable) {
      const base = row.planet.split(" ")[0]?.toLowerCase() ?? "";
      if (base) map.set(base, row);
    }
    return map;
  }, [data.kundli.planetsTable]);

  const drilledMaha = useMemo(
    () =>
      drilledLord ? (list.find((m) => m.lord === drilledLord) ?? null) : null,
    [list, drilledLord],
  );

  // Theme tokens consistent with AshtakvargaTab, KpTab, and ChartsTab
  const accentText = isNight ? "text-gold" : "text-brown";
  const ruleClass = isNight ? "border-white/12" : "border-[#DDD3C3]";
  const divideClass = isNight ? "divide-white/10" : "divide-[#E5DDD0]";
  const surfaceTint = isNight ? "bg-white/[0.03]" : "bg-[#FAF7F2]/90";
  const shineColors = isNight
    ? ["#FACC15", "#F59E0B"]
    : ["#B45309", "#7C4D2B"];

  if (list.length === 0) {
    return (
      <div
        className={`rounded-2xl border p-8 text-center ${ruleClass} ${surfaceTint}`}
      >
        <p className="font-heading text-lg font-semibold text-(--tone-text)">
          No Dasha Timeline Available
        </p>
        <p className="mt-1 text-sm text-(--tone-body)">
          Generate a Kundli report to view your Mahadasha periods.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. COMPACT EDITORIAL HEADER                                         */}
      {/* =================================================================== */}
      <div
        className={`flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between ${ruleClass}`}
      >
        <div>
          <AnimatedShinyText
            className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${accentText}`}
          >
            Planetary Timing · {systemMeta.basis}
          </AnimatedShinyText>
          <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
            Mahadasha Periods
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-(--tone-body)">
            {systemMeta.description}
          </p>
        </div>

        <SegmentedControl<DashaSystem>
          options={SYSTEM_OPTIONS}
          value={system}
          onChange={handleSystemChange}
          ariaLabel="Dasha timing system"
          isNight={isNight}
          size="sm"
        />
      </div>

      {/* =================================================================== */}
      {/* 2. VIMSHOTTARI VIEW: ACTIVE STRIP + 3-COL MAHADASHA GRID            */}
      {/* =================================================================== */}
      {system === "vimshottari" && (
        <div className="space-y-5">
          {/* Clean Active Chapter Strip */}
          {runningMaha && (
            <div
              className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                isNight
                  ? "border-gold/35 bg-gold/[0.06]"
                  : "border-brown/30 bg-[#FAF7F2]"
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold tracking-wider uppercase ${accentText}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isNight ? "bg-gold" : "bg-emerald-600"
                      }`}
                      aria-hidden="true"
                    />
                    Current Period
                  </span>
                  <span className="text-(--tone-body)">·</span>
                  <span className="inline-flex items-center gap-1 text-(--tone-body) tabular-nums">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {data.dasha.currentSummary.dates}
                  </span>
                </div>

                <p className="font-heading text-lg font-bold text-(--tone-text)">
                  {runningMaha.lord} Mahadasha
                  {runningAntar ? (
                    <span className={`font-semibold ${accentText}`}>
                      {" "}
                      › {runningAntar.lord} Antardasha
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:shrink-0">
                <div className="text-xs text-(--tone-body)">
                  Balance at birth:{" "}
                  <span className="font-semibold text-(--tone-text)">
                    {data.kundli.vimshottariHighlight.balanceAtBirth}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-(--tone-border)">
                    <div
                      style={{ width: `${runningMaha.progressPercent}%` }}
                      className={`h-full rounded-full ${
                        isNight ? "bg-gold" : "bg-brown"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-(--tone-text) tabular-nums">
                    {runningMaha.progressPercent}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 3-Column Scannable Mahadasha Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.map((maha, idx) => {
              const guide = getDashaLordGuide(system, maha.lord);
              const color = isNight ? guide.colorDark : guide.colorLight;
              const isRunning = maha.status === "Running";
              const isExpanded = expandedLord === maha.lord;
              const natal = planetPlacementByName.get(maha.lord.toLowerCase());
              const natalHouseMeaning = natal
                ? HOUSE_MEANINGS[natal.house]
                : undefined;

              return (
                <BlurFade
                  key={`vim-${maha.lord}`}
                  delay={Math.min(idx * 0.035, 0.28)}
                  direction="up"
                  inView
                >
                  <MagicCard
                    gradientSize={220}
                    gradientColor={
                      isNight
                        ? "rgba(250, 204, 21, 0.12)"
                        : "rgba(180, 120, 40, 0.1)"
                    }
                    gradientFrom={shineColors[0]}
                    gradientTo={shineColors[1]}
                    borderColor={
                      isRunning
                        ? isNight
                          ? "rgba(250, 204, 21, 0.45)"
                          : "rgba(124, 77, 43, 0.5)"
                        : isNight
                          ? "rgba(255, 255, 255, 0.12)"
                          : "rgba(186, 162, 128, 0.45)"
                    }
                    surfaceClassName={
                      isRunning
                        ? isNight
                          ? "bg-linear-to-br from-[#241D11]/80 via-[#16110B]/75 to-[#1E170C]/80 backdrop-blur-xl"
                          : "bg-linear-to-br from-white/85 via-[#FFFBF0]/75 to-[#F8EED2]/70 backdrop-blur-xl"
                        : isNight
                          ? "bg-linear-to-br from-white/[0.06] via-[#15110B]/70 to-[#120E09]/75 backdrop-blur-xl"
                          : "bg-linear-to-br from-white/75 via-white/60 to-[#FAF4E8]/65 backdrop-blur-xl"
                    }
                    className="h-full rounded-2xl transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    {isRunning && (
                      <BorderBeam
                        size={110}
                        duration={9}
                        colorFrom={shineColors[0]}
                        colorTo={shineColors[1]}
                        borderWidth={1.5}
                      />
                    )}

                    <article className="flex h-full flex-col justify-between p-5">
                      <div className="space-y-3">
                        {/* Header */}
                        <header className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-base font-bold ${ruleClass} ${surfaceTint}`}
                              style={{ color }}
                            >
                              {guide.glyph}
                            </span>
                            <div>
                              <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                                {maha.lord} Mahadasha
                              </h3>
                              <p className="text-[11px] text-(--tone-body) tabular-nums">
                                {formatReadableDate(maha.startDate)} –{" "}
                                {formatReadableDate(maha.endDate)} ·{" "}
                                {maha.years} yrs
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                              isRunning
                                ? isNight
                                  ? "border-gold bg-gold text-black"
                                  : "border-brown bg-brown text-white"
                                : `${ruleClass} ${surfaceTint} text-(--tone-body)`
                            }`}
                          >
                            {isRunning ? "Current" : maha.status}
                          </span>
                        </header>

                        {/* Natal Placement Tag */}
                        {natal && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-(--tone-body)">
                            <span
                              className={`rounded-md border px-2 py-0.5 font-medium text-(--tone-text) ${ruleClass} ${surfaceTint}`}
                            >
                              House {natal.house} · {shortSign(natal.sign)}
                            </span>
                            {natal.dignity !== "Neutral" && (
                              <span
                                className={`rounded-md border px-2 py-0.5 font-medium ${ruleClass} ${surfaceTint}`}
                              >
                                {natal.dignity}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Slim Progress Bar (Current Period Only) */}
                        {isRunning && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-(--tone-body) tabular-nums">
                              <span>Elapsed</span>
                              <span className="font-semibold text-(--tone-text)">
                                {maha.progressPercent}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--tone-border)">
                              <div
                                style={{ width: `${maha.progressPercent}%` }}
                                className={`h-full rounded-full ${
                                  isNight ? "bg-gold" : "bg-brown"
                                }`}
                              />
                            </div>
                          </div>
                        )}

                        {/* Concise Explanation */}
                        <div className="space-y-2">
                          <p className="text-xs leading-relaxed text-(--tone-text) sm:text-[13px]">
                            {guide.overview}
                          </p>
                          {natal && natalHouseMeaning && (
                            <p className="text-xs leading-relaxed text-(--tone-body)">
                              In your chart, {maha.lord} sits in{" "}
                              <strong className="font-semibold text-(--tone-text)">
                                House {natal.house}
                              </strong>{" "}
                              ({natalHouseMeaning.summary.toLowerCase().replace(/\.$/, "")}).
                            </p>
                          )}
                          <p className="text-[11px] leading-relaxed text-(--tone-body)">
                            <span className={`font-semibold ${accentText}`}>
                              Tip:
                            </span>{" "}
                            {guide.mindfulNote}
                          </p>
                        </div>

                        {/* Minimal Focus Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {guide.focusAreas.slice(0, 3).map((area) => (
                            <span
                              key={area}
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${ruleClass} ${surfaceTint} text-(--tone-body)`}
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Clean On-Demand Sub-Periods Disclosure */}
                      {maha.antardashas.length > 0 && (
                        <footer className={`mt-4 border-t pt-3 ${ruleClass}`}>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedLord(isExpanded ? null : maha.lord)
                            }
                            className={`flex w-full items-center justify-between text-xs font-semibold transition-colors ${accentText} hover:opacity-80`}
                          >
                            <span>
                              Sub-periods ({maha.antardashas.length})
                            </span>
                            <ChevronDown
                              aria-hidden="true"
                              className={`h-4 w-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="mt-2.5 space-y-1.5">
                              {maha.antardashas.map((antar) => {
                                const antarKey = `${maha.lord}-${antar.lord}`;
                                const hasPrat = Boolean(
                                  antar.pratyantars?.length,
                                );
                                const isAntarOpen =
                                  expandedAntarKey === antarKey;
                                const isAntarRunning =
                                  antar.status === "Running";

                                return (
                                  <div key={antarKey}>
                                    {hasPrat ? (
                                      <button
                                        type="button"
                                        aria-expanded={isAntarOpen}
                                        onClick={() =>
                                          setExpandedAntarKey(
                                            isAntarOpen ? null : antarKey,
                                          )
                                        }
                                        className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                                          isAntarRunning
                                            ? isNight
                                              ? "border-gold/45 bg-gold/10 text-(--tone-text)"
                                              : "border-brown/40 bg-brown/8 text-(--tone-text)"
                                            : `${ruleClass} bg-(--tone-card) text-(--tone-body) hover:text-(--tone-text)`
                                        }`}
                                      >
                                        <span className="inline-flex items-center gap-1 font-medium text-(--tone-text)">
                                          <ChevronRight
                                            aria-hidden="true"
                                            className={`h-3 w-3 transition-transform ${
                                              isAntarOpen ? "rotate-90" : ""
                                            }`}
                                          />
                                          {antar.lord}
                                        </span>
                                        <span className="text-[11px] tabular-nums">
                                          {formatReadableDate(antar.startDate)} –{" "}
                                          {formatReadableDate(antar.endDate)}
                                        </span>
                                      </button>
                                    ) : (
                                      <div
                                        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                                          isAntarRunning
                                            ? isNight
                                              ? "border-gold/45 bg-gold/10 text-(--tone-text)"
                                              : "border-brown/40 bg-brown/8 text-(--tone-text)"
                                            : `${ruleClass} bg-(--tone-card) text-(--tone-body)`
                                        }`}
                                      >
                                        <span className="font-medium text-(--tone-text)">
                                          {antar.lord}
                                        </span>
                                        <span className="text-[11px] tabular-nums">
                                          {formatReadableDate(antar.startDate)} –{" "}
                                          {formatReadableDate(antar.endDate)}
                                        </span>
                                      </div>
                                    )}

                                    {hasPrat && isAntarOpen && (
                                      <div
                                        className={`mt-1 ml-3 space-y-1 border-l pl-2.5 ${
                                          isNight
                                            ? "border-gold/40"
                                            : "border-brown/35"
                                        }`}
                                      >
                                        {antar.pratyantars?.map((pd) => (
                                          <div
                                            key={`${antarKey}-${pd.lord}-${pd.startDate}`}
                                            className="flex items-center justify-between text-[11px] text-(--tone-body) tabular-nums"
                                          >
                                            <span
                                              className={
                                                pd.status === "Running"
                                                  ? `font-semibold ${accentText}`
                                                  : ""
                                              }
                                            >
                                              {pd.lord}
                                            </span>
                                            <span>
                                              {formatReadableDate(pd.startDate)}{" "}
                                              – {formatReadableDate(pd.endDate)}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </footer>
                      )}
                    </article>
                  </MagicCard>
                </BlurFade>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. YOGINI & CHAR VIEWS: DRILL-DOWN TABLE + STICKY RASHI CHART       */}
      {/* =================================================================== */}
      {(system === "yogini" || system === "char") && (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left: Clean Period Table with Drill-In */}
          <div
            className={`overflow-hidden rounded-2xl border bg-(--tone-card) lg:col-span-8 ${ruleClass}`}
          >
            {drilledMaha ? (
              <div>
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:p-5 ${ruleClass}`}
                >
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setDrilledLord(null)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${accentText} hover:opacity-80`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>All {systemMeta.label} Periods</span>
                    </button>
                    <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                      {drilledMaha.lord} · {drilledMaha.years}{" "}
                      {drilledMaha.years === 1 ? "yr" : "yrs"}
                    </h3>
                    <p className="text-xs text-(--tone-body)">
                      {getDashaLordGuide(system, drilledMaha.lord).overview}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr
                        className={`border-b text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase ${ruleClass} ${surfaceTint}`}
                      >
                        <th className="px-4 py-2.5">Sub-Period</th>
                        <th className="px-4 py-2.5">Start – End</th>
                        <th className="px-4 py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${divideClass}`}>
                      {drilledMaha.antardashas.map((antar) => {
                        const antarKey = `${drilledMaha.lord}-${antar.lord}`;
                        const hasPrat = Boolean(antar.pratyantars?.length);
                        const isAntarOpen = expandedAntarKey === antarKey;

                        return (
                          <tr
                            key={antarKey}
                            className="transition-colors hover:bg-(--tone-surface)/50"
                          >
                            <td className="px-4 py-3 font-semibold text-(--tone-text)">
                              {hasPrat ? (
                                <div>
                                  <button
                                    type="button"
                                    aria-expanded={isAntarOpen}
                                    onClick={() =>
                                      setExpandedAntarKey(
                                        isAntarOpen ? null : antarKey,
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 hover:text-gold"
                                  >
                                    <ChevronRight
                                      aria-hidden="true"
                                      className={`h-3.5 w-3.5 transition-transform ${
                                        isAntarOpen ? "rotate-90" : ""
                                      }`}
                                    />
                                    <span>{antar.lord}</span>
                                  </button>

                                  {isAntarOpen && antar.pratyantars && (
                                    <div
                                      className={`mt-2 ml-4 space-y-1 border-l pl-2.5 font-normal text-(--tone-body) ${ruleClass}`}
                                    >
                                      {antar.pratyantars.map((pd) => (
                                        <div
                                          key={`${antarKey}-${pd.lord}-${pd.startDate}`}
                                          className="flex items-center justify-between gap-4 text-[11px] tabular-nums"
                                        >
                                          <span
                                            className={
                                              pd.status === "Running"
                                                ? `font-semibold ${accentText}`
                                                : ""
                                            }
                                          >
                                            {pd.lord}
                                          </span>
                                          <span>
                                            {formatReadableDate(pd.startDate)} –{" "}
                                            {formatReadableDate(pd.endDate)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                antar.lord
                              )}
                            </td>
                            <td className="px-4 py-3 align-top text-(--tone-body) tabular-nums">
                              {formatReadableDate(antar.startDate)} –{" "}
                              {formatReadableDate(antar.endDate)}
                            </td>
                            <td className="px-4 py-3 text-right align-top">
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                  antar.status === "Running"
                                    ? isNight
                                      ? "border-gold bg-gold text-black"
                                      : "border-brown bg-brown text-white"
                                    : `${ruleClass} ${surfaceTint} text-(--tone-body)`
                                }`}
                              >
                                {antar.status === "Running"
                                  ? "Current"
                                  : antar.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div>
                <div
                  className={`flex items-center justify-between border-b px-4 py-3.5 sm:px-5 ${ruleClass}`}
                >
                  <h3 className="font-heading text-base font-bold text-(--tone-text)">
                    {systemMeta.label} Dasha
                  </h3>
                  <span className="text-xs text-(--tone-body)">
                    {list.length} periods
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr
                        className={`border-b text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase ${ruleClass} ${surfaceTint}`}
                      >
                        <th className="px-4 py-2.5">Dasha</th>
                        <th className="px-3 py-2.5">Duration</th>
                        <th className="px-3 py-2.5">Start – End</th>
                        <th className="px-4 py-2.5 text-right">Sub-Periods</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${divideClass}`}>
                      {list.map((maha) => {
                        const guide = getDashaLordGuide(system, maha.lord);
                        const color = isNight
                          ? guide.colorDark
                          : guide.colorLight;
                        const isRunning = maha.status === "Running";

                        return (
                          <tr
                            key={`table-${system}-${maha.lord}`}
                            className={`transition-colors ${
                              isRunning
                                ? isNight
                                  ? "bg-gold/[0.06]"
                                  : "bg-[#FAF7F2]"
                                : "hover:bg-(--tone-surface)/50"
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="text-sm font-bold"
                                  style={{ color }}
                                >
                                  {guide.glyph}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-(--tone-text)">
                                      {maha.lord}
                                    </span>
                                    {isRunning && (
                                      <span
                                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                          isNight
                                            ? "bg-gold text-black"
                                            : "bg-brown text-white"
                                        }`}
                                      >
                                        Current
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-(--tone-body)">
                                    {guide.tagline}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-3 py-3 font-medium text-(--tone-text) tabular-nums">
                              {maha.years}y
                            </td>

                            <td className="px-3 py-3 text-(--tone-body) tabular-nums">
                              {formatReadableDate(maha.startDate)} –{" "}
                              {formatReadableDate(maha.endDate)}
                            </td>

                            <td className="px-4 py-3 text-right">
                              {maha.antardashas.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDrilledLord(maha.lord);
                                    setExpandedAntarKey(null);
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint} text-(--tone-text)`}
                                >
                                  <span>Drill in</span>
                                  <ArrowRight
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </button>
                              ) : (
                                <span className="text-[11px] text-(--tone-body)">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Right: Sticky Rashi Chart Card */}
          <aside
            className={`rounded-2xl border bg-(--tone-card) p-4 sm:p-5 lg:sticky lg:top-24 lg:col-span-4 ${ruleClass}`}
          >
            <div
              className={`mb-3.5 flex items-center justify-between gap-2 border-b pb-3 ${ruleClass}`}
            >
              <div>
                <h3 className="font-heading text-base font-bold text-(--tone-text)">
                  Rashi Chart
                </h3>
                <p className="text-[11px] text-(--tone-body)">
                  {data.summary.lagnaSign}
                </p>
              </div>
              <SegmentedControl<ChartStyle>
                options={CHART_STYLE_OPTIONS}
                value={chartStyle}
                onChange={handleChartStyleChange}
                ariaLabel="Rashi chart tradition"
                isNight={isNight}
                size="sm"
              />
            </div>

            <div className="mx-auto max-w-68">
              <VargaChartSvg
                houses={data.kundli.lagnaChart.houses}
                lagnaSignNumber={data.kundli.lagnaChart.lagnaSignNumber}
                shortCode="D1"
                style={chartStyle}
                isNight={isNight}
                ariaLabel="Birth Rashi Lagna chart"
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-(--tone-body)">
              {systemMeta.description}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
