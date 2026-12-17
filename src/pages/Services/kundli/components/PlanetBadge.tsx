import { getPlanetDignity, type PlanetDignity } from "./kundliChartUtils";
import type { ChartPlanetItem } from "../types/kundli";

interface PlanetBadgeProps {
  planet: ChartPlanetItem;
  isNight: boolean;
  compact?: boolean;
}

const DIGNITY_STYLES: Record<PlanetDignity, string> = {
  Exalted: "border-emerald-500/40 bg-emerald-500/12 text-emerald-500",
  Debilitated: "border-rose-500/40 bg-rose-500/12 text-rose-500",
  Own: "border-amber-500/40 bg-amber-500/12 text-amber-600 dark:text-amber-400",
  Neutral: "",
};

export default function PlanetBadge({
  planet,
  isNight,
  compact = false,
}: PlanetBadgeProps) {
  const dignity = getPlanetDignity(planet.id, planet.signNumber);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors ${
        isNight
          ? "border-white/10 bg-white/[0.04] text-[#FAF7F2]"
          : "border-(--tone-border) bg-(--tone-surface)/80 text-(--tone-text)"
      }`}
    >
      <span className="font-semibold">
        {compact ? planet.id : planet.name}
      </span>
      <span className="text-[11px] text-(--tone-body) tabular-nums">
        {planet.degree}
      </span>
      {planet.isRetrograde && (
        <span
          title="Retrograde"
          className="rounded border border-violet-500/40 bg-violet-500/15 px-1 text-[10px] font-bold text-violet-400"
        >
          R
        </span>
      )}
      {dignity !== "Neutral" && (
        <span
          className={`rounded border px-1 text-[10px] font-semibold ${DIGNITY_STYLES[dignity]}`}
        >
          {dignity}
        </span>
      )}
    </span>
  );
}
