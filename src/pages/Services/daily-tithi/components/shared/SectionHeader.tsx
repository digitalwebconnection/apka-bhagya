import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type SectionTone = "saffron" | "emerald" | "rose";

interface SectionHeaderProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: SectionTone;
  isNight?: boolean;
  rightSlot?: ReactNode;
}

const TONE_BADGE_CLASSES: Record<SectionTone, string> = {
  saffron: "border-amber-200 bg-amber-50 text-amber-700",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rose: "border-rose-200 bg-rose-50 text-rose-700",
};

const TONE_NIGHT_BADGE_CLASSES: Record<SectionTone, string> = {
  saffron: "border-[#FACC15]/30 bg-[#FACC15]/10 text-[#FACC15]",
  emerald: "border-emerald-500/35 bg-emerald-950/60 text-emerald-400",
  rose: "border-rose-500/35 bg-rose-950/60 text-rose-400",
};

const EYEBROW_CLASSES: Record<SectionTone, string> = {
  saffron: "text-amber-700",
  emerald: "text-emerald-700",
  rose: "text-rose-700",
};

const EYEBROW_NIGHT_CLASSES: Record<SectionTone, string> = {
  saffron: "text-[#FACC15]",
  emerald: "text-emerald-400",
  rose: "text-rose-400",
};

export default function SectionHeader({
  id,
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  tone = "saffron",
  isNight = false,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-2xs ${
          isNight ? TONE_NIGHT_BADGE_CLASSES[tone] : TONE_BADGE_CLASSES[tone]
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>

      <div className="mx-auto max-w-2xl">
        {eyebrow && (
          <p
            className={`text-xs font-semibold tracking-[0.14em] uppercase ${
              isNight ? EYEBROW_NIGHT_CLASSES[tone] : EYEBROW_CLASSES[tone]
            }`}
          >
            {eyebrow}
          </p>
        )}
        <h2
          id={id}
          className={`mt-1 font-heading text-2xl font-bold tracking-tight sm:text-[1.75rem] ${
            isNight ? "text-[#FAF7F2]" : "text-[#1E1510]"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-1.5 text-sm leading-relaxed sm:text-[15px] ${
              isNight ? "text-muted-dark" : "text-[#4A3B31]"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot && <div className="mt-1 shrink-0">{rightSlot}</div>}
    </div>
  );
}
