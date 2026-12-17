import { memo } from "react";
import type { ChartHouseData, ChartStyle } from "../types/kundli";

interface MiniChartProps {
  mode: "planets" | "bindus";
  style?: ChartStyle;
  houses?: ChartHouseData[];
  houseBindus?: number[];
  strongestHouse?: number;
  weakestHouse?: number;
  ariaLabel: string;
}

const NORTH_CENTERS: Record<number, { x: number; y: number }> = {
  1: { x: 100, y: 54 },
  2: { x: 52, y: 26 },
  3: { x: 26, y: 54 },
  4: { x: 52, y: 100 },
  5: { x: 26, y: 146 },
  6: { x: 52, y: 174 },
  7: { x: 100, y: 146 },
  8: { x: 148, y: 174 },
  9: { x: 174, y: 146 },
  10: { x: 148, y: 100 },
  11: { x: 174, y: 54 },
  12: { x: 148, y: 26 },
};

const SOUTH_CELLS: Array<[number, number, number]> = [
  [12, 0, 0], [1, 0, 1], [2, 0, 2], [3, 0, 3],
  [4, 1, 3], [5, 2, 3], [6, 3, 3], [7, 3, 2],
  [8, 3, 1], [9, 3, 0], [10, 2, 0], [11, 1, 0],
];

function MiniChartInner({
  mode,
  style = "north",
  houses,
  houseBindus,
  strongestHouse,
  weakestHouse,
  ariaLabel,
}: MiniChartProps) {
  const getLabel = (houseNum: number) => {
    if (mode === "bindus" && houseBindus) {
      return String(houseBindus[houseNum - 1] ?? 0);
    }
    const h = houses?.find((item) => item.house === houseNum);
    if (!h || h.planets.length === 0) return "";
    return h.planets.map((p) => p.id).slice(0, 3).join(" ");
  };

  if (style === "south") {
    return (
      <svg viewBox="0 0 200 200" role="img" aria-label={ariaLabel} className="h-auto w-full select-none">
        <rect x="4" y="4" width="192" height="192" rx="6" className="fill-(--tone-surface)/50 stroke-(--tone-border)" strokeWidth="1.5" />
        {SOUTH_CELLS.map(([houseNum, row, col]) => {
          const x = 4 + col * 48;
          const y = 4 + row * 48;
          const isStrong = strongestHouse === houseNum;
          const isWeak = weakestHouse === houseNum;
          return (
            <g key={houseNum}>
              <rect
                x={x}
                y={y}
                width="48"
                height="48"
                className={`stroke-gold/55 ${
                  isStrong
                    ? "fill-emerald-500/15"
                    : isWeak
                      ? "fill-amber-500/15"
                      : "fill-transparent"
                }`}
                strokeWidth="1"
              />
              <text
                x={x + 24}
                y={y + 28}
                textAnchor="middle"
                className={`text-[11px] font-semibold ${
                  isStrong
                    ? "fill-emerald-500"
                    : isWeak
                      ? "fill-amber-500"
                      : "fill-(--tone-text)"
                }`}
              >
                {getLabel(houseNum)}
              </text>
            </g>
          );
        })}
        <rect x="52" y="52" width="96" height="96" className="fill-(--tone-card) stroke-gold/55" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={ariaLabel} className="h-auto w-full select-none">
      <defs>
        <clipPath id="mini-north-clip">
          <rect x="6" y="6" width="188" height="188" rx="6" />
        </clipPath>
      </defs>
      <rect x="6" y="6" width="188" height="188" rx="6" className="fill-(--tone-surface)/50 stroke-(--tone-border)" strokeWidth="1.5" />
      <g clipPath="url(#mini-north-clip)" className="stroke-gold/65" strokeWidth="1.1" fill="none">
        <line x1="6" y1="6" x2="194" y2="194" />
        <line x1="194" y1="6" x2="6" y2="194" />
        <polygon points="100,6 194,100 100,194 6,100" />
      </g>
      {Array.from({ length: 12 }, (_, idx) => {
        const houseNum = idx + 1;
        const pos = NORTH_CENTERS[houseNum];
        const isStrong = strongestHouse === houseNum;
        const isWeak = weakestHouse === houseNum;
        const label = getLabel(houseNum);
        return (
          <text
            key={houseNum}
            x={pos.x}
            y={pos.y + 4}
            textAnchor="middle"
            className={`text-[10.5px] font-semibold ${
              isStrong
                ? "fill-emerald-500"
                : isWeak
                  ? "fill-amber-500"
                  : "fill-(--tone-text)"
            }`}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}

const MiniChart = memo(MiniChartInner);
export default MiniChart;
