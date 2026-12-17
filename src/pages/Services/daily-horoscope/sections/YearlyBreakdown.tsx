import type { YearlyQuarter } from "../../../../data/horoscope/mockReadings";

interface YearlyBreakdownProps {
  quarters: YearlyQuarter[];
  bestMonths?: string[];
  carefulMonths?: string[];
}

export default function YearlyBreakdown({
  quarters,
  bestMonths = [],
  carefulMonths = [],
}: YearlyBreakdownProps) {
  return (
    <div className="mt-6 space-y-5 border-t border-[var(--tone-border)] pt-6">
      <div>
        <h3 className="font-heading text-lg font-bold text-[var(--tone-text)]">
          Quarter-by-Quarter Overview
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {quarters.map((q) => (
            <div
              key={q.quarter}
              className="rounded-xl border border-[var(--tone-border)] bg-[var(--tone-surface)]/55 p-4"
            >
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#CA8A04] uppercase dark:text-[#FACC15]">
                {q.quarter}
              </p>
              <p className="mt-1 font-heading text-base font-bold text-[var(--tone-text)]">
                {q.theme}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--tone-body)]">
                {q.focus}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Best / Careful Months Mini Strip */}
      <div className="grid gap-3 rounded-xl border border-[var(--tone-border)] bg-[var(--tone-surface)]/45 p-4 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
            Supportive Months
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--tone-text)]">
            {bestMonths.join(" · ")}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-400">
            Careful / Paced Months
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--tone-text)]">
            {carefulMonths.join(" · ")}
          </p>
        </div>
      </div>
    </div>
  );
}
