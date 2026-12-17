import { getPlanetDignity } from "./kundliChartUtils";
import type { ChartHouseData } from "../types/kundli";

interface PlanetTableProps {
  houses: ChartHouseData[];
  isNight: boolean;
  onSelectHouse?: (house: ChartHouseData) => void;
}

export default function PlanetTable({
  houses,
  isNight,
  onSelectHouse,
}: PlanetTableProps) {
  const rows = houses.flatMap((h) =>
    h.planets.map((p) => ({ houseData: h, planet: p })),
  );

  if (rows.length === 0) return null;

  return (
    <div
      className={`mt-3 overflow-hidden rounded-xl border ${
        isNight
          ? "border-white/10 bg-[#14100C]/80"
          : "border-(--tone-border) bg-(--tone-card)"
      }`}
    >
      {/* Desktop / Tablet Table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-(--tone-border) text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
              <th className="px-3 py-2">Planet</th>
              <th className="px-3 py-2">Sign</th>
              <th className="px-3 py-2">Degree</th>
              <th className="px-3 py-2 text-right">House</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--tone-border)/50">
            {rows.map(({ houseData, planet }) => {
              const dignity = getPlanetDignity(planet.id, planet.signNumber);
              return (
                <tr
                  key={`${planet.id}-${houseData.house}`}
                  onClick={() => onSelectHouse?.(houseData)}
                  className={
                    onSelectHouse
                      ? "cursor-pointer transition-colors hover:bg-(--tone-surface)"
                      : ""
                  }
                >
                  <td className="px-3 py-2 font-semibold text-(--tone-text)">
                    {planet.name}
                    {planet.isRetrograde && (
                      <span className="ml-1 text-[10px] font-bold text-violet-400">
                        (R)
                      </span>
                    )}
                    {dignity !== "Neutral" && (
                      <span className="ml-1.5 text-[10px] font-medium text-(--tone-body)">
                        • {dignity}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-(--tone-body)">
                    {planet.signName}
                  </td>
                  <td className="px-3 py-2 text-(--tone-text) tabular-nums">
                    {planet.degree}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-(--tone-text) tabular-nums">
                    H{houseData.house}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (< sm) */}
      <div className="divide-y divide-(--tone-border)/50 sm:hidden">
        {rows.map(({ houseData, planet }) => (
          <button
            key={`${planet.id}-${houseData.house}`}
            type="button"
            onClick={() => onSelectHouse?.(houseData)}
            className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-(--tone-surface)"
          >
            <div>
              <span className="font-semibold text-(--tone-text)">
                {planet.name}
                {planet.isRetrograde ? " (R)" : ""}
              </span>
              <span className="ml-1.5 text-(--tone-body)">
                {planet.signName}
              </span>
            </div>
            <div className="text-right tabular-nums">
              <span className="text-(--tone-text)">{planet.degree}</span>
              <span className="ml-2 font-semibold text-(--tone-body)">
                H{houseData.house}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
