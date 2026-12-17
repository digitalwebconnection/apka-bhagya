import { memo, useId, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { SOUTH_SIGN_CELLS, getPlanetDignity } from "./kundliChartUtils";
import type { ChartHouseData, ChartPlanetItem, ChartStyle } from "../types/kundli";

export interface VargaChartSvgProps {
  houses: ChartHouseData[];
  lagnaSignNumber: number;
  shortCode: string;
  style?: ChartStyle;
  isNight: boolean;
  ariaLabel: string;
  animateOnView?: boolean;
  vargottamaIds?: ReadonlySet<ChartPlanetItem["id"]>;
}

interface NorthHouseSpec {
  house: number;
  points: string;
  cx: number;
  cy: number;
  signX: number;
  signY: number;
  perRow: 2 | 3;
}

const NORTH_HOUSES: NorthHouseSpec[] = [
  { house: 1, points: "120,10.5 174.75,65.25 120,120 65.25,65.25", cx: 120, cy: 65, signX: 120, signY: 103, perRow: 3 },
  { house: 2, points: "10.5,10.5 120,10.5 65.25,65.25", cx: 65.25, cy: 27, signX: 65.25, signY: 51, perRow: 3 },
  { house: 3, points: "10.5,10.5 65.25,65.25 10.5,120", cx: 28, cy: 65.25, signX: 51, signY: 65.25, perRow: 2 },
  { house: 4, points: "10.5,120 65.25,65.25 120,120 65.25,174.75", cx: 60, cy: 120, signX: 101, signY: 120, perRow: 3 },
  { house: 5, points: "10.5,120 65.25,174.75 10.5,229.5", cx: 28, cy: 174.75, signX: 51, signY: 174.75, perRow: 2 },
  { house: 6, points: "10.5,229.5 65.25,174.75 120,229.5", cx: 65.25, cy: 212, signX: 65.25, signY: 189, perRow: 3 },
  { house: 7, points: "120,120 174.75,174.75 120,229.5 65.25,174.75", cx: 120, cy: 177, signX: 120, signY: 138, perRow: 3 },
  { house: 8, points: "120,229.5 174.75,174.75 229.5,229.5", cx: 174.75, cy: 212, signX: 174.75, signY: 189, perRow: 3 },
  { house: 9, points: "174.75,174.75 229.5,120 229.5,229.5", cx: 212, cy: 174.75, signX: 189, signY: 174.75, perRow: 2 },
  { house: 10, points: "120,120 174.75,65.25 229.5,120 174.75,174.75", cx: 180, cy: 120, signX: 139, signY: 120, perRow: 3 },
  { house: 11, points: "174.75,65.25 229.5,10.5 229.5,120", cx: 212, cy: 65.25, signX: 189, signY: 65.25, perRow: 2 },
  { house: 12, points: "120,10.5 229.5,10.5 174.75,65.25", cx: 174.75, cy: 27, signX: 174.75, signY: 51, perRow: 3 },
];

const SHORT_SIGN_ENGLISH: Record<number, string> = {
  1: "Aries",
  2: "Taurus",
  3: "Gemini",
  4: "Cancer",
  5: "Leo",
  6: "Virgo",
  7: "Libra",
  8: "Scorpio",
  9: "Sagittarius",
  10: "Capricorn",
  11: "Aquarius",
  12: "Pisces",
};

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
      textMuted: "#D1C08A",
      textAccent: "#FACC15",
      exalted: "#6EE7B7",
      debilitated: "#FDA4AF",
      retrograde: "#C4B5FD",
      lagnaFill: "rgba(250, 204, 21, 0.12)",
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
    textMuted: "#6F682D",
    textAccent: "#7C4D2B",
    exalted: "#047857",
    debilitated: "#BE123C",
    retrograde: "#6D28D9",
    lagnaFill: "rgba(180, 120, 40, 0.14)",
    centerBoxFill: "rgba(252, 248, 214, 0.78)",
  };
}

function getPlanetFill(
  planet: ChartPlanetItem,
  palette: ReturnType<typeof getPalette>,
): string {
  const dignity = getPlanetDignity(planet.id, planet.signNumber);
  if (dignity === "Exalted") return palette.exalted;
  if (dignity === "Debilitated") return palette.debilitated;
  if (planet.isRetrograde) return palette.retrograde;
  return palette.textDefault;
}

function renderPlanetRows(
  planets: ChartPlanetItem[],
  cx: number,
  cy: number,
  perRow: 2 | 3,
  palette: ReturnType<typeof getPalette>,
  vargottamaIds?: ReadonlySet<ChartPlanetItem["id"]>,
  fontSize = 9.5,
  lineHeight = 11.5,
) {
  if (planets.length === 0) return null;
  const rows: ChartPlanetItem[][] = [];
  for (let i = 0; i < planets.length && rows.length < 3; i += perRow) {
    rows.push(planets.slice(i, i + perRow));
  }
  const startY = cy - ((rows.length - 1) * lineHeight) / 2;

  return rows.map((group, rowIdx) => (
    <text
      key={rowIdx}
      x={cx}
      y={startY + rowIdx * lineHeight}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={fontSize}
      fontWeight="700"
      className="pointer-events-none"
    >
      {group.map((p, idx) => {
        const isVarg = vargottamaIds?.has(p.id);
        return (
          <tspan key={p.id} fill={getPlanetFill(p, palette)}>
            {idx > 0 ? " " : ""}
            {p.id}
            {p.isRetrograde ? "*" : ""}
            {isVarg ? (
              <tspan fill={palette.textAccent} fontSize={fontSize - 2}>
                •
              </tspan>
            ) : null}
          </tspan>
        );
      })}
    </text>
  ));
}

function VargaChartSvgInner({
  houses,
  lagnaSignNumber,
  shortCode,
  style = "north",
  isNight,
  ariaLabel,
  animateOnView = true,
  vargottamaIds,
}: VargaChartSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const uid = useId();
  const gradId = `vc-grad-${uid}`;
  const clipId = `vc-clip-${uid}`;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(svgRef, { once: true, amount: 0.2 });
  const shouldDraw = !animateOnView || isInView;
  const palette = getPalette(isNight);

  const renderCornerFlourishes = () => (
    <motion.g
      clipPath={`url(#${clipId})`}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.35,
        delay: prefersReducedMotion ? 0 : 0.3,
      }}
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

  if (style === "south") {
    const cellSize = 219 / 4; // 54.75
    const lagnaLabel = SHORT_SIGN_ENGLISH[lagnaSignNumber] ?? `Sign ${lagnaSignNumber}`;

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

        <rect x="6" y="6" width="228" height="228" fill={`url(#${gradId})`} />

        {/* Fixed-sign Lagna highlight & center box */}
        <g clipPath={`url(#${clipId})`} className="pointer-events-none">
          {houses.map((h) => {
            const cell = SOUTH_SIGN_CELLS[h.signNumber];
            if (!cell) return null;
            const [row, col] = cell;
            const x = 10.5 + col * cellSize;
            const y = 10.5 + row * cellSize;
            const isLagna = h.signNumber === lagnaSignNumber;
            return (
              <rect
                key={h.house}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={isLagna ? palette.lagnaFill : "transparent"}
              />
            );
          })}
          <rect
            x={10.5 + cellSize}
            y={10.5 + cellSize}
            width={cellSize * 2}
            height={cellSize * 2}
            fill={palette.centerBoxFill}
          />
        </g>

        {/* Double Frame */}
        <motion.rect
          x="6"
          y="6"
          width="228"
          height="228"
          fill="none"
          stroke={palette.outerStroke}
          strokeWidth="2"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.45 }}
          animate={
            shouldDraw
              ? { pathLength: 1, opacity: 1 }
              : { pathLength: 0, opacity: 0.45 }
          }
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
          strokeWidth="1.15"
          fill="none"
          className="pointer-events-none"
        >
          {[1, 2, 3].map((i) => {
            const pos = 10.5 + i * cellSize;
            return (
              <g key={i}>
                <motion.line
                  x1={10.5}
                  y1={pos}
                  x2={i === 2 ? 10.5 + cellSize : 229.5}
                  y2={pos}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.38,
                    delay: prefersReducedMotion ? 0 : 0.14,
                  }}
                />
                {i === 2 && (
                  <motion.line
                    x1={10.5 + cellSize * 3}
                    y1={pos}
                    x2={229.5}
                    y2={pos}
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.38,
                      delay: prefersReducedMotion ? 0 : 0.18,
                    }}
                  />
                )}
                <motion.line
                  x1={pos}
                  y1={10.5}
                  x2={pos}
                  y2={i === 2 ? 10.5 + cellSize : 229.5}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.38,
                    delay: prefersReducedMotion ? 0 : 0.2,
                  }}
                />
                {i === 2 && (
                  <motion.line
                    x1={pos}
                    y1={10.5 + cellSize * 3}
                    x2={pos}
                    y2={229.5}
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.38,
                      delay: prefersReducedMotion ? 0 : 0.24,
                    }}
                  />
                )}
              </g>
            );
          })}
        </g>

        {renderCornerFlourishes()}

        {/* Center Varga Identity */}
        <g className="pointer-events-none">
          <text
            x="120"
            y="112"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textDefault}
            fontSize="15"
            fontWeight="700"
          >
            {shortCode}
          </text>
          <text
            x="120"
            y="130"
            textAnchor="middle"
            dominantBaseline="central"
            fill={palette.textMuted}
            fontSize="9.5"
            fontWeight="600"
          >
            {lagnaLabel}
          </text>
        </g>

        {/* Sign numbers & planets */}
        {houses.map((h, idx) => {
          const cell = SOUTH_SIGN_CELLS[h.signNumber];
          if (!cell) return null;
          const [row, col] = cell;
          const x = 10.5 + col * cellSize;
          const y = 10.5 + row * cellSize;
          const isLagna = h.signNumber === lagnaSignNumber;

          return (
            <motion.g
              key={h.house}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.22,
                delay: prefersReducedMotion ? 0 : 0.32 + idx * 0.02,
              }}
              className="pointer-events-none"
            >
              <text
                x={x + 6}
                y={y + 10}
                textAnchor="start"
                dominantBaseline="central"
                fill={palette.textMuted}
                fontSize="8"
                fontWeight="600"
                className="tabular-nums"
              >
                {h.signNumber}
              </text>
              {isLagna && (
                <text
                  x={x + cellSize - 6}
                  y={y + 10}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill={palette.textAccent}
                  fontSize="8"
                  fontWeight="700"
                >
                  As
                </text>
              )}
              {renderPlanetRows(
                h.planets,
                x + cellSize / 2,
                y + cellSize / 2 + 4,
                2,
                palette,
                vargottamaIds,
                8.5,
                10.5,
              )}
            </motion.g>
          );
        })}
      </svg>
    );
  }

  // North Indian 240x240 Manuscript Chart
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

      <rect x="6" y="6" width="228" height="228" fill={`url(#${gradId})`} />

      {/* Lagna House 1 Subtle Tint */}
      <g clipPath={`url(#${clipId})`} className="pointer-events-none">
        <polygon points={NORTH_HOUSES[0].points} fill={palette.lagnaFill} />
      </g>

      {/* Outer Double Frame */}
      <motion.rect
        x="6"
        y="6"
        width="228"
        height="228"
        fill="none"
        stroke={palette.outerStroke}
        strokeWidth="2"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.45 }}
        animate={
          shouldDraw
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: 0, opacity: 0.45 }
        }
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

      {/* Self-Drawing Diagonals & Central Diamond */}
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
            duration: prefersReducedMotion ? 0 : 0.4,
            delay: prefersReducedMotion ? 0 : 0.14,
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
            duration: prefersReducedMotion ? 0 : 0.4,
            delay: prefersReducedMotion ? 0 : 0.2,
            ease: "easeOut",
          }}
        />
        <motion.polygon
          points="120,10.5 229.5,120 120,229.5 10.5,120"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={shouldDraw ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.26,
            ease: "easeOut",
          }}
        />
      </g>

      {renderCornerFlourishes()}

      {/* Houses: sign number & planets */}
      {NORTH_HOUSES.map((spec, idx) => {
        const houseData = houses.find((item) => item.house === spec.house);
        if (!houseData) return null;

        return (
          <motion.g
            key={spec.house}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={shouldDraw ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              delay: prefersReducedMotion ? 0 : 0.34 + idx * 0.02,
            }}
            className="pointer-events-none"
          >
            <text
              x={spec.signX}
              y={spec.signY}
              textAnchor="middle"
              dominantBaseline="central"
              fill={palette.textMuted}
              fontSize="8"
              fontWeight="600"
              className="tabular-nums"
            >
              {houseData.signNumber}
            </text>
            {spec.house === 1 && (
              <text
                x={120}
                y={29}
                textAnchor="middle"
                dominantBaseline="central"
                fill={palette.textAccent}
                fontSize="8"
                fontWeight="700"
              >
                As
              </text>
            )}
            {renderPlanetRows(
              houseData.planets,
              spec.cx,
              spec.cy,
              spec.perRow,
              palette,
              vargottamaIds,
              9,
              11,
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}

const VargaChartSvg = memo(VargaChartSvgInner);
export default VargaChartSvg;
