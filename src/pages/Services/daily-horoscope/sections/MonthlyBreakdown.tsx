import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { MonthlyWeek } from "../../../../data/horoscope/mockReadings";

interface MonthlyBreakdownProps {
  weeks: MonthlyWeek[];
}

export default function MonthlyBreakdown({ weeks }: MonthlyBreakdownProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="mt-6 border-t border-[var(--tone-border)] pt-6">
      <h3 className="font-heading text-lg font-bold text-[var(--tone-text)]">
        Week-by-Week Breakdown
      </h3>
      <div className="mt-3 divide-y divide-[var(--tone-border)] rounded-xl border border-[var(--tone-border)] bg-[var(--tone-surface)]/55">
        {weeks.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.week}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
              >
                <span className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#CA8A04] dark:text-[#FACC15]">
                    {item.week}
                  </span>
                  <span className="font-heading text-sm font-bold text-[var(--tone-text)] sm:text-base">
                    {item.theme}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--tone-body)] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="px-4 pb-4 text-sm leading-relaxed text-[var(--tone-body)]">
                  {item.guidance}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
