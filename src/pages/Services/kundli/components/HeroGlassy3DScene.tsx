import { type PointerEvent as ReactPointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";

interface HeroGlassy3DSceneProps {
  isNight: boolean;
}

const ZODIAC_TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

export default function HeroGlassy3DScene({ isNight }: HeroGlassy3DSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const rotateX = useSpring(0, { stiffness: 200, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 200, damping: 22 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(nx * 14);
    rotateX.set(-ny * 14);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[420px] items-center justify-center py-2"
      style={{ perspective: 1000 }}
    >
      {/* Rotating Zodiac Halo Behind the Pandit */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="orbit-ring-spin pointer-events-none absolute top-1/2 left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 sm:h-[420px] sm:w-[420px]"
        fill="none"
      >
        <circle
          cx="210"
          cy="210"
          r="198"
          className={isNight ? "stroke-gold/60" : "stroke-brown/45"}
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
        <circle
          cx="210"
          cy="210"
          r="174"
          className={isNight ? "stroke-gold/35" : "stroke-brown/25"}
          strokeWidth="1.25"
        />
        {ZODIAC_TICKS.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={210 + Math.cos(rad) * 174}
              y1={210 + Math.sin(rad) * 174}
              x2={210 + Math.cos(rad) * 198}
              y2={210 + Math.sin(rad) * 198}
              className={isNight ? "stroke-gold/75" : "stroke-brown/60"}
              strokeWidth="1.6"
            />
          );
        })}
        <circle
          cx="210"
          cy="12"
          r="4.5"
          className={isNight ? "fill-gold" : "fill-brown"}
        />
        <circle
          cx="408"
          cy="210"
          r="3.5"
          className={isNight ? "fill-gold/80" : "fill-brown/75"}
        />
      </svg>

      {/* Subtle Counter-Rotating Inner Ring */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 360"
        className="orbit-ring-spin-reverse pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 sm:h-[340px] sm:w-[340px]"
        fill="none"
      >
        <circle
          cx="180"
          cy="180"
          r="150"
          className={isNight ? "stroke-gold/25" : "stroke-brown/20"}
          strokeWidth="1"
          strokeDasharray="2 6"
        />
      </svg>

      {/* 3D Tilting & Floating Pandit Checking Kundli */}
      <motion.div
        style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative z-10 w-full max-w-[360px] select-none"
      >
        <img
          src="/images/pandit-kundli.png"
          alt="Vedic Pandit inspecting an open Janma Kundli chart beside a glowing diya"
          width={1024}
          height={1024}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={`pointer-events-none h-auto w-full select-none transition-all ${
            isNight
              ? "drop-shadow-[0_20px_36px_rgba(250,204,21,0.18)]"
              : "drop-shadow-[0_16px_28px_rgba(15,23,42,0.12)]"
          }`}
        />
      </motion.div>
    </div>
  );
}
