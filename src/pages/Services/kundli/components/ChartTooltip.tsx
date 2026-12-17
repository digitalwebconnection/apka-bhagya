import { X } from "lucide-react";
import PlanetBadge from "./PlanetBadge";
import { HOUSE_MEANINGS } from "./kundliChartUtils";
import type { ChartHouseData } from "../types/kundli";

interface ChartTooltipProps {
  house: ChartHouseData;
  lagnaSignNumber: number;
  isNight: boolean;
  onClose?: () => void;
}

export default function ChartTooltip({
  house,
  lagnaSignNumber,
  isNight,
  onClose,
}: ChartTooltipProps) {
  const meaning = HOUSE_MEANINGS[house.house];
  const isLagna = house.house === 1 || house.signNumber === lagnaSignNumber;
  const accentText = isNight ? "text-gold" : "text-brown";

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label={`Details for House ${house.house}`}
      className={`mt-3 rounded-xl border p-3.5 text-left transition-all ${
        isNight
          ? "border-gold/35 bg-[#14100C]/95 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.8)]"
          : "border-(--tone-border) bg-(--tone-card) shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-semibold tracking-wider uppercase ${accentText}`}
            >
              House {house.house}
            </span>
            {meaning && (
              <span className="text-xs font-medium text-(--tone-body)">
                • {meaning.title}
              </span>
            )}
            {isLagna && (
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                  isNight
                    ? "border-gold/40 bg-gold/15 text-gold"
                    : "border-brown/30 bg-brown/10 text-brown"
                }`}
              >
                Lagna
              </span>
            )}
          </div>
          <p className="mt-0.5 font-heading text-sm font-semibold text-(--tone-text)">
            {house.signName} (Sign {house.signNumber})
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close house details"
            className="rounded-md p-1 text-(--tone-body) transition-colors hover:bg-(--tone-surface) hover:text-(--tone-text)"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {meaning && (
        <p className="mt-1 text-xs leading-relaxed text-(--tone-body)">
          {meaning.summary}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {house.planets.length > 0 ? (
          house.planets.map((planet) => (
            <PlanetBadge
              key={planet.id}
              planet={planet}
              isNight={isNight}
            />
          ))
        ) : (
          <span className="text-xs text-(--tone-body)">
            No planets placed in this house.
          </span>
        )}
      </div>
    </div>
  );
}
