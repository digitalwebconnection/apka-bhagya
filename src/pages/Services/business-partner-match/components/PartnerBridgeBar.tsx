interface PartnerBridgeBarProps {
  leftLabel?: string;
  rightLabel?: string;
  centerLabel?: string;
  className?: string;
}

/**
 * Visual "Partner 1 -> Partner 2" bridge: gold on the left, violet on the right,
 * merging colors in the middle.
 */
export default function PartnerBridgeBar({
  leftLabel = "Partner 1",
  rightLabel = "Partner 2",
  centerLabel,
  className = "",
}: PartnerBridgeBarProps) {
  return (
    <div
      className={`flex items-center gap-2.5 text-xs font-semibold ${className}`}
      aria-label={`${leftLabel} to ${rightLabel}`}
    >
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/45 bg-gold/12 px-2.5 py-1 text-brown dark:text-gold">
        <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_8px_rgba(250,204,21,0.8)]" aria-hidden="true" />
        <span className="max-w-28 truncate">{leftLabel}</span>
      </span>

      <div className="relative flex min-w-12 flex-1 items-center" aria-hidden="true">
        <div className="h-1 w-full rounded-full bg-linear-to-r from-gold via-amber-500 to-brown" />
        <span className="absolute left-1/2 -translate-x-1/2 rounded-full border border-(--tone-border) bg-(--tone-card) px-2 py-0.5 text-[10px] font-bold tracking-wide text-(--tone-body)">
          {centerLabel ?? "→"}
        </span>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brown/35 bg-brown/12 px-2.5 py-1 text-brown dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-300">
        <span className="max-w-28 truncate">{rightLabel}</span>
        <span className="h-2 w-2 rounded-full bg-brown dark:bg-amber-500 shadow-[0_0_8px_rgba(124,77,43,0.7)]" aria-hidden="true" />
      </span>
    </div>
  );
}
