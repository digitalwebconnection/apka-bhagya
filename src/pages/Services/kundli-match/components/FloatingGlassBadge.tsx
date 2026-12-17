import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface FloatingGlassBadgeProps {
  icon: LucideIcon;
  label: string;
  value: string;
  accentTone?: "gold" | "emerald" | "amber";
  isNight: boolean;
  delay?: number;
  floatDuration?: number;
  floatDistance?: number;
  className?: string;
}

export default function FloatingGlassBadge({
  icon: Icon,
  label,
  value,
  accentTone = "gold",
  isNight,
  delay = 0.3,
  floatDuration = 4.6,
  floatDistance = 6,
  className = "",
}: FloatingGlassBadgeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const iconToneClass =
    accentTone === "emerald"
      ? isNight
        ? "border border-emerald-400/50 bg-emerald-500/10 text-emerald-300"
        : "bg-emerald-50 text-emerald-700"
      : accentTone === "amber"
        ? isNight
          ? "border border-amber-400/50 bg-amber-500/10 text-amber-300"
          : "bg-[#FEF3C7] text-[#B45309]"
        : isNight
          ? "border border-[#FACC15]/50 bg-[#FACC15]/10 text-[#FACC15]"
          : "bg-[#FEF3C7] text-[#B45309]";

  return (
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 12 }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              scale: 1,
              y: [0, -floatDistance, 0],
            }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              opacity: { duration: 0.4, delay },
              scale: { duration: 0.4, delay, ease: "easeOut" },
              y: {
                duration: floatDuration,
                delay: delay + 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
      }
      className={`items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 backdrop-blur-md ${
        isNight
          ? "border-brown/55 bg-(--tone-card)/90 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)]"
          : "border-[#F5E9B8]/95 bg-white/85 shadow-[0_12px_32px_-10px_rgba(180,130,20,0.24)]"
      } ${className}`.trim()}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconToneClass}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block text-[11px] font-medium text-(--tone-body)">
          {label}
        </span>
        <span className="block text-xs font-semibold text-(--tone-text)">
          {value}
        </span>
      </span>
    </motion.div>
  );
}
