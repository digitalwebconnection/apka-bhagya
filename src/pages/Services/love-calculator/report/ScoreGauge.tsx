import { useEffect, useId, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import type { LoveGender } from "../utils/loveScore";

interface ScoreGaugeProps {
  score: number;
  yourName: string;
  yourGender: LoveGender;
  partnerName: string;
  partnerGender: LoveGender;
}

function AvatarPortrait({ gender }: { gender: LoveGender }) {
  const src =
    gender === "male"
      ? "/images/love-calculator/boy-love.jpg"
      : "/images/love-calculator/girl-love.jpg";

  return (
    <img
      src={src}
      alt={gender === "male" ? "Male avatar" : "Female avatar"}
      className="h-full w-full rounded-full bg-white object-cover object-top"
    />
  );
}

export default function ScoreGauge({
  score,
  yourName,
  yourGender,
  partnerName,
  partnerGender,
}: ScoreGaugeProps) {
  const gradId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  // Semi-circle arc radius = 90, center = (120, 115)
  const radius = 90;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  const needleAngle = -90 + (clamped / 100) * 180;
  const needleRef = useRef<SVGPolygonElement | null>(null);
  const [displayScore, setDisplayScore] = useState(0);
  const shownScore = prefersReducedMotion ? clamped : displayScore;

  useEffect(() => {
    const el = needleRef.current;
    if (!el) return;
    if (prefersReducedMotion) {
      el.setAttribute("transform", `rotate(${needleAngle} 120 115)`);
      return;
    }
    const controls = animate(0, 1, {
      duration: 1.15,
      ease: "easeOut",
      onUpdate: (progress) => {
        const currentAngle = -90 + (needleAngle - -90) * progress;
        el.setAttribute("transform", `rotate(${currentAngle} 120 115)`);
        setDisplayScore(Math.round(clamped * progress));
      },
    });
    return () => controls.stop();
  }, [clamped, needleAngle, prefersReducedMotion]);

  return (
    <div className="flex flex-col items-center">
      {/* Gauge + Flanking Avatars */}
      <div className="flex w-full items-center justify-between gap-2 sm:gap-4">
        {/* Left Avatar */}
        <div className="flex flex-col items-center gap-2.5 text-center">
          <div className="h-18 w-18 overflow-hidden rounded-full border-2 border-rose-400 bg-(--tone-surface) p-0.5 shadow-md shadow-rose-500/25 ring-4 ring-rose-500/10 sm:h-21 sm:w-21">
            <AvatarPortrait gender={yourGender} />
          </div>
          <span className="max-w-24 truncate rounded-full border border-rose-300/60 bg-rose-500/10 px-2.5 py-0.5 text-center text-xs font-semibold text-(--tone-text)">
            {yourName}
          </span>
        </div>

        {/* Center Half-Circle SVG Gauge */}
        <div className="relative flex-1 max-w-62.5">
          <svg
            viewBox="0 0 240 135"
            className="w-full overflow-visible"
            role="img"
            aria-label={`Love compatibility score ${clamped}%`}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="55%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#FACC15" />
              </linearGradient>
            </defs>

            {/* Background Track Arc */}
            <path
              d="M 30 115 A 90 90 0 0 1 210 115"
              fill="none"
              stroke="currentColor"
              strokeWidth="16"
              strokeLinecap="round"
              className="text-(--tone-border)"
            />

            {/* Animated Gold Gradient Arc */}
            <motion.path
              d="M 30 115 A 90 90 0 0 1 210 115"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{
                strokeDashoffset: prefersReducedMotion
                  ? dashOffset
                  : circumference,
              }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 1.15, ease: "easeOut" }
              }
            />

            {/* Animated Sweeping Needle (sets native SVG transform attribute directly) */}
            <polygon
              ref={needleRef}
              points="116.5,115 123.5,115 120,39"
              transform={
                prefersReducedMotion
                  ? `rotate(${needleAngle} 120 115)`
                  : "rotate(-90 120 115)"
              }
              className="fill-rose-600 dark:fill-rose-400"
            />

            {/* Needle Pivot */}
            <circle
              cx="120"
              cy="115"
              r="7.5"
              className="fill-rose-500 stroke-(--tone-card)"
              strokeWidth="2.5"
            />
          </svg>

          {/* 0% and 100% Markers */}
          <div className="mt-0.5 flex items-center justify-between px-3 text-[11px] font-semibold text-(--tone-body) tabular-nums">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Right Avatar */}
        <div className="flex flex-col items-center gap-2.5 text-center">
          <div className="h-18 w-18 overflow-hidden rounded-full border-2 border-rose-400 bg-(--tone-surface) p-0.5 shadow-md shadow-rose-500/25 ring-4 ring-rose-500/10 sm:h-21 sm:w-21">
            <AvatarPortrait gender={partnerGender} />
          </div>
          <span className="max-w-24 truncate rounded-full border border-rose-300/60 bg-rose-500/10 px-2.5 py-0.5 text-center text-xs font-semibold text-(--tone-text)">
            {partnerName}
          </span>
        </div>
      </div>

      {/* Big Percentage + LOVE SCORE Label */}
      <div className="mt-3 text-center">
        <p className="font-heading text-5xl font-bold tracking-tight text-(--tone-text) tabular-nums sm:text-6xl">
          {shownScore}%
        </p>
        <p className="mt-1 text-xs font-bold tracking-[0.22em] text-rose-500 uppercase">
          LOVE SCORE
        </p>
      </div>
    </div>
  );
}
