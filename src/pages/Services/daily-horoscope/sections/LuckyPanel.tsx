import { useMemo, useState } from "react";
import {
  Clock,
  Hash,
  HeartHandshake,
  Navigation,
  Palette,
  Smile,
} from "lucide-react";
import type { LuckyFacts } from "../../../../data/horoscope/mockReadings";
import type { ZodiacSignInfo } from "../../../../data/horoscope/signs";
import { useTheme } from "../../../../hooks/useTheme";
import BorderBeam from "../../../../components/ui/BorderBeam";
import {
  computePanchang,
  PRESET_CITIES,
} from "../../../Home/sections/panchang/panchangUtils";

interface LuckyPanelProps {
  sign: ZodiacSignInfo;
  lucky: LuckyFacts;
  periodLabel: string;
}

export default function LuckyPanel({
  sign,
  lucky,
  periodLabel,
}: LuckyPanelProps) {
  const { isNight } = useTheme();
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  const [now] = useState(() => new Date());

  const auspiciousTimeIst = useMemo(() => {
    const panchang = computePanchang(now, PRESET_CITIES[0]);
    return `${panchang.abhijit} (IST)`;
  }, [now]);

  const primaryColour = lucky.colourHex;
  const secondaryColour = `color-mix(in srgb, ${lucky.colourHex} 45%, #FFFFFF)`;

  return (
    <aside aria-labelledby="lucky-panel-heading" className="flex h-full flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-baseline justify-between gap-3 border-b border-[var(--tone-border)] pb-4">
          <div>
            <span
              className={`text-[10px] font-bold tracking-[0.18em] uppercase ${goldText}`}
            >
              Panchang Almanac · {periodLabel}
            </span>
            <h2
              id="lucky-panel-heading"
              className="mt-1 font-heading text-2xl font-bold tracking-tight text-[var(--tone-text)] sm:text-3xl"
            >
              Lucky Cues for {sign.name}
            </h2>
          </div>
        </div>

        {/* Top Visual Duo: Dual-Colour Eclipse + Oversized Lucky Number */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-12">
          {/* Dual-Colour Eclipse Spotlight */}
          <div
            className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-md sm:col-span-7 ${
              isNight
                ? "border-white/12 bg-white/[0.03]"
                : "border-[var(--tone-border)] bg-white/70 shadow-xs"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -bottom-8 h-28 w-28 rounded-full opacity-25 blur-2xl"
              style={{ backgroundColor: primaryColour }}
            />
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div>
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--tone-body)]">
                  <Palette className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
                  Lucky Colours
                </span>
                <p className="mt-1.5 font-heading text-xl font-bold text-[var(--tone-text)]">
                  {lucky.colour}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--tone-body)]">
                  Primary &amp; Soft Accent
                </p>
              </div>

              {/* Overlapping Dual Colour Orbs */}
              <div className="relative flex h-12 w-20 shrink-0 items-center justify-end" aria-hidden="true">
                <span
                  className="h-11 w-11 rounded-full border-2 border-white/80 shadow-md"
                  style={{ backgroundColor: primaryColour }}
                />
                <span
                  className="-ml-4 h-11 w-11 rounded-full border-2 border-white/80 shadow-md"
                  style={{ backgroundColor: secondaryColour }}
                />
              </div>
            </div>
          </div>

          {/* Oversized Lucky Number Glass Card */}
          <div
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-md sm:col-span-5 ${
              isNight
                ? "border-white/12 bg-white/[0.03]"
                : "border-[var(--tone-border)] bg-white/70 shadow-xs"
            }`}
          >
            <BorderBeam size={80} duration={7} borderWidth={1} />
            <span className="relative z-10 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--tone-body)]">
              <Hash className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
              Lucky Number
            </span>
            <div className="relative z-10 mt-2 flex items-baseline justify-between">
              <span className={`font-heading text-4xl font-bold leading-none ${goldText}`}>
                {lucky.number}
              </span>
              <span className="text-[11px] font-medium text-[var(--tone-body)]">
                Root digit
              </span>
            </div>
          </div>
        </div>

        {/* Abhijit Muhurat Glassy Window Bar */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 backdrop-blur-md ${
            isNight
              ? "border-[#FACC15]/25 bg-[#FACC15]/[0.06]"
              : "border-[#CA8A04]/25 bg-[#FEF9C3]/55"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isNight ? "bg-[#FACC15]/15" : "bg-[#FACC15]/30"
              }`}
            >
              <Clock className={`h-4 w-4 ${goldText}`} aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--tone-body)]">
                Abhijit Muhurat
              </span>
              <p className="font-heading text-base font-bold text-[var(--tone-text)]">
                {auspiciousTimeIst}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Auspicious
          </span>
        </div>

        {/* Bottom 3-Column Visual Trait Strip */}
        <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-[var(--tone-border)] pt-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--tone-border)]">
          <div className="sm:pr-4">
            <dt className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--tone-body)]">
              <Smile className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
              Mood
            </dt>
            <dd className="mt-1.5 font-heading text-sm font-bold text-[var(--tone-text)]">
              {lucky.mood}
            </dd>
          </div>

          <div className="sm:px-4">
            <dt className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--tone-body)]">
              <Navigation className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
              Direction
            </dt>
            <dd className="mt-1.5 font-heading text-sm font-bold text-[var(--tone-text)]">
              {lucky.direction}
            </dd>
          </div>

          <div className="sm:pl-4">
            <dt className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--tone-body)]">
              <HeartHandshake className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
              Harmony
            </dt>
            <dd className="mt-1.5 font-heading text-sm font-bold text-[var(--tone-text)]">
              {lucky.compatibleSign}
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
