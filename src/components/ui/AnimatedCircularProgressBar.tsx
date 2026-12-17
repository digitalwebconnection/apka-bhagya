import type { CSSProperties, ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

export interface AnimatedCircularProgressBarProps {
  max?: number;
  min?: number;
  value?: number;
  gaugePrimaryColor: string;
  gaugeSecondaryColor: string;
  className?: string;
  displayValue?: ReactNode;
  subLabel?: string;
}

/**
 * Circular gauge adapted from Magic UI's AnimatedCircularProgressBar,
 * with clamped progress, custom center readout, and reduced-motion support.
 */
export default function AnimatedCircularProgressBar({
  max = 100,
  min = 0,
  value = 0,
  gaugePrimaryColor,
  gaugeSecondaryColor,
  className = "",
  displayValue,
  subLabel,
}: AnimatedCircularProgressBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const circumference = 2 * Math.PI * 45;
  const percentPx = circumference / 100;
  const span = max - min;
  const rawPercent = span > 0 ? ((value - min) / span) * 100 : 0;
  const currentPercent = Math.max(0, Math.min(100, Math.round(rawPercent)));

  return (
    <div
      className={`relative size-32 text-2xl font-semibold ${className}`.trim()}
      style={
        {
          "--circle-size": "100px",
          "--circumference": circumference,
          "--percent-to-px": `${percentPx}px`,
          "--gap-percent": "5",
          "--offset-factor": "0",
          "--transition-length": prefersReducedMotion ? "0s" : "0.85s",
          "--transition-step": "200ms",
          "--delay": "0s",
          "--percent-to-deg": "3.6deg",
          transform: "translateZ(0)",
        } as CSSProperties
      }
    >
      <svg
        fill="none"
        className="size-full"
        strokeWidth="2"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        {currentPercent <= 90 && currentPercent >= 0 && (
          <circle
            cx="50"
            cy="50"
            r="45"
            strokeWidth="10"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-100"
            style={
              {
                stroke: gaugeSecondaryColor,
                "--stroke-percent": 90 - currentPercent,
                "--offset-factor-secondary": "calc(1 - var(--offset-factor))",
                strokeDasharray:
                  "calc(var(--stroke-percent) * var(--percent-to-px)) var(--circumference)",
                transform:
                  "rotate(calc(1turn - 90deg - (var(--gap-percent) * var(--percent-to-deg) * var(--offset-factor-secondary)))) scaleY(-1)",
                transition: "all var(--transition-length) ease var(--delay)",
                transformOrigin:
                  "calc(var(--circle-size) / 2) calc(var(--circle-size) / 2)",
              } as CSSProperties
            }
          />
        )}
        <circle
          cx="50"
          cy="50"
          r="45"
          strokeWidth="10"
          strokeDashoffset="0"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-100"
          style={
            {
              stroke: gaugePrimaryColor,
              "--stroke-percent": currentPercent,
              strokeDasharray:
                "calc(var(--stroke-percent) * var(--percent-to-px)) var(--circumference)",
              transition:
                "var(--transition-length) ease var(--delay), stroke var(--transition-length) ease var(--delay)",
              transitionProperty: "stroke-dasharray, transform",
              transform:
                "rotate(calc(-90deg + var(--gap-percent) * var(--offset-factor) * var(--percent-to-deg)))",
              transformOrigin:
                "calc(var(--circle-size) / 2) calc(var(--circle-size) / 2)",
            } as CSSProperties
          }
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          data-current-value={currentPercent}
          className="tabular-nums text-(--tone-text)"
        >
          {displayValue ?? `${currentPercent}%`}
        </span>
        {subLabel && (
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-(--tone-body) tabular-nums">
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}
