import { useRef, type CSSProperties, type HTMLAttributes } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useInViewport } from "../../lib/devicePerf";

export interface LightRaysProps extends HTMLAttributes<HTMLDivElement> {
  count?: number;
  color?: string;
  blur?: number;
  speed?: number;
  length?: string;
}

interface LightRayConfig {
  id: string;
  left: number;
  rotate: number;
  width: number;
  swing: number;
  delay: number;
  duration: number;
  intensity: number;
}

const DETERMINISTIC_RAYS: Omit<LightRayConfig, "id" | "delay" | "duration">[] = [
  { left: 14, rotate: -20, width: 210, swing: 1.4, intensity: 0.72 },
  { left: 32, rotate: -8, width: 260, swing: 1.8, intensity: 0.85 },
  { left: 50, rotate: 2, width: 290, swing: 1.2, intensity: 0.92 },
  { left: 68, rotate: 11, width: 240, swing: 1.6, intensity: 0.8 },
  { left: 86, rotate: 22, width: 200, swing: 1.3, intensity: 0.7 },
  { left: 24, rotate: -14, width: 185, swing: 1.5, intensity: 0.68 },
  { left: 76, rotate: 16, width: 195, swing: 1.5, intensity: 0.74 },
];

function buildDeterministicRays(count: number, cycle: number): LightRayConfig[] {
  if (count <= 0) return [];
  const total = Math.min(count, DETERMINISTIC_RAYS.length);
  return Array.from({ length: total }, (_, idx) => {
    const preset = DETERMINISTIC_RAYS[idx];
    return {
      ...preset,
      id: `ray-${idx}`,
      delay: (idx / total) * (cycle * 0.45),
      duration: cycle * (0.82 + (idx % 3) * 0.14),
    };
  });
}

/**
 * Ambient animated light rays adapted from Magic UI's LightRays,
 * with deterministic ray geometry and reduced-motion static fallback.
 */
export default function LightRays({
  className = "",
  style,
  count = 5,
  color = "rgba(250, 204, 21, 0.18)",
  blur = 36,
  speed = 14,
  length = "100%",
  ...props
}: LightRaysProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const hostRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(hostRef, "100px");
  const cycleDuration = Math.max(speed, 0.5);
  const rays =
    prefersReducedMotion || !inView
      ? []
      : buildDeterministicRays(count, cycleDuration);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit] ${className}`.trim()}
      style={
        {
          "--light-rays-color": color,
          "--light-rays-blur": `${blur}px`,
          "--light-rays-length": length,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-65"
          style={{
            background:
              "radial-gradient(circle at 22% 12%, color-mix(in srgb, var(--light-rays-color) 48%, transparent), transparent 68%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 78% 10%, color-mix(in srgb, var(--light-rays-color) 40%, transparent), transparent 72%)",
          }}
        />
        {rays.map((ray) => (
          <motion.div
            key={ray.id}
            className="pointer-events-none absolute -top-[14%] origin-top -translate-x-1/2 rounded-full opacity-0"
            style={{
              left: `${ray.left}%`,
              width: `${ray.width}px`,
              height: "var(--light-rays-length)",
              filter: "blur(var(--light-rays-blur))",
              background:
                "linear-gradient(to bottom, color-mix(in srgb, var(--light-rays-color) 72%, transparent), transparent)",
            }}
            initial={{ rotate: ray.rotate }}
            animate={{
              opacity: [0, ray.intensity, 0],
              rotate: [
                ray.rotate - ray.swing,
                ray.rotate + ray.swing,
                ray.rotate - ray.swing,
              ],
            }}
            transition={{
              duration: ray.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: ray.delay,
              repeatDelay: ray.duration * 0.08,
            }}
          />
        ))}
      </div>
    </div>
  );
}
