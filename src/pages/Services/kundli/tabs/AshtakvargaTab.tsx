import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
} from "lucide-react";
import AnimatedCircularProgressBar from "../../../../components/ui/AnimatedCircularProgressBar";
import AnimatedShinyText from "../../../../components/ui/AnimatedShinyText";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import MagicCard from "../../../../components/ui/MagicCard";
import NumberTicker from "../../../../components/ui/NumberTicker";
import { useTheme } from "../../../../hooks/useTheme";
import AshtakvargaChartSvg from "../components/AshtakvargaChartSvg";
import ChartModal from "../components/ChartModal";
import { HOUSE_MEANINGS } from "../components/kundliChartUtils";
import type {
  AshtakvargaChartData,
  ChartStyle,
  MockKundliResult,
} from "../types/kundli";

interface AshtakvargaTabProps {
  data: MockKundliResult;
  chartStyle: ChartStyle;
  onChartStyleChange?: (style: ChartStyle) => void;
}

interface ChartMeta {
  displayTitle: string;
  shortLabel: string;
  glyph: string;
  maxPerHouse: number;
  strongThreshold: number;
  balancedThreshold: number;
}

const CHART_ORDER = ["SAV", "As", "Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"] as const;

const CHART_META_MAP: Record<string, ChartMeta> = {
  SAV: {
    displayTitle: "SAV (Sarvashtakvarga)",
    shortLabel: "SAV",
    glyph: "✦",
    maxPerHouse: 56,
    strongThreshold: 28,
    balancedThreshold: 25,
  },
  As: {
    displayTitle: "Ascendant",
    shortLabel: "Ascendant",
    glyph: "Asc",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Su: {
    displayTitle: "Sun",
    shortLabel: "Sun",
    glyph: "☉",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Mo: {
    displayTitle: "Moon",
    shortLabel: "Moon",
    glyph: "☽",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Ma: {
    displayTitle: "Mars",
    shortLabel: "Mars",
    glyph: "♂",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Me: {
    displayTitle: "Mercury",
    shortLabel: "Mercury",
    glyph: "☿",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Ju: {
    displayTitle: "Jupiter",
    shortLabel: "Jupiter",
    glyph: "♃",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Ve: {
    displayTitle: "Venus",
    shortLabel: "Venus",
    glyph: "♀",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
  Sa: {
    displayTitle: "Saturn",
    shortLabel: "Saturn",
    glyph: "♄",
    maxPerHouse: 8,
    strongThreshold: 4,
    balancedThreshold: 3,
  },
};

function getChartMeta(chart: AshtakvargaChartData): ChartMeta {
  return (
    CHART_META_MAP[chart.id] ?? {
      displayTitle: chart.title,
      shortLabel: chart.title.split(" ")[0] ?? chart.id,
      glyph: chart.id,
      maxPerHouse: 8,
      strongThreshold: 4,
      balancedThreshold: 3,
    }
  );
}

function getHouseExtremes(houseBindus: number[]): {
  strongest: number;
  weakest: number;
} {
  let strongest = 1;
  let weakest = 1;
  let maxVal = -Infinity;
  let minVal = Infinity;
  houseBindus.forEach((val, idx) => {
    if (val > maxVal) {
      maxVal = val;
      strongest = idx + 1;
    }
    if (val < minVal) {
      minVal = val;
      weakest = idx + 1;
    }
  });
  return { strongest, weakest };
}

function getStrengthClassification(
  bindus: number,
  meta: ChartMeta,
  isNight: boolean,
): {
  label: "Auspicious" | "Balanced" | "Sensitive";
  note: string;
  badgeClass: string;
  gaugePrimary: string;
  gaugeSecondary: string;
} {
  if (bindus >= meta.strongThreshold) {
    return {
      label: "Auspicious",
      note:
        meta.shortLabel === "SAV"
          ? `${bindus} bindus meets or exceeds the classical 28-point auspicious threshold, supporting smooth house results.`
          : `${bindus} of ${meta.maxPerHouse} bindus shows strong planetary support in this house.`,
      badgeClass: isNight
        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
        : "border-emerald-600/35 bg-emerald-500/10 text-emerald-800",
      gaugePrimary: isNight ? "#34D399" : "#059669",
      gaugeSecondary: isNight ? "rgba(52, 211, 153, 0.16)" : "rgba(5, 150, 105, 0.15)",
    };
  }
  if (bindus >= meta.balancedThreshold) {
    return {
      label: "Balanced",
      note:
        meta.shortLabel === "SAV"
          ? `${bindus} bindus indicates steady, moderate capacity that responds well to supportive transits.`
          : `${bindus} of ${meta.maxPerHouse} bindus gives balanced, moderate expression here.`,
      badgeClass: isNight
        ? "border-gold/45 bg-gold/15 text-gold"
        : "border-amber-600/35 bg-amber-500/12 text-amber-800",
      gaugePrimary: isNight ? "#FACC15" : "#B45309",
      gaugeSecondary: isNight ? "rgba(250, 204, 21, 0.16)" : "rgba(180, 83, 9, 0.14)",
    };
  }
  return {
    label: "Sensitive",
    note:
      meta.shortLabel === "SAV"
        ? `${bindus} bindus is below 25, calling for patience and mindful pacing in matters of this house.`
        : `${bindus} of ${meta.maxPerHouse} bindus suggests softer planetary support; transits here benefit from care.`,
    badgeClass: isNight
      ? "border-rose-400/40 bg-rose-500/15 text-rose-300"
      : "border-rose-600/30 bg-rose-500/10 text-rose-800",
    gaugePrimary: isNight ? "#FB7185" : "#BE123C",
    gaugeSecondary: isNight ? "rgba(251, 113, 133, 0.16)" : "rgba(190, 18, 60, 0.14)",
  };
}

export default function AshtakvargaTab({
  data,
  chartStyle,
  onChartStyleChange,
}: AshtakvargaTabProps) {
  const { isNight } = useTheme();
  const [localStyle, setLocalStyle] = useState<ChartStyle | null>(null);
  const [modalChartId, setModalChartId] = useState<string | null>(null);
  const [selectedHouse, setSelectedHouse] = useState<number>(
    data.ashtakvarga.strongestHouse || 1,
  );
  const [hoveredHouse, setHoveredHouse] = useState<number | null>(null);
  const [drawNonce, setDrawNonce] = useState(0);

  const effectiveStyle = onChartStyleChange
    ? chartStyle
    : (localStyle ?? chartStyle);

  const handleStyleChange = (next: ChartStyle) => {
    if (onChartStyleChange) {
      onChartStyleChange(next);
    } else {
      setLocalStyle(next);
    }
  };

  const { sav, bav, strongestHouse, weakestHouse } = data.ashtakvarga;

  const allCharts = useMemo(() => {
    const combined = [sav, ...bav];
    const rank = new Map<string, number>(
      CHART_ORDER.map((id, idx) => [id, idx]),
    );
    return [...combined].sort((a, b) => {
      const ra = rank.get(a.id) ?? 99;
      const rb = rank.get(b.id) ?? 99;
      return ra - rb;
    });
  }, [sav, bav]);

  const houseSigns = useMemo(
    () =>
      data.kundli.lagnaChart.houses.map((h) => {
        const idx = h.signName.indexOf(" (");
        return idx >= 0 ? h.signName.slice(0, idx) : h.signName;
      }),
    [data.kundli.lagnaChart.houses],
  );

  const modalIndex = modalChartId
    ? allCharts.findIndex((c) => c.id === modalChartId)
    : -1;
  const modalChart = modalIndex >= 0 ? allCharts[modalIndex] : null;

  const openChart = (chart: AshtakvargaChartData) => {
    const defaultHouse =
      chart.id === "SAV"
        ? strongestHouse
        : getHouseExtremes(chart.houseBindus).strongest;
    setModalChartId(chart.id);
    setSelectedHouse(defaultHouse);
    setHoveredHouse(null);
    setDrawNonce((n) => n + 1);
  };

  const switchModalChart = (targetIndex: number) => {
    const wrapped = (targetIndex + allCharts.length) % allCharts.length;
    const nextChart = allCharts[wrapped];
    if (!nextChart) return;
    openChart(nextChart);
  };

  const accentText = isNight ? "text-gold" : "text-brown";
  const ruleClass = isNight ? "border-white/12" : "border-[#DDD3C3]";
  const surfaceTint = isNight ? "bg-white/[0.03]" : "bg-[#FAF7F2]/90";

  const modalMeta = modalChart ? getChartMeta(modalChart) : null;
  const modalExtremes = modalChart
    ? modalChart.id === "SAV"
      ? { strongest: strongestHouse, weakest: weakestHouse }
      : getHouseExtremes(modalChart.houseBindus)
    : { strongest: 1, weakest: 1 };

  const activeHouse = hoveredHouse ?? selectedHouse;
  const activeBindus = modalChart
    ? (modalChart.houseBindus[activeHouse - 1] ?? 0)
    : 0;
  const activeHouseInfo = HOUSE_MEANINGS[activeHouse] ?? HOUSE_MEANINGS[1];
  const activeSign = houseSigns[activeHouse - 1] ?? `Sign ${activeHouse}`;
  const activeStrength = modalMeta
    ? getStrengthClassification(activeBindus, modalMeta, isNight)
    : null;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="ashtakvarga-section-heading"
        className={`relative overflow-hidden  py-10 `}
      >
        {/* Section Header */}
        <div
          className={`relative z-10 mb-6 flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between ${ruleClass}`}
        >
          <div>
            <AnimatedShinyText
              className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${accentText}`}
            >
              Vedic Bindu Matrix
            </AnimatedShinyText>
            <h2
              id="ashtakvarga-section-heading"
              className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl"
            >
              Ashtakvarga
            </h2>
            <p className="mt-1 text-sm text-(--tone-body)">
              Each chart shows the total bindus per house. SAV is the combined Sarvashtakvarga.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Compact Summary Chips */}
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${ruleClass} ${surfaceTint}`}
            >
              <span className="text-(--tone-body)">Total SAV</span>
              <NumberTicker
                value={sav.totalPoints}
                className={`font-semibold ${accentText}`}
              />
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${ruleClass} ${surfaceTint}`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="text-(--tone-body)">Strongest:</span>
              <span className="font-semibold text-(--tone-text) tabular-nums">
                H{strongestHouse}
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${ruleClass} ${surfaceTint}`}
            >
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              <span className="text-(--tone-body)">Weakest:</span>
              <span className="font-semibold text-(--tone-text) tabular-nums">
                H{weakestHouse}
              </span>
            </div>

            {/* Chart Tradition Switcher */}
            <div
              role="group"
              aria-label="Ashtakvarga chart tradition"
              className={`inline-flex rounded-lg border p-0.5 text-xs ${ruleClass} ${surfaceTint}`}
            >
              {(
                [
                  { id: "north", label: "North Indian" },
                  { id: "south", label: "South Indian" },
                ] as const
              ).map((opt) => {
                const active = effectiveStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleStyleChange(opt.id)}
                    className={`min-h-8 rounded-md px-3 transition-colors ${active
                      ? isNight
                        ? "bg-gold font-semibold text-black"
                        : "bg-brown font-semibold text-white"
                      : "text-(--tone-body) hover:text-(--tone-text)"
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3x3 Chart Grid Matching Reference Layout */}
        <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allCharts.map((chart, idx) => {
            const meta = getChartMeta(chart);
            const isSav = chart.id === "SAV";
            return (
              <BlurFade
                key={chart.id}
                delay={idx * 0.04}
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
                      : isSav
                        ? "rgba(176, 146, 102, 0.5)"
                        : "rgba(186, 162, 128, 0.48)"
                  }
                  surfaceClassName={
                    isSav
                      ? isNight
                        ? "bg-linear-to-br from-[#241D11]/75 via-[#18130C]/65 to-[#1F180D]/70 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(250,204,21,0.26),inset_0_0_0_1px_rgba(255,255,255,0.05)]"
                        : "bg-linear-to-br from-white/75 via-[#FFFBF0]/62 to-[#F8EED2]/68 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(124,77,43,0.1)]"
                      : isNight
                        ? "bg-linear-to-br from-white/[0.07] via-[#15110B]/68 to-[#120E09]/72 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_0_0_1px_rgba(255,255,255,0.04)]"
                        : "bg-linear-to-br from-white/72 via-white/58 to-[#FAF4E8]/65 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(124,77,43,0.08)]"
                  }
                  className={`h-full rounded-2xl transition-all duration-300 hover:-translate-y-1 ${isNight
                    ? "shadow-[0_12px_32px_-10px_rgba(0,0,0,0.7),0_4px_12px_-2px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_42px_-10px_rgba(0,0,0,0.85),0_0_24px_-6px_rgba(250,204,21,0.18)]"
                    : "shadow-[0_10px_28px_-6px_rgba(92,62,28,0.18),0_4px_12px_-2px_rgba(92,62,28,0.11),0_1px_2px_rgba(92,62,28,0.08)] hover:shadow-[0_20px_38px_-8px_rgba(124,77,43,0.25),0_8px_16px_-4px_rgba(180,120,40,0.15)]"
                    }`}
                >
                  {isSav && (
                    <BorderBeam
                      size={110}
                      duration={9}
                      colorFrom={isNight ? "#FACC15" : "#B45309"}
                      colorTo={isNight ? "#FDE047" : "#D97706"}
                      borderWidth={1.5}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => openChart(chart)}
                    className="group relative flex h-full w-full flex-col items-center rounded-[inherit] p-4 text-center focus-visible:outline-none sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-[inherit] ${isNight
                        ? "bg-linear-to-br from-white/6 via-transparent to-transparent"
                        : "bg-linear-to-br from-white/45 via-transparent to-transparent"
                        }`}
                    />
                    <h3 className="relative z-10 mb-3 font-heading text-sm font-semibold tracking-tight text-(--tone-text) transition-colors group-hover:text-gold sm:text-base">
                      {meta.displayTitle}
                    </h3>

                    <div
                      className={`relative z-10 mx-auto w-full max-w-58.75 transition-transform duration-300 group-hover:scale-[1.015] ${isNight
                        ? "drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
                        : "drop-shadow-[0_6px_14px_rgba(110,92,38,0.14)]"
                        }`}
                    >
                      <AshtakvargaChartSvg
                        houseBindus={chart.houseBindus}
                        style={effectiveStyle}
                        isNight={isNight}
                        size="card"
                        animateOnView
                        strongestHouse={isSav ? strongestHouse : undefined}
                        weakestHouse={isSav ? weakestHouse : undefined}
                        ariaLabel={`${meta.displayTitle} Ashtakvarga chart, total ${chart.totalPoints} bindus`}
                      />
                    </div>

                    <div className="relative z-10 mt-3 flex w-full max-w-58.75 items-center justify-between text-xs text-(--tone-body)">
                      <span className="font-medium tabular-nums">
                        {chart.totalPoints} bindus
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium opacity-75 transition-opacity group-hover:opacity-100 ${accentText}`}
                      >
                        <span>Inspect</span>
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>
      </section>

      {/* Interactive Enlarged Chart Modal */}
      <ChartModal
        open={Boolean(modalChart)}
        onClose={() => setModalChartId(null)}
        maxWidthClassName="max-w-5xl"
        title={modalMeta?.displayTitle ?? ""}
        subtitle={modalChart?.summary}
        headerBadge={
          modalChart && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${isNight
                  ? "border-gold/40 bg-gold/15 text-gold"
                  : "border-brown/35 bg-brown/10 text-brown"
                  }`}
              >
                {modalChart.totalPoints} Bindus
              </span>
              <button
                type="button"
                onClick={() => setDrawNonce((n) => n + 1)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint} text-(--tone-body)`}
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Redraw</span>
              </button>
            </div>
          )
        }
      >
        {modalChart && modalMeta && activeStrength && (
          <div className="space-y-3">
            <div className="grid items-start gap-6 md:grid-cols-12">
              {/* Left: Self-Drawing Interactive Chart */}
              <div className="space-y-3 md:col-span-5">
                <div
                  className={`mx-auto max-w-80 rounded-xl border p-3 ${ruleClass} ${surfaceTint}`}
                >
                  <AshtakvargaChartSvg
                    key={`${modalChart.id}-${effectiveStyle}-${drawNonce}`}
                    houseBindus={modalChart.houseBindus}
                    style={effectiveStyle}
                    isNight={isNight}
                    size="modal"
                    interactive
                    showHouseNumbers
                    animateOnView={false}
                    selectedHouse={activeHouse}
                    hoveredHouse={hoveredHouse}
                    strongestHouse={modalExtremes.strongest}
                    weakestHouse={modalExtremes.weakest}
                    houseSigns={houseSigns}
                    onHouseSelect={(house) => setSelectedHouse(house)}
                    onHouseHover={(house) => setHoveredHouse(house)}
                    ariaLabel={`${modalMeta.displayTitle} enlarged interactive chart`}
                  />
                </div>

                {/* Chart Legend & Hint */}
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-(--tone-body)">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Strongest (H{modalExtremes.strongest})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Weakest (H{modalExtremes.weakest})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${isNight ? "bg-gold" : "bg-brown"
                        }`}
                    />
                    Selected (H{activeHouse})
                  </span>
                </div>
                <p className="text-center text-xs text-(--tone-body)">
                  Click or hover any house to inspect bindus
                </p>
              </div>

              {/* Right: Live House Bindu Inspector & 12-House Matrix */}
              <div className="space-y-4 md:col-span-7">
                {/* Live Inspector Card */}
                <div
                  className={`rounded-xl border p-4 ${ruleClass} ${surfaceTint}`}
                >
                  <div className="flex items-center gap-4">
                    <AnimatedCircularProgressBar
                      className="size-24 shrink-0 text-xl"
                      max={modalMeta.maxPerHouse}
                      min={0}
                      value={activeBindus}
                      displayValue={activeBindus}
                      subLabel={`/ ${modalMeta.maxPerHouse}`}
                      gaugePrimaryColor={activeStrength.gaugePrimary}
                      gaugeSecondaryColor={activeStrength.gaugeSecondary}
                    />

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-heading text-base font-bold text-(--tone-text)">
                          House {activeHouse} · {activeHouseInfo.title}
                        </h2>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${activeStrength.badgeClass}`}
                        >
                          {activeStrength.label}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-(--tone-text)">
                        {activeSign} Rashi
                      </p>
                      <p className="text-xs leading-relaxed text-(--tone-body)">
                        {activeHouseInfo.summary}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 border-t border-(--tone-border)/60 pt-2.5 text-xs leading-relaxed text-(--tone-body)">
                    {activeStrength.note}
                  </p>
                </div>

                {/* Interactive 12-House Bindu Matrix */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold tracking-wider text-(--tone-body) uppercase">
                      House-wise Bindus
                    </span>
                    <span className="text-(--tone-body) tabular-nums">
                      Peak {modalChart.houseBindus[modalExtremes.strongest - 1]} · Low{" "}
                      {modalChart.houseBindus[modalExtremes.weakest - 1]}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {modalChart.houseBindus.map((pts, idx) => {
                      const houseNum = idx + 1;
                      const isSelected = activeHouse === houseNum;
                      const isStrong = modalExtremes.strongest === houseNum;
                      const isWeak = modalExtremes.weakest === houseNum;
                      const pct = Math.min(
                        100,
                        Math.round((pts / modalMeta.maxPerHouse) * 100),
                      );
                      return (
                        <button
                          key={houseNum}
                          type="button"
                          onClick={() => setSelectedHouse(houseNum)}
                          onMouseEnter={() => setHoveredHouse(houseNum)}
                          onMouseLeave={() => setHoveredHouse(null)}
                          aria-pressed={isSelected}
                          className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${isSelected
                            ? isNight
                              ? "border-gold bg-gold/15"
                              : "border-brown bg-brown/10"
                            : `border-(--tone-border) bg-(--tone-card) hover:border-gold/60`
                            }`}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-(--tone-body) tabular-nums">
                              H{houseNum}
                            </span>
                            {isStrong ? (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                title="Strongest house"
                              />
                            ) : isWeak ? (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                title="Weakest house"
                              />
                            ) : null}
                          </div>
                          <div className="mt-0.5 text-sm font-bold text-(--tone-text) tabular-nums">
                            {pts}
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-(--tone-border)/60">
                            <div
                              className={`h-full rounded-full ${isStrong
                                ? "bg-emerald-500"
                                : isWeak
                                  ? "bg-amber-500"
                                  : isNight
                                    ? "bg-gold"
                                    : "bg-brown"
                                }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 9-Chart Switcher Strip */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${ruleClass}`}
            >
              <button
                type="button"
                onClick={() => switchModalChart(modalIndex - 1)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {allCharts.map((c) => {
                  const meta = getChartMeta(c);
                  const active = c.id === modalChart.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openChart(c)}
                      aria-pressed={active}
                      className={`inline-flex min-h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors ${active
                        ? isNight
                          ? "border-gold bg-gold font-semibold text-black"
                          : "border-brown bg-brown font-semibold text-white"
                        : `${ruleClass} ${surfaceTint} text-(--tone-body) hover:text-(--tone-text)`
                        }`}
                    >
                      <span aria-hidden="true" className="text-[11px]">
                        {meta.glyph}
                      </span>
                      <span>{meta.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => switchModalChart(modalIndex + 1)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium text-(--tone-text) transition-colors hover:border-gold hover:text-gold ${ruleClass} ${surfaceTint}`}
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
