import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const SPRING = { damping: 34, mass: 0.5, stiffness: 250 } as const;

const ringMask = (width: number): CSSProperties => ({
  boxSizing: "border-box",
  maskClip: "content-box, border-box",
  maskComposite: "exclude",
  maskImage:
    "linear-gradient(#000, #000), linear-gradient(#000, #000)",
  padding: width,
  WebkitMaskClip: "content-box, border-box",
  WebkitMaskComposite: "xor",
  WebkitMaskImage:
    "linear-gradient(#000, #000), linear-gradient(#000, #000)",
});

interface RefractiveGlassCardProps {
  children: ReactNode;
  className?: string;
  isNight?: boolean;
  refraction?: number;
  rimWidth?: number;
}

/**
 * Adapted from 21st.dev Glass Card (id: 28259) + Magic UI ShineBorder.
 * Features a refractive rim, pointer-tracked specular highlight, and theme-aware tint.
 */
export default function RefractiveGlassCard({
  children,
  className = "",
  isNight = true,
  refraction = 18,
  rimWidth = 10,
}: RefractiveGlassCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const rawId = useId();
  const filterId = `kundli-glass-refraction-${rawId.replace(/:/g, "")}`;
  const [isHoverDevice, setIsHoverDevice] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.(HOVER_QUERY).matches),
  );
  const canDisplace = useMemo(() => {
    if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
      return false;
    }
    const probe = `url(#${filterId}) blur(2px)`;
    return (
      CSS.supports("backdrop-filter", probe) ||
      CSS.supports("-webkit-backdrop-filter", probe)
    );
  }, [filterId]);

  const specularX = useSpring(0, SPRING);
  const specularY = useSpring(0, SPRING);
  const tracksPointer = isHoverDevice && !shouldReduceMotion;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia(HOVER_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsHoverDevice(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      specularX.set(e.clientX - rect.left - rect.width * 0.3);
      specularY.set(e.clientY - rect.top - rect.height * 0.28);
    },
    [specularX, specularY]
  );

  const handlePointerLeave = useCallback(() => {
    specularX.set(0);
    specularY.set(0);
  }, [specularX, specularY]);

  const displaces = refraction > 0 && canDisplace;
  const rimBackdrop = displaces
    ? `url(#${filterId}) blur(2px) saturate(165%)`
    : "blur(2px) saturate(165%)";

  return (
    <motion.div
      onPointerMove={tracksPointer ? handlePointerMove : undefined}
      onPointerLeave={tracksPointer ? handlePointerLeave : undefined}
      className={`relative overflow-hidden rounded-xl border border-(--tone-border) shadow-2xl ${className}`.trim()}
    >
      {displaces && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0"
          focusable="false"
        >
          <defs>
            <filter id={filterId}>
              <feTurbulence
                baseFrequency="0.015 0.022"
                numOctaves={2}
                result="noise"
                seed={7}
                type="fractalNoise"
              />
              <feGaussianBlur in="noise" result="soft" stdDeviation={1.4} />
              <feDisplacementMap
                in="SourceGraphic"
                in2="soft"
                scale={refraction}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Frosted glass body */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backdropFilter: "blur(16px) saturate(150%)",
          WebkitBackdropFilter: "blur(16px) saturate(150%)",
          backgroundColor: isNight
            ? "rgba(20, 16, 12, 0.82)"
            : "rgba(255, 255, 255, 0.86)",
        }}
      />

      {/* Refractive rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          ...ringMask(rimWidth),
          backdropFilter: rimBackdrop,
          WebkitBackdropFilter: rimBackdrop,
          background: isNight
            ? "linear-gradient(125deg, rgba(250,204,21,0.18) 0%, transparent 40%, transparent 65%, rgba(124,77,43,0.18) 100%)"
            : "linear-gradient(125deg, rgba(250,204,21,0.28) 0%, transparent 40%, transparent 65%, rgba(124,77,43,0.12) 100%)",
        }}
      />

      {/* Magic UI ShineBorder top-edge gold highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          boxShadow: isNight
            ? "inset 0 1px 0 rgba(250, 204, 21, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.06)"
            : "inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(124, 77, 43, 0.12)",
        }}
      />

      {/* Pointer-tracked specular glow */}
      {tracksPointer && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full opacity-55"
          style={{
            x: specularX,
            y: specularY,
            background: isNight
              ? "radial-gradient(closest-side, rgba(250,204,21,0.16), rgba(250,204,21,0.04) 55%, transparent 78%)"
              : "radial-gradient(closest-side, rgba(250,204,21,0.22), rgba(250,204,21,0.05) 55%, transparent 78%)",
          }}
        />
      )}

      {/* Foreground content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
