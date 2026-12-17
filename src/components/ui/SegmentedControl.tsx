import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
  ariaLabel: string;
  isNight: boolean;
  size?: "sm" | "md";
  iconOnly?: boolean;
  idPrefix?: string;
  className?: string;
}

/**
 * Accessible segmented tab control adapted from 21st.dev Segmented Tabs
 * with Framer Motion spring thumb and Day/Night token styling.
 */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  isNight,
  size = "md",
  iconOnly = false,
  idPrefix,
  className = "",
}: SegmentedControlProps<T>) {
  const layoutId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (options.length === 0) return;
    const currentIndex = options.findIndex((opt) => opt.value === value);
    let nextIndex = -1;

    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = options.length - 1;
    }

    if (nextIndex < 0) return;
    e.preventDefault();
    const target = options[nextIndex];
    onChange(target.value);
    buttonRefs.current[nextIndex]?.focus();
  };

  const trackClass = isNight
    ? "border-white/12 bg-white/[0.03]"
    : "border-[#DDD3C3] bg-[#FAF7F2]/90";

  const thumbClass = isNight
    ? "bg-gold shadow-[0_1px_2px_rgba(0,0,0,0.45)] ring-1 ring-gold/60"
    : "bg-brown shadow-[0_1px_2px_rgba(59,38,22,0.22)] ring-1 ring-brown/60";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`inline-flex flex-nowrap items-center rounded-xl border p-1 ${trackClass} ${className}`.trim()}
    >
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        const sizeClass =
          size === "sm"
            ? iconOnly
              ? "h-8 w-8"
              : "h-8 px-2.5 text-xs"
            : iconOnly
              ? "h-9 w-9"
              : "h-9 px-3.5 text-xs sm:text-[13px]";

        const textClass = selected
          ? isNight
            ? "text-black"
            : "text-white"
          : "text-(--tone-body) hover:text-(--tone-text)";

        const badgeClass = selected
          ? isNight
            ? "bg-black/15 text-black"
            : "bg-white/20 text-white"
          : isNight
            ? "bg-white/10 text-(--tone-body)"
            : "bg-black/6 text-(--tone-body)";

        return (
          <button
            key={opt.value}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            id={idPrefix ? `${idPrefix}-tab-${opt.value}` : undefined}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={idPrefix ? `${idPrefix}-panel` : undefined}
            aria-label={iconOnly ? opt.label : undefined}
            title={iconOnly ? opt.label : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={`relative flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors focus-visible:outline-none ${sizeClass} ${textClass}`}
          >
            {selected && (
              <motion.span
                layoutId={`${layoutId}-thumb`}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 460, damping: 36 }
                }
                className={`absolute inset-0 rounded-lg ${thumbClass}`}
              />
            )}
            {opt.icon && (
              <span
                aria-hidden="true"
                className="relative z-10 inline-flex items-center [&>svg]:h-3.5 [&>svg]:w-3.5"
              >
                {opt.icon}
              </span>
            )}
            {!iconOnly && <span className="relative z-10">{opt.label}</span>}
            {!iconOnly && opt.badge !== undefined && (
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${badgeClass}`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
