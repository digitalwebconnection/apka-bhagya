import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useInViewport } from "../../lib/devicePerf";

interface SparkleItem {
  id: string;
  x: string;
  y: string;
  color: string;
  delay: number;
  scale: number;
  lifespan: number;
}

function SparkleStar({
  x,
  y,
  color,
  delay,
  scale,
}: Omit<SparkleItem, "id" | "lifespan">) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.svg
      aria-hidden="true"
      className="pointer-events-none absolute z-20"
      initial={{ opacity: 0, left: x, top: y }}
      animate={
        prefersReducedMotion
          ? { opacity: 0.9, scale, rotate: 120 }
          : {
              opacity: [0, 1, 0],
              scale: [0, scale, 0],
              rotate: [75, 120, 150],
            }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.9, repeat: Infinity, delay }
      }
      width="18"
      height="18"
      viewBox="0 0 21 21"
    >
      <path
        d="M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z"
        fill={color}
      />
    </motion.svg>
  );
}

interface SparklesTextProps {
  children: ReactNode;
  className?: string;
  sparklesCount?: number;
  colors?: {
    first: string;
    second: string;
  };
}

function createSparkle(
  idx: number,
  colors: { first: string; second: string },
): SparkleItem {
  return {
    id: `${idx}-${Math.random().toString(36).slice(2, 7)}`,
    x: `${Math.random() * 100}%`,
    y: `${Math.random() * 100}%`,
    color: Math.random() > 0.5 ? colors.first : colors.second,
    delay: Math.random() * 1.8,
    scale: Math.random() * 0.8 + 0.35,
    lifespan: Math.random() * 10 + 5,
  };
}

export default function SparklesText({
  children,
  colors = { first: "#FACC15", second: "#F59E0B" },
  className = "",
  sparklesCount = 8,
}: SparklesTextProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const inView = useInViewport(hostRef, "80px");
  const [sparkles, setSparkles] = useState<SparkleItem[]>(() =>
    Array.from({ length: sparklesCount }, (_, i) => createSparkle(i, colors)),
  );
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !inView) return;

    const interval = window.setInterval(() => {
      setSparkles((current) =>
        current.map((star, i) =>
          star.lifespan <= 0
            ? createSparkle(i, colors)
            : { ...star, lifespan: star.lifespan - 0.15 },
        ),
      );
    }, 150);

    return () => window.clearInterval(interval);
  }, [colors, sparklesCount, prefersReducedMotion, inView]);

  return (
    <span
      ref={hostRef}
      className={`relative inline-block ${className}`}
      style={
        {
          "--sparkles-first-color": colors.first,
          "--sparkles-second-color": colors.second,
        } as CSSProperties
      }
    >
      {inView &&
        sparkles.map((sparkle) => (
          <SparkleStar
            key={sparkle.id}
            x={sparkle.x}
            y={sparkle.y}
            color={sparkle.color}
            delay={sparkle.delay}
            scale={sparkle.scale}
          />
        ))}
      <span className="relative z-10">{children}</span>
    </span>
  );
}
