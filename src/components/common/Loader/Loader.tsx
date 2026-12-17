import { useEffect, useId, useState } from "react";
import logo from "../../../assets/logo.png";
import "./Loader.css";

export type LoaderVariant = "page" | "section" | "button";
export type LoaderSize = "sm" | "md" | "lg";

export interface LoaderProps {
  variant: LoaderVariant;
  size?: LoaderSize;
  label?: string;
  className?: string;
}

const PAGE_PHRASES = [
  "Reading the stars…",
  "Aligning the planets…",
  "Preparing your chart…",
] as const;

const WHEEL_PX: Record<LoaderSize, number> = {
  sm: 72,
  md: 104,
  lg: 136,
};

const BUTTON_SIZE_CLASSES: Record<LoaderSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const TWELVE_TICKS = Array.from({ length: 12 }, (_, idx) => idx * 30);
const MINOR_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15).filter(
  (deg) => deg % 30 !== 0,
);

function CelestialAstrolabe({ size }: { size: LoaderSize }) {
  const px = WHEEL_PX[size];
  const gradId = useId();

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className="astro-loader-wheel"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--astro-wheel-primary)" stopOpacity="1" />
          <stop offset="65%" stopColor="var(--astro-wheel-primary)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--astro-wheel-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ambient subtle track */}
      <circle
        cx="100"
        cy="100"
        r="86"
        stroke="var(--astro-wheel-track)"
        strokeWidth="1.25"
      />
      <circle
        cx="100"
        cy="100"
        r="62"
        stroke="var(--astro-wheel-track)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />

      {/* Slowly rotating 12-house zodiac ring */}
      <g className="astro-wheel-outer">
        <circle
          cx="100"
          cy="100"
          r="86"
          stroke="var(--astro-wheel-secondary)"
          strokeWidth="1.25"
        />
        {TWELVE_TICKS.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1="10"
            x2="100"
            y2="20"
            stroke="var(--astro-wheel-primary)"
            strokeWidth="1.75"
            strokeLinecap="round"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
        {MINOR_TICKS.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1="13"
            x2="100"
            y2="17"
            stroke="var(--astro-wheel-secondary)"
            strokeWidth="1.1"
            strokeLinecap="round"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </g>

      {/* Sweeping planetary orbital arc + planet */}
      <g className="astro-wheel-orbit">
        <circle
          cx="100"
          cy="100"
          r="62"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="125 265"
        />
        <circle
          cx="100"
          cy="38"
          r="4.5"
          fill="var(--astro-wheel-primary)"
          style={{ filter: "drop-shadow(0 0 6px var(--astro-wheel-glow))" }}
        />
      </g>

      {/* Counter-rotating 8-point Vedic star */}
      <g className="astro-wheel-inner-star" opacity="0.8">
        <rect
          x="74"
          y="74"
          width="52"
          height="52"
          rx="2"
          stroke="var(--astro-wheel-secondary)"
          strokeWidth="1.25"
        />
        <rect
          x="74"
          y="74"
          width="52"
          height="52"
          rx="2"
          stroke="var(--astro-wheel-secondary)"
          strokeWidth="1.25"
          transform="rotate(45 100 100)"
        />
      </g>

      {/* Breathing golden Sun / Bindu core */}
      <g className="astro-wheel-core">
        <circle
          cx="100"
          cy="100"
          r="14"
          fill="var(--astro-wheel-track)"
          stroke="var(--astro-wheel-primary)"
          strokeWidth="1.25"
        />
        <circle
          cx="100"
          cy="100"
          r="5.5"
          fill="var(--astro-wheel-primary)"
          style={{ filter: "drop-shadow(0 0 8px var(--astro-wheel-glow))" }}
        />
      </g>
    </svg>
  );
}

export default function Loader({
  variant,
  size,
  label,
  className = "",
}: LoaderProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (variant !== "page" || label) return undefined;
    const id = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PAGE_PHRASES.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [variant, label]);

  if (variant === "button") {
    const resolvedSize = size ?? "md";
    const srLabel = label ?? "Loading…";
    return (
      <span
        role="status"
        aria-live="polite"
        className={`inline-flex shrink-0 items-center justify-center ${className}`.trim()}
      >
        <span
          aria-hidden="true"
          className={`astro-btn-spinner ${BUTTON_SIZE_CLASSES[resolvedSize]}`}
        />
        <span className="sr-only">{srLabel}</span>
      </span>
    );
  }

  if (variant === "section") {
    const resolvedSize = size ?? "md";
    const srLabel = label ?? "Loading section…";
    return (
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-col items-center justify-center gap-3 px-4 py-10 text-center ${className}`.trim()}
      >
        <CelestialAstrolabe size={resolvedSize} />
        {label ? (
          <p className="font-body text-sm font-medium text-(--tone-body)">
            {label}
          </p>
        ) : (
          <span className="sr-only">{srLabel}</span>
        )}
      </div>
    );
  }

  const resolvedSize = size ?? "lg";
  const displayLine = label ?? PAGE_PHRASES[phraseIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-[75vh] w-full flex-col items-center justify-center gap-5 bg-(--tone-bg) px-6 py-12 text-center ${className}`.trim()}
    >
      <CelestialAstrolabe size={resolvedSize} />
      <p className="font-heading text-base font-medium tracking-wide text-(--tone-text) transition-opacity duration-300 sm:text-lg">
        {displayLine}
      </p>
      <img
        src={logo}
        alt="Apka Bhagya"
        width={470}
        height={210}
        decoding="async"
        className="mt-1 h-11 w-auto object-contain opacity-95 sm:h-12"
      />
      <span className="sr-only">{displayLine}</span>
    </div>
  );
}
