import { memo, useId, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { ChartStyle } from "../types/kundli";

export interface AshtakvargaChartSvgProps {
  houseBindus: number[]; // 12 items for houses 1..12
  style?: ChartStyle; // "north" | "south" (default "north")
  ariaLabel: string;
  isNight: boolean;
  size?: "card" | "modal"; // default "card"
  interactive?: boolean;
  selectedHouse?: number | null;
  hoveredHouse?: number | null;
  strongestHouse?: number;
  weakestHouse?: number;
  houseSigns?: string[];
  animateOnView?: boolean;
  showHouseNumbers?: boolean;
  onHouseSelect?: (house: number) => void;
  onHouseHover?: (house: number | null) => void;
}

interface HouseGeometry {
  house: number;
  points: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
}

const NORTH_HOUSES: HouseGeometry[] = [
  { house: 1, points: "120,10.5 174.75,65.25 120,120 65.25,65.25", cx: 120, cy: 65.25, labelX: 120, labelY: 36 },
  { house: 2, points: "10.5,10.5 120,10.5 65.25,65.25", cx: 65.25, cy: 32, labelX: 65.25, labelY: 50 },
  { house: 3, points: "10.5,10.5 65.25,65.25 10.5,120", cx: 32, cy: 65.25, labelX: 50, labelY: 65.25 },
  { house: 4, points: "10.5,120 65.25,65.25 120,120 65.25,174.75", cx: 65.25, cy: 120, labelX: 35, labelY: 120 },
  { house: 5, points: "10.5,120 65.25,174.75 10.5,229.5", cx: 32, cy: 174.75, labelX: 50, labelY: 174.75 },
  { house: 6, points: "10.5,229.5 65.25,174.75 120,229.5", cx: 65.25, cy: 208, labelX: 65.25, labelY: 190 },
  { house: 7, points: "120,120 174.75,174.75 120,229.5 65.25,174.75", cx: 120, cy: 174.75, labelX: 120, labelY: 204 },
  { house: 8, points: "120,229.5 174.75,174.75 229.5,229.5", cx: 174.75, cy: 208, labelX: 174.75, labelY: 190 },
  { house: 9, points: "174.75,174.75 229.5,120 229.5,229.5", cx: 208, cy: 174.75, labelX: 190, labelY: 174.75 },
  { house: 10, points: "120,120 174.75,65.25 229.5,120 174.75,174.75", cx: 174.75, cy: 120, labelX: 205, labelY: 120 },
  { house: 11, points: "174.75,65.25 229.5,10.5 229.5,120", cx: 208, cy: 65.25, labelX: 190, labelY: 65.25 },
  { house: 12, points: "120,10.5 229.5,10.5 174.75,65.25", cx: 174.75, cy: 32, labelX: 174.75, labelY: 50 },
];

const SOUTH_CELLS: Array<[number, number, number]> = [
  [12, 0, 0], [1, 0, 1], [2, 0, 2], [3, 0, 3],
  [4, 1, 3], [5, 2, 3], [6, 3, 3], [7, 3, 2],
  [8, 3, 1], [9, 3, 0], [10, 2, 0], [11, 1, 0],
];

const CORNER_TRANSFORMS = [
  "translate(10.5 10.5)",
  "translate(229.5 10.5) rotate(90)",
  "translate(229.5 229.5) rotate(180)",
  "translate(10.5 229.5) rotate(270)",
] as const;

function getPalette(isNight: boolean) {
  if (isNight) {
    return {
      bgStops: ["#241E11", "#1B160C", "#151109"] as const,
      outerStroke: "#C9B458",
      innerStroke: "#8C7B38",
      lineStroke: "#B8A34B",
      flourishPrimary: "#C9B458",
      flourishSecondary: "#94803A",
      textDefault: "#FCF5DF",
      textStrong: "#6EE7B7",
      textWeak: "#FCD34D",
      textMuted: "#D1C08A",
      fillSelected: "rgba(250, 204, 21, 0.22)",
      fillHover: "rgba(250, 204, 21, 0.12)",
      fillStrong: "rgba(16, 185, 129, 0.16)",
      fillWeak: "rgba(245, 158, 11, 0.16)",
      beamStroke: "rgba(250, 204, 21, 0.72)",
      centerBoxFill: "rgba(21, 17, 9, 0.72)",
    };
  }
  return {
    bgStops: ["#FCF8D6", "#F6F0C4", "#F1E9B4"] as const,
    outerStroke: "#7E792F",
    innerStroke: "#ACA64F",
    lineStroke: "#78732C",
    flourishPrimary: "#8C8636",
    flourishSecondary: "#B8B158",
    textDefault: "#17140F",
    textStrong: "#047857",
    textWeak: "#B45309",
    textMuted: "#6F682D",
    fillSelected: "rgba(217, 119, 6, 0.22)",
    fillHover: "rgba(180, 145, 50, 0.14)",
    fillStrong: "rgba(16, 185, 129, 0.14)",
    fillWeak: "rgba(245, 158, 11, 0.15)",
    beamStroke: "rgba(180, 83, 9, 0.55)",
    centerBoxFill: "rgba(252, 248, 214, 0.78)",
  };
}

function getHouseFill(
  houseNum: number,
  palette: ReturnType<typeof getPalette>,
  selectedHouse?: number | null,
  hoveredHouse?: number | null,
  strongestHouse?: number,
  weakestHouse?: number,
): string {
  if (selectedHouse === houseNum) return palette.fillSelected;
  if (hoveredHouse === houseNum) return palette.fillHover;
  if (strongestHouse === houseNum) return palette.fillStrong;
  if (weakestHouse === houseNum) return palette.fillWeak;
  return "transparent";
}

function getBinduColor(
  houseNum: number,
  palette: ReturnType<typeof getPalette>,
  interactive: boolean,
  strongestHouse?: number,
  weakestHouse?: number,
): string {
  if (interactive) {
    if (strongestHouse === houseNum) return palette.textStrong;
    if (weakestHouse === houseNum) return palette.textWeak;
  }
  return palette.textDefault;
}

function AshtakvargaChartSvgInner({
  houseBindus,
  style = "north",
  ariaLabel,
  isNight,
  size = "card",
  interactive = false,
  selectedHouse = null,
  hoveredHouse = null,
  strongestHouse,
  weakestHouse,
  houseSigns,
  animateOnView = true,
  showHouseNumbers = false,
  onHouseSelect,
  onHouseHover,
}: AshtakvargaChartSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const uid = useId();
  const gradId = `av-grad-${uid}`;
  const clipId = `av-clip-${uid}`;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(svgRef, { once: true, amount: 0.2 });
  const shouldDraw = !animateOnView || isInView;
  const palette = getPalette(isNight);

  const totalBindus = houseBindus.reduce((sum, n) => sum + (Number(n) || 0), 0);
  const numberFontSize = size === "modal" ? 17 : 16;

  const renderCornerFlourishes = () => (
    <motion.g
      clipPath={`url(#${clipId})`}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : 0.35 }}
      className="pointer-events-none"
      fill="none"
    >
      {CORNER_TRANSFORMS.map((transform, idx) => (
        <g key={idx} transform={transform}>
          <path
            d="M 0,0 L 14,0 C 10,3.5 6.5,6.5 5,11 C 6.5,6.5 3.5,3.5 0,0 Z"
            fill={palette.flourishSecondary}
            fillOpacity={0.28}
          />
          <path
            d="M 1.5,14 C 2.5,7.5 7.5,2.5 14,1.5"
            stroke={palette.flourishPrimary}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <path
            d="M 1.5,8.5 C 3.5,5 5,3.5 8.5,1.5"
            stroke={palette.flourishSecondary}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <circle cx="4.5" cy="4.5" r="1.25" fill={palette.flourishPrimary} />
        </g>
      ))}
    </motion.g>
  );

  const renderInteractiveProps = (houseNum: number, binduValue: number) => {
    if (!interactive) return {};
    const signLabel = houseSigns?.[houseNum - 1];
    const houseAria = signLabel
      ? `House ${houseNum}, ${signLabel}, ${binduValue} bindus`
      : `House ${houseNum}, ${binduValue} bindus`;
    return {
      tabIndex: 0,
      role: "button" as const,
      "aria-label": houseAria,
      "aria-pressed": selectedHouse === houseNum,
      onClick: () => onHouseSelect?.(houseNum),
      onMouseEnter: () => onHouseHover?.(houseNum),
      onMouseLeave: () => onHouseHover?.(null),
      onFocus: () => onHouseHover?.(houseNum),
      onBlur: () => onHouseHover?.(null),
      onKeyDown: (e: React.KeyboardEvent<SVGElement>) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onHouseSelect?.(houseNum);
        }
      },
    };
  };

  if (style === "south") {
    const cellSize = 219 / 4; // 54.75
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 240 240"
        role="img"
        aria-label={ariaLabel}
        className="h-auto w-full select-none"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.bgStops[0]} />
            <stop offset="52%" stopColor={palette.bgStops[1]} />
            <stop offset="100%" stopColor={palette.bgStops[2]} />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x="10.5" y="10.5" width="219" height="219" />
          </clipPath>
        </defs>

        {/* Parchment Background */}
        <rect x="6" y="6" width="228" height="228" fill={`url(#${gradId})`} />

        {/* Interactive Cells */}
        <g clipPath={`url(#${clipId})`}>
          {SOUTH_CELLS.map(([houseNum, row, col]) => {
            const x = 10.5 + col * cellSize;
            const y = 10.5 + row * cellSize;
            const bindus = houseBindus[houseNum - 1] ?? 0;
            const fill = getHouseFill(
              houseNum,
              palette,
              selectedHouse,
              hoveredHouse,
              strongestHouse,
              weakestHouse,
            );
            return (
              <rect
                key={houseNum}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={fill}
                className={
                  interactive
                    ? "cursor-pointer transition-colors duration-150 focus:outline-none"
                    : "pointer-events-none"
                }
                {...renderInteractiveProps(houseNum, bindus)}
              />
            );
          })}
          <rect
            x={10.5 + cellSize}
            y={10.5 + cellSize}
            width={cellSize * 2}
            height={cellSize * 2}
            fill={palette.centerBoxFill}
            className="pointer-events-none"
          />
        </g>

        {/* Double Border */}
        <motion.rect
          x="6"
          y="6"
          width="228"
          height="228"
          fill="none"
          stroke={palette.outerStroke}
          strokeWidth="2"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
          animate={shouldDraw ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: "easeOut" }}
        />
        <rect
          x="10.5"
          y="10.5"
          width="219"
          height="219"
          fill="none"
          stroke={palette.innerStroke}
          strokeWidth="0.9"
          className="pointer-events-none"
        />

        {/* Animated 4x4 Grid Lines */}
        <g
          clipPath={`url(#${clipId})`}
          stroke={palette.lineStroke}
          strokeWidth="1.2"
          fill="none"
          className="pointer-events-none"
        >
          {[1, 2, 3].map((i) => {
            const pos = 10.5 + i * cellSize;
            return (
              <g key={i}>
                <motion.line
                  x1={i === 2 ? 10.5 : pos}
                  y1={pos}
                  x2={i === 2 ? 10.5 + cellSize : 229.5}
                  y2={pos}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : 0.18 }}
                />
                {i === 2 && (
                  <motion.line
                    x1={10.5 + cellSize * 3}
                    y1={pos}
                    x2={229.5}
                    y2={pos}
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : 0.22 }}
                  />
                )}
                <motion.line
                  x1={pos}
                  y1={i === 2 ? 10.5 : 10.5}
                  x2={pos}
                  y2={i === 2 ? 10.5 + cellSize : 229.5}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : 0.24 }}
                />
                {i === 2 && (
                  <motion.line
                    x1={pos}
                    y1={10.5 + cellSize * 3}
                    x2={pos}
                    y2={229.5}
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : 0.28 }}
                  />
                )}
              </g>
            );
          })}
        </g>

        {renderCornerFlourishes()}

        {/* Center Summary Label */}
        <g className="pointer-events-none">
          <text
            x="120"
            y="112"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textMuted}
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.08em"
          >
            BINDUS
          </text>
          <text
            x="120"
            y="130"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textDefault}
            fontSize="16"
            fontWeight="700"
            className="tabular-nums"
          >
            {totalBindus}
          </text>
        </g>

        {/* Bindu Numbers */}
        {SOUTH_CELLS.map(([houseNum, row, col], idx) => {
          const cx = 10.5 + col * cellSize + cellSize / 2;
          const cy = 10.5 + row * cellSize + cellSize / 2;
          const bindus = houseBindus[houseNum - 1] ?? 0;
          return (
            <motion.g
              key={houseNum}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.24,
                delay: prefersReducedMotion ? 0 : 0.36 + idx * 0.025,
              }}
              className="pointer-events-none"
            >
              {showHouseNumbers && (
                <text
                  x={10.5 + col * cellSize + 8}
                  y={10.5 + row * cellSize + 10}
                  textAnchor="start"
                  dominantBaseline="central"
                  fill={palette.textMuted}
                  fontSize="8.5"
                  fontWeight="600"
                  className="tabular-nums"
                >
                  H{houseNum}
                </text>
              )}
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                fill={getBinduColor(houseNum, palette, interactive, strongestHouse, weakestHouse)}
                fontSize={numberFontSize}
                fontWeight="700"
                className="tabular-nums"
              >
                {bindus}
              </text>
            </motion.g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 240"
      role="img"
      aria-label={ariaLabel}
      className="h-auto w-full select-none"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.bgStops[0]} />
          <stop offset="52%" stopColor={palette.bgStops[1]} />
          <stop offset="100%" stopColor={palette.bgStops[2]} />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="10.5" y="10.5" width="219" height="219" />
        </clipPath>
      </defs>

      {/* Parchment Canvas */}
      <rect x="6" y="6" width="228" height="228" fill={`url(#${gradId})`} />

      {/* 12 House Polygons (interactive in modal) */}
      <g clipPath={`url(#${clipId})`}>
        {NORTH_HOUSES.map((h) => {
          const bindus = houseBindus[h.house - 1] ?? 0;
          const fill = getHouseFill(
            h.house,
            palette,
            selectedHouse,
            hoveredHouse,
            strongestHouse,
            weakestHouse,
          );
          return (
            <polygon
              key={h.house}
              points={h.points}
              fill={fill}
              className={
                interactive
                  ? "cursor-pointer transition-colors duration-150 focus:outline-none"
                  : "pointer-events-none"
              }
              {...renderInteractiveProps(h.house, bindus)}
            />
          );
        })}
      </g>

      {/* Outer Double Olive-Gold Frame */}
      <motion.rect
        x="6"
        y="6"
        width="228"
        height="228"
        fill="none"
        stroke={palette.outerStroke}
        strokeWidth="2"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.45 }}
        animate={shouldDraw ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.45 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: "easeOut" }}
      />
      <rect
        x="10.5"
        y="10.5"
        width="219"
        height="219"
        fill="none"
        stroke={palette.innerStroke}
        strokeWidth="0.9"
        className="pointer-events-none"
      />

      {/* Self-Drawing North Indian Diagonals & Central Diamond */}
      <g
        clipPath={`url(#${clipId})`}
        stroke={palette.lineStroke}
        strokeWidth="1.2"
        fill="none"
        className="pointer-events-none"
      >
        <motion.line
          x1="10.5"
          y1="10.5"
          x2="229.5"
          y2="229.5"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.42,
            delay: prefersReducedMotion ? 0 : 0.16,
            ease: "easeOut",
          }}
        />
        <motion.line
          x1="229.5"
          y1="10.5"
          x2="10.5"
          y2="229.5"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.42,
            delay: prefersReducedMotion ? 0 : 0.24,
            ease: "easeOut",
          }}
        />
        <motion.polygon
          points="120,10.5 229.5,120 120,229.5 10.5,120"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.3,
            ease: "easeOut",
          }}
        />
      </g>

      {/* Delicate Traveling Golden Highlight in Modal View */}
      {size === "modal" && !prefersReducedMotion && (
        <motion.polygon
          points="120,10.5 229.5,120 120,229.5 10.5,120"
          fill="none"
          stroke={palette.beamStroke}
          strokeWidth="1.5"
          strokeDasharray="28 620"
          animate={{ strokeDashoffset: [0, -648] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none"
        />
      )}

      {/* 4 Traditional Corner Flourishes */}
      {renderCornerFlourishes()}

      {/* 12 House Bindus */}
      {NORTH_HOUSES.map((h, idx) => {
        const bindus = houseBindus[h.house - 1] ?? 0;
        const binduColor = getBinduColor(
          h.house,
          palette,
          interactive,
          strongestHouse,
          weakestHouse,
        );
        return (
          <motion.g
            key={h.house}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.24,
              delay: prefersReducedMotion ? 0 : 0.38 + idx * 0.025,
            }}
            className="pointer-events-none"
          >
            {showHouseNumbers && (
              <text
                x={h.labelX}
                y={h.labelY}
                textAnchor="middle"
                dominantBaseline="central"
                fill={palette.textMuted}
                fontSize="8.5"
                fontWeight="600"
                className="tabular-nums"
              >
                H{h.house}
              </text>
            )}
            <text
              x={h.cx}
              y={h.cy}
              textAnchor="middle"
              dominantBaseline="central"
              fill={binduColor}
              fontSize={numberFontSize}
              fontWeight="700"
              className="tabular-nums"
            >
              {bindus}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

const AshtakvargaChartSvg = memo(AshtakvargaChartSvgInner);
export default AshtakvargaChartSvg;
