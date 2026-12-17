import { useId, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  EAST_SIGN_SHAPES,
  NORTH_CENTERS,
  NORTH_POLYGONS,
  SOUTH_SIGN_CELLS,
  formatHouseAriaLabel,
  getPlanetDignity,
  type ExtendedChartStyle,
} from "./kundliChartUtils";
import type { ChartHouseData, ChartPlanetItem } from "../types/kundli";

interface ChartSvgProps {
  houses: ChartHouseData[];
  lagnaSignNumber: number;
  chartStyle: ExtendedChartStyle;
  title?: string;
  ariaLabel: string;
  selectedHouse?: number | null;
  hoveredHouse?: number | null;
  isNight: boolean;
  svgRef?: RefObject<SVGSVGElement | null>;
  onHouseClick?: (house: ChartHouseData) => void;
  onHouseHover?: (house: ChartHouseData | null) => void;
}

function getPlanetFillClass(planet: ChartPlanetItem, isNight: boolean): string {
  const dignity = getPlanetDignity(planet.id, planet.signNumber);
  if (dignity === "Exalted") return "fill-emerald-500";
  if (dignity === "Debilitated") return "fill-rose-500";
  if (planet.isRetrograde) return isNight ? "fill-violet-300" : "fill-violet-700";
  return "fill-(--tone-text)";
}

function renderPlanetLines(
  planets: ChartPlanetItem[],
  x: number,
  y: number,
  isNight: boolean,
  fontSizeClass: string,
  lineHeight = 15,
) {
  if (planets.length === 0) return null;
  const lines = [planets.slice(0, 3), planets.slice(3, 6), planets.slice(6, 9)].filter(
    (g) => g.length > 0,
  );

  return lines.map((group, lineIdx) => (
    <text
      key={lineIdx}
      x={x}
      y={y + lineIdx * lineHeight}
      textAnchor="middle"
      className={`pointer-events-none font-semibold ${fontSizeClass}`}
    >
      {group.map((p, idx) => (
        <tspan key={p.id} className={getPlanetFillClass(p, isNight)}>
          {idx > 0 ? " " : ""}
          {p.id}
          {p.isRetrograde ? "*" : ""}
        </tspan>
      ))}
    </text>
  ));
}

export default function ChartSvg({
  houses,
  lagnaSignNumber,
  chartStyle,
  title,
  ariaLabel,
  selectedHouse,
  hoveredHouse,
  isNight,
  svgRef,
  onHouseClick,
  onHouseHover,
}: ChartSvgProps) {
  const clipId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeHouse = selectedHouse ?? hoveredHouse ?? null;
  const lineStroke = isNight ? "stroke-gold/55" : "stroke-brown/55";
  const accentFill = isNight ? "fill-gold" : "fill-brown";
  const lagnaTint = isNight ? "fill-gold/10" : "fill-amber-500/12";
  const activeTint = isNight ? "fill-gold/20" : "fill-amber-500/22";

  if (chartStyle === "north") {
    return (
      <svg
        ref={svgRef}
        key="north"
        viewBox="0 0 360 360"
        role="img"
        aria-label={ariaLabel}
        className="h-auto w-full select-none"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="10" y="10" width="340" height="340" rx="12" />
          </clipPath>
        </defs>

        {/* Outer frame draws in */}
        <motion.rect
          x="10"
          y="10"
          width="340"
          height="340"
          rx="12"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: "easeOut" }}
          className={
            isNight
              ? "fill-card-dark/90 stroke-gold/45"
              : "fill-(--tone-surface)/70 stroke-brown/40"
          }
          strokeWidth="1.75"
        />

        <g clipPath={`url(#${clipId})`}>
          {houses.map((h) => {
            const isSelected = activeHouse === h.house;
            const isLagna = h.house === 1;
            const fillClass = isSelected
              ? activeTint
              : isLagna
                ? lagnaTint
                : "fill-transparent";

            return (
              <polygon
                key={h.house}
                points={NORTH_POLYGONS[h.house]}
                onClick={() => onHouseClick?.(h)}
                onMouseEnter={() => onHouseHover?.(h)}
                onMouseLeave={() => onHouseHover?.(null)}
                onFocus={() => onHouseHover?.(h)}
                onBlur={() => onHouseHover?.(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onHouseClick?.(h);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={formatHouseAriaLabel(h)}
                className={`cursor-pointer transition-colors duration-150 focus:outline-none ${fillClass} hover:${lagnaTint}`}
              />
            );
          })}
        </g>

        {/* Animated Kundli geometry draw-in */}
        <g
          clipPath={`url(#${clipId})`}
          className={`pointer-events-none ${lineStroke}`}
          strokeWidth="1.35"
          fill="none"
        >
          <motion.line
            x1="10"
            y1="10"
            x2="350"
            y2="350"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.3,
              ease: "easeOut",
            }}
          />
          <motion.line
            x1="350"
            y1="10"
            x2="10"
            y2="350"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.2,
              ease: "easeOut",
            }}
          />
          <motion.polygon
            points="180,10 350,180 180,350 10,180"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.6,
              delay: prefersReducedMotion ? 0 : 0.28,
              ease: "easeOut",
            }}
          />
        </g>

        {/* Subtle traveling highlight along the central diamond */}
        {!prefersReducedMotion && (
          <motion.polygon
            points="180,10 350,180 180,350 10,180"
            fill="none"
            className={isNight ? "stroke-gold/55" : "stroke-amber-500/45"}
            strokeWidth="1.6"
            strokeDasharray="36 920"
            animate={{ strokeDashoffset: [0, -956] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          />
        )}

        {/* House numbers & planets stagger in */}
        {houses.map((h, idx) => {
          const pos = NORTH_CENTERS[h.house];
          return (
            <motion.g
              key={h.house}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                delay: prefersReducedMotion ? 0 : 0.35 + idx * 0.025,
              }}
              className="pointer-events-none"
            >
              <text
                x={pos.x}
                y={pos.signY}
                textAnchor="middle"
                className="fill-(--tone-body) text-[10px] font-semibold tabular-nums"
              >
                {h.signNumber}
              </text>
              {h.house === 1 && (
                <text
                  x={pos.x}
                  y={pos.signY + 13}
                  textAnchor="middle"
                  className={`${accentFill} text-[10px] font-bold`}
                >
                  As
                </text>
              )}
              {renderPlanetLines(
                h.planets,
                pos.x,
                pos.y + (h.house === 1 ? 8 : 0),
                isNight,
                "text-[12px]",
              )}
            </motion.g>
          );
        })}
      </svg>
    );
  }

  if (chartStyle === "south") {
    return (
      <svg
        ref={svgRef}
        key="south"
        viewBox="0 0 360 360"
        role="img"
        aria-label={ariaLabel}
        className="h-auto w-full select-none"
      >
        <motion.rect
          x="8"
          y="8"
          width="344"
          height="344"
          rx="12"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: "easeOut" }}
          className={
            isNight
              ? "fill-card-dark/90 stroke-gold/45"
              : "fill-(--tone-surface)/70 stroke-brown/40"
          }
          strokeWidth="1.75"
        />

        {houses.map((h, idx) => {
          const [row, col] = SOUTH_SIGN_CELLS[h.signNumber];
          const x = 8 + col * 86;
          const y = 8 + row * 86;
          const isSelected = activeHouse === h.house;
          const isLagna = h.signNumber === lagnaSignNumber;
          const fillClass = isSelected
            ? activeTint
            : isLagna
              ? lagnaTint
              : "fill-transparent";

          return (
            <g key={h.house}>
              <motion.rect
                x={x}
                y={y}
                width="86"
                height="86"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.4,
                  delay: prefersReducedMotion ? 0 : idx * 0.025,
                  ease: "easeOut",
                }}
                onClick={() => onHouseClick?.(h)}
                onMouseEnter={() => onHouseHover?.(h)}
                onMouseLeave={() => onHouseHover?.(null)}
                onFocus={() => onHouseHover?.(h)}
                onBlur={() => onHouseHover?.(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onHouseClick?.(h);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={formatHouseAriaLabel(h)}
                className={`cursor-pointer transition-colors duration-150 focus:outline-none ${lineStroke} ${fillClass}`}
                strokeWidth="1.2"
              />
              <motion.g
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.25,
                  delay: prefersReducedMotion ? 0 : 0.25 + idx * 0.025,
                }}
                className="pointer-events-none"
              >
                <text
                  x={x + 8}
                  y={y + 17}
                  className="fill-(--tone-body) text-[10px] font-semibold tabular-nums"
                >
                  {h.signNumber}
                </text>
                {isLagna && (
                  <text
                    x={x + 78}
                    y={y + 17}
                    textAnchor="end"
                    className={`${accentFill} text-[10px] font-bold`}
                  >
                    As
                  </text>
                )}
                {renderPlanetLines(
                  h.planets,
                  x + 43,
                  y + 44,
                  isNight,
                  "text-[11px]",
                  14,
                )}
              </motion.g>
            </g>
          );
        })}

        <motion.rect
          x="94"
          y="94"
          width="172"
          height="172"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.25,
          }}
          className={`fill-(--tone-card) ${lineStroke}`}
          strokeWidth="1.2"
        />
        <text
          x="180"
          y="174"
          textAnchor="middle"
          className="fill-(--tone-text) font-heading text-[14px] font-semibold"
        >
          {title ?? "Kundli"}
        </text>
        <text
          x="180"
          y="194"
          textAnchor="middle"
          className={`${accentFill} text-[11px] font-medium`}
        >
          South Indian
        </text>
      </svg>
    );
  }

  // East Indian (Bengali/Maithili) 3x3 Chart
  return (
    <svg
      ref={svgRef}
      key="east"
      viewBox="0 0 360 360"
      role="img"
      aria-label={ariaLabel}
      className="h-auto w-full select-none"
    >
      <motion.rect
        x="10"
        y="10"
        width="340"
        height="340"
        rx="12"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: "easeOut" }}
        className={
          isNight
            ? "fill-card-dark/90 stroke-gold/45"
            : "fill-(--tone-surface)/70 stroke-brown/40"
        }
        strokeWidth="1.75"
      />

      {houses.map((h, idx) => {
        const shape = EAST_SIGN_SHAPES[h.signNumber];
        const isSelected = activeHouse === h.house;
        const isLagna = h.signNumber === lagnaSignNumber;
        const fillClass = isSelected
          ? activeTint
          : isLagna
            ? lagnaTint
            : "fill-transparent";

        return (
          <g key={h.house}>
            <motion.polygon
              points={shape.points}
              initial={prefersReducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                delay: prefersReducedMotion ? 0 : idx * 0.025,
                ease: "easeOut",
              }}
              onClick={() => onHouseClick?.(h)}
              onMouseEnter={() => onHouseHover?.(h)}
              onMouseLeave={() => onHouseHover?.(null)}
              onFocus={() => onHouseHover?.(h)}
              onBlur={() => onHouseHover?.(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onHouseClick?.(h);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={formatHouseAriaLabel(h)}
              className={`cursor-pointer transition-colors duration-150 focus:outline-none ${lineStroke} ${fillClass}`}
              strokeWidth="1.2"
            />
            <motion.g
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.25,
                delay: prefersReducedMotion ? 0 : 0.25 + idx * 0.025,
              }}
              className="pointer-events-none"
            >
              <text
                x={shape.signX}
                y={shape.signY}
                textAnchor="middle"
                className="fill-(--tone-body) text-[10px] font-semibold tabular-nums"
              >
                {h.signNumber}
              </text>
              {isLagna && (
                <text
                  x={shape.cx}
                  y={shape.cy - 16}
                  textAnchor="middle"
                  className={`${accentFill} text-[10px] font-bold`}
                >
                  As
                </text>
              )}
              {renderPlanetLines(
                h.planets,
                shape.cx,
                shape.cy + (isLagna ? 2 : 0),
                isNight,
                "text-[11px]",
                13,
              )}
            </motion.g>
          </g>
        );
      })}

      {/* Center Label Cell */}
      <motion.rect
        x="123"
        y="123"
        width="114"
        height="114"
        initial={prefersReducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.5,
          delay: prefersReducedMotion ? 0 : 0.25,
        }}
        className={`fill-(--tone-card) ${lineStroke}`}
        strokeWidth="1.2"
      />
      <text
        x="180"
        y="175"
        textAnchor="middle"
        className="fill-(--tone-text) font-heading text-[13px] font-semibold"
      >
        {title ?? "Kundli"}
      </text>
      <text
        x="180"
        y="194"
        textAnchor="middle"
        className={`${accentFill} text-[10px] font-medium`}
      >
        East Indian
      </text>
    </svg>
  );
}
