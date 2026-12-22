import { memo, useMemo, useRef, useState } from "react";
import { AlertCircle, Table2 } from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import ChartSvg from "./ChartSvg";
import ChartTooltip from "./ChartTooltip";
import PlanetTable from "./PlanetTable";
import {
  type ExtendedChartStyle,
} from "./kundliChartUtils";
import type { ChartHouseData, ChartStyle } from "../types/kundli";

export interface KundliChartProps {
  houses: ChartHouseData[];
  lagnaSignNumber: number;
  style?: ChartStyle;
  size?: "sm" | "md" | "lg";
  title?: string;
  ariaLabel: string;
  selectedHouse?: number | null;
  onHouseSelect?: (house: ChartHouseData) => void;
  isLoading?: boolean;
  error?: string | null;
  showStyleToggle?: boolean;
  showToolbar?: boolean;
  showPlanetTable?: boolean;
}

const STYLE_OPTIONS: Array<{ id: ExtendedChartStyle; label: string }> = [
  { id: "north", label: "North" },
  { id: "south", label: "South" },
];

function KundliChartInner({
  houses,
  lagnaSignNumber,
  style = "north",
  size = "lg",
  title,
  ariaLabel,
  selectedHouse,
  onHouseSelect,
  isLoading = false,
  error = null,
  showStyleToggle,
  showToolbar,
  showPlanetTable = false,
}: KundliChartProps) {
  const { isNight } = useTheme();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [chartStyle, setChartStyle] = useState<ExtendedChartStyle>(style);
  const [prevStyle, setPrevStyle] = useState<ExtendedChartStyle>(style);
  if (prevStyle !== style) {
    setPrevStyle(style);
    setChartStyle(style);
  }
  const [hoveredHouse, setHoveredHouse] = useState<ChartHouseData | null>(null);
  const [internalSelected, setInternalSelected] =
    useState<ChartHouseData | null>(null);
  const [tableOpen, setTableOpen] = useState(showPlanetTable);

  const maxWidthClass =
    size === "sm"
      ? "max-w-[240px]"
      : size === "md"
        ? "max-w-[320px]"
        : "max-w-[400px]";

  const shouldShowStyleToggle = showStyleToggle ?? size !== "sm";
  const shouldShowToolbar = showToolbar ?? size === "lg";

  const selectedHouseObj = useMemo(() => {
    if (selectedHouse !== undefined && selectedHouse !== null) {
      return houses.find((h) => h.house === selectedHouse) ?? null;
    }
    return internalSelected;
  }, [houses, selectedHouse, internalSelected]);

  const tooltipHouse = hoveredHouse ?? (!onHouseSelect ? internalSelected : null);

  const handleHouseClick = (house: ChartHouseData) => {
    setInternalSelected((prev) =>
      prev?.house === house.house ? null : house,
    );
    onHouseSelect?.(house);
  };



  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading Kundli chart"
        className={`mx-auto w-full ${maxWidthClass} animate-pulse space-y-3`}
      >
        <div className="aspect-square w-full rounded-xl border border-(--tone-border) bg-(--tone-surface)/60" />
        <div className="h-9 w-full rounded-lg bg-(--tone-surface)/50" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={`mx-auto flex w-full ${maxWidthClass} flex-col items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 p-6 text-center`}
      >
        <AlertCircle className="h-6 w-6 text-rose-500" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-(--tone-text)">
          Unable to render chart
        </p>
        <p className="mt-1 text-xs text-(--tone-body)">{error}</p>
      </div>
    );
  }

  if (!houses || houses.length === 0) {
    return (
      <div
        className={`mx-auto flex w-full ${maxWidthClass} flex-col items-center justify-center rounded-xl border border-(--tone-border) bg-(--tone-surface)/40 p-6 text-center`}
      >
        <p className="text-sm font-semibold text-(--tone-text)">
          No planetary data available
        </p>
        <p className="mt-1 text-xs text-(--tone-body)">
          Enter birth details to populate this Kundli chart.
        </p>
      </div>
    );
  }

  return (
    <div className={`mx-auto w-full ${maxWidthClass}`}>
      {/* Top Bar: Style Toggle & Quick Actions */}
      {(shouldShowStyleToggle || shouldShowToolbar) && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          {shouldShowStyleToggle && (
            <div
              role="group"
              aria-label="Chart tradition style"
              className={`inline-flex rounded-lg border p-0.5 text-[11px] font-medium ${
                isNight
                  ? "border-white/10 bg-white/3"
                  : "border-(--tone-border) bg-(--tone-surface)"
              }`}
            >
              {STYLE_OPTIONS.map((opt) => {
                const active = chartStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChartStyle(opt.id)}
                    className={`rounded-md px-2 py-1 transition-colors ${
                      active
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
          )}

          {shouldShowToolbar && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTableOpen((prev) => !prev)}
                aria-pressed={tableOpen}
                title="Toggle planetary positions"
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  tableOpen
                    ? isNight
                      ? "border-gold/50 bg-gold/15 text-gold"
                      : "border-brown/40 bg-brown/10 text-brown"
                    : "border-(--tone-border) bg-(--tone-surface) text-(--tone-body) hover:text-(--tone-text)"
                }`}
              >
                <Table2 className="h-3 w-3" aria-hidden="true" />
                <span>Planets</span>
              </button>
          
            </div>
          )}
        </div>
      )}

      {/* Main SVG Kundli */}
      <ChartSvg
        houses={houses}
        lagnaSignNumber={lagnaSignNumber}
        chartStyle={chartStyle}
        title={title}
        ariaLabel={ariaLabel}
        selectedHouse={selectedHouseObj?.house ?? null}
        hoveredHouse={hoveredHouse?.house ?? null}
        isNight={isNight}
        svgRef={svgRef}
        onHouseClick={handleHouseClick}
        onHouseHover={setHoveredHouse}
      />

      {/* Compact Dignity & Retrograde Legend */}
      {size !== "sm" && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-(--tone-body)">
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
      )}

      {/* Interactive House & Planet Inspector Tooltip */}
      {tooltipHouse && size !== "sm" && (
        <ChartTooltip
          house={tooltipHouse}
          lagnaSignNumber={lagnaSignNumber}
          isNight={isNight}
          onClose={() => {
            setHoveredHouse(null);
            setInternalSelected(null);
          }}
        />
      )}

      {/* Optional Planetary Positions Table */}
      {tableOpen && (
        <PlanetTable
          houses={houses}
          isNight={isNight}
          onSelectHouse={handleHouseClick}
        />
      )}

      {/* Visually hidden accessible table alternative */}
      <div className="sr-only top-0 left-0">
        <table>
          <caption>{ariaLabel}</caption>
          <thead>
            <tr>
              <th>House</th>
              <th>Sign</th>
              <th>Planets</th>
            </tr>
          </thead>
          <tbody>
            {houses.map((h) => (
              <tr key={h.house}>
                <td>House {h.house}</td>
                <td>{h.signName}</td>
                <td>
                  {h.planets.length > 0
                    ? h.planets.map((p) => `${p.name} (${p.degree})`).join(", ")
                    : "Empty"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const KundliChart = memo(KundliChartInner);
export default KundliChart;
