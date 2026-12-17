import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { HoroscopePeriod } from "../../../../data/horoscope/mockReadings";

interface PeriodTabsProps {
  period: HoroscopePeriod;
  onChange: (period: HoroscopePeriod) => void;
}

const PERIOD_OPTIONS: Array<{ id: HoroscopePeriod; label: string }> = [
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export default function PeriodTabs({ period, onChange }: PeriodTabsProps) {
  const prefersReducedMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % PERIOD_OPTIONS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + PERIOD_OPTIONS.length) % PERIOD_OPTIONS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = PERIOD_OPTIONS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      onChange(PERIOD_OPTIONS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Horoscope period"
      className="inline-flex max-w-full overflow-x-auto rounded-full border border-[var(--tone-border)] bg-[var(--tone-surface)] p-1"
    >
      {PERIOD_OPTIONS.map((opt, idx) => {
        const isActive = period === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`horoscope-period-${opt.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(opt.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative min-h-[44px] shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:px-5 sm:text-sm ${
              isActive
                ? "text-[#1C1510]"
                : "text-[var(--tone-body)] hover:text-[var(--tone-text)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : "horoscope-period-pill"}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[#FACC15] shadow-xs"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
