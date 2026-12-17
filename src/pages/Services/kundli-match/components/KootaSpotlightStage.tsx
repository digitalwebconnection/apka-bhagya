import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import AnimatedBeam from "../../../../components/ui/AnimatedBeam";
import AnimatedCircularProgressBar from "../../../../components/ui/AnimatedCircularProgressBar";
import BorderBeam from "../../../../components/ui/BorderBeam";
import DotPattern from "../../../../components/ui/DotPattern";
import type { KootaResult } from "../types/matchResult";
import {
  formatKootaScore,
  getKootaStatus,
  getKootaStatusMeta,
  KOOTA_VISUAL_META,
} from "../utils/kootaMeta";

interface KootaSpotlightStageProps {
  kootas: KootaResult[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  boyName: string;
  girlName: string;
  isNight: boolean;
}

export default function KootaSpotlightStage({
  kootas,
  activeIndex,
  onSelectIndex,
  boyName,
  girlName,
  isNight,
}: KootaSpotlightStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const bridgeRef = useRef<HTMLDivElement>(null);
  const boyNodeRef = useRef<HTMLDivElement>(null);
  const centerNodeRef = useRef<HTMLDivElement>(null);
  const girlNodeRef = useRef<HTMLDivElement>(null);

  if (kootas.length === 0) return null;

  const safeIndex =
    ((activeIndex % kootas.length) + kootas.length) % kootas.length;
  const koota = kootas[safeIndex];
  const visual = KOOTA_VISUAL_META[koota.key];
  const KootaIcon = visual.Icon;
  const status = getKootaStatus(koota.score, koota.maxScore);
  const statusMeta = getKootaStatusMeta(status, isNight);
  const scoreFormatted = formatKootaScore(koota.score);
  const pct =
    koota.maxScore > 0
      ? Math.round((koota.score / koota.maxScore) * 100)
      : 0;
  const weightPct = Math.round((koota.maxScore / 36) * 100);

  const boyInitial = boyName.trim().charAt(0).toUpperCase() || "B";
  const girlInitial = girlName.trim().charAt(0).toUpperCase() || "G";

  const handlePrev = () => {
    onSelectIndex((safeIndex - 1 + kootas.length) % kootas.length);
  };

  const handleNext = () => {
    onSelectIndex((safeIndex + 1) % kootas.length);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border transition-colors ${isNight
        ? "border-gold/25 bg-card-dark/90 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]"
        : "border-border-light bg-white/95 shadow-[0_20px_50px_-24px_rgba(124,77,43,0.16)]"
        }`}
    >
      {/* Subtle DotPattern backdrop + Traveling BorderBeam */}
      <DotPattern
        width={20}
        height={20}
        cr={1}
        className={`opacity-30 mask-[radial-gradient(ellipse_at_center,white_25%,transparent_80%)] ${isNight ? "text-gold/25" : "text-brown/20"
          }`}
      />
      <BorderBeam
        colorFrom={koota.accentHex}
        colorTo="#FACC15"
        size={140}
        duration={9}
        borderWidth={1.5}
      />

      {/* Top Subtle Radial Tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-44 w-2/3 -translate-x-1/2 rounded-full opacity-20 blur-3xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${koota.accentHex}, transparent 70%)`,
        }}
      />

      {/* Main 12-Column Spotlight Content */}
      <div className="relative z-10 grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-7 lg:p-7">
        {/* Left: Koota Context, Weight & Interpretation */}
        <div className="min-w-0 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase tabular-nums ${isNight
                ? "border-white/15 bg-white/5 text-(--tone-text)"
                : "border-border-light bg-[#FAF7F2] text-brown"
                }`}
            >
              <span>
                Koota {visual.order} / 08
              </span>
            </span>

            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${isNight
                ? "border-white/12 bg-white/3 text-(--tone-body)"
                : "border-border-light bg-white text-(--tone-body)"
                }`}
            >
              Weight: {koota.maxScore}/36 · {weightPct}%
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
            >
              {status === "full" ? (
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : status === "partial" ? (
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMeta.label}</span>
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={koota.key}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              className="mt-3.5"
            >
              <div className="flex items-baseline gap-2.5">
                <h3 className="font-heading text-2xl font-bold text-(--tone-text) sm:text-[1.65rem]">
                  {koota.title}
                </h3>
                <span className="text-xs font-medium text-(--tone-body)">
                  {visual.domain}
                </span>
              </div>

              <p className="mt-1.5 text-sm leading-relaxed text-(--tone-body)">
                {koota.description}
              </p>

              {/* Insight Callout Box */}
              <div
                className={`relative mt-4 overflow-hidden rounded-xl border px-3.5 py-3 text-xs leading-relaxed sm:text-[13px] ${isNight
                  ? "border-white/10 bg-white/3 text-(--tone-text)"
                  : "border-border-light/90 bg-[#FAF7F2]/90 text-(--tone-text)"
                  }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: koota.accentHex }}
                />
                <p className="pl-1.5">{koota.resultNote}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center: Magic UI AnimatedBeam Synastry Bridge (kept permanently mounted) */}
        <div className="min-w-0 lg:col-span-5">
          <div
            ref={bridgeRef}
            className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 py-5 sm:gap-4 sm:py-6"
          >
            {/* AnimatedBeams connecting Boy & Girl charts to Koota Hub */}
            <AnimatedBeam
              containerRef={bridgeRef}
              fromRef={boyNodeRef}
              toRef={centerNodeRef}
              curvature={-22}
              gradientStartColor={koota.accentHex}
              gradientStopColor="#FACC15"
              duration={3.5}
              pathColor={isNight ? "#FFFFFF" : "#7C4D2B"}
              pathOpacity={0.18}
              className="z-0"
            />
            <AnimatedBeam
              containerRef={bridgeRef}
              fromRef={girlNodeRef}
              toRef={centerNodeRef}
              curvature={22}
              reverse
              gradientStartColor="#F43F5E"
              gradientStopColor={koota.accentHex}
              duration={3.5}
              delay={0.45}
              pathColor={isNight ? "#FFFFFF" : "#7C4D2B"}
              pathOpacity={0.18}
              className="z-0"
            />

            {/* Boy Chart Node */}
            <div
              ref={boyNodeRef}
              className={`relative z-10 min-w-0 rounded-2xl border p-3 backdrop-blur-md transition-colors sm:p-3.5 ${isNight
                ? "border-gold/25 bg-[#19140E]/92 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)]"
                : "border-border-light bg-white/95 shadow-[0_10px_24px_-12px_rgba(124,77,43,0.16)]"
                }`}
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${isNight
                    ? "border-gold/45 bg-gold/15 text-gold"
                    : "border-brown/30 bg-[#FEF3C7] text-brown"
                    }`}
                >
                  {boyInitial}
                </span>
                <span className="truncate text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                  {boyName}
                </span>
              </div>
              <p
                title={koota.boyValue}
                className="mt-2 truncate font-heading text-sm font-bold text-(--tone-text) sm:text-base"
              >
                {koota.boyValue}
              </p>
            </div>

            {/* Center Koota Hub */}
            <div
              ref={centerNodeRef}
              className={`relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border shadow-md transition-colors sm:size-14 ${isNight
                ? "border-white/20 bg-[#1B1510]"
                : "border-border-light bg-white"
                }`}
              style={{
                boxShadow: isNight
                  ? `0 0 26px -6px ${koota.accentHex}70`
                  : `0 8px 22px -8px ${koota.accentHex}65`,
                borderColor: `${koota.accentHex}70`,
              }}
            >
              <KootaIcon
                className="h-5 w-5 sm:h-6 sm:w-6"
                style={{ color: koota.accentHex }}
                aria-hidden="true"
              />
            </div>

            {/* Girl Chart Node */}
            <div
              ref={girlNodeRef}
              className={`relative z-10 min-w-0 rounded-2xl border p-3 text-right backdrop-blur-md transition-colors sm:p-3.5 ${isNight
                ? "border-rose-400/25 bg-[#19140E]/92 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)]"
                : "border-rose-200/80 bg-white/95 shadow-[0_10px_24px_-12px_rgba(190,18,60,0.12)]"
                }`}
            >
              <div className="flex items-center justify-end gap-2">
                <span className="truncate text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                  {girlName}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${isNight
                    ? "border-rose-400/45 bg-rose-500/15 text-rose-200"
                    : "border-rose-300 bg-rose-50 text-rose-800"
                    }`}
                >
                  {girlInitial}
                </span>
              </div>
              <p
                title={koota.girlValue}
                className="mt-2 truncate font-heading text-sm font-bold text-(--tone-text) sm:text-base"
              >
                {koota.girlValue}
              </p>
            </div>
          </div>

          <p className="text-center text-[11px] font-medium text-(--tone-body)">
            Lunar &amp; planetary alignment across{" "}
            <span className="font-semibold text-(--tone-text)">
              {koota.title}
            </span>
          </p>
        </div>

        {/* Right: Animated Circular Score Gauge */}
        <div className="flex flex-col items-center justify-center lg:col-span-2">
          <progress
            value={koota.score}
            max={koota.maxScore}
            aria-label={`${koota.title} score`}
            aria-valuetext={`${scoreFormatted} out of ${koota.maxScore}`}
            className="sr-only"
          />
          <AnimatedCircularProgressBar
            value={koota.score}
            max={koota.maxScore}
            gaugePrimaryColor={koota.accentHex}
            gaugeSecondaryColor={
              isNight
                ? "rgba(255, 255, 255, 0.12)"
                : "rgba(124, 77, 43, 0.12)"
            }
            className="mx-auto size-24 text-lg font-bold sm:size-28 sm:text-xl"
            displayValue={`${scoreFormatted}/${koota.maxScore}`}
            subLabel={`${pct}%`}
          />
          <span className="mt-2 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
            Guna Score
          </span>
        </div>
      </div>

      {/* Footer Stepper Strip: Quick-Jump Pills + Prev/Next Controls */}
      <div
        className={`relative z-10 flex items-center justify-between gap-3 border-t px-4 py-3 sm:px-6 ${isNight
          ? "border-white/10 bg-white/2"
          : "border-border-light/80 bg-[#FAF7F2]/65"
          }`}
      >
        <div
          className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Quick switch between 8 Kootas"
        >
          {kootas.map((item, idx) => {
            const isActive = idx === safeIndex;
            const itemMeta = KOOTA_VISUAL_META[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectIndex(idx)}
                className={`relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${isActive
                  ? isNight
                    ? "border-gold/60 bg-gold/15 font-bold text-gold"
                    : "border-brown/50 bg-brown text-white font-bold shadow-xs"
                  : isNight
                    ? "border-white/10 bg-white/3 font-medium text-(--tone-body) hover:border-white/25 hover:text-(--tone-text)"
                    : "border-border-light bg-white font-medium text-(--tone-body) hover:border-brown/35 hover:text-(--tone-text)"
                  }`}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: isActive && !isNight ? "#FACC15" : item.accentHex,
                  }}
                />
                <span>{itemMeta.shortLabel}</span>
                <span className="text-[10px] opacity-80 tabular-nums">
                  {formatKootaScore(item.score)}/{item.maxScore}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Koota"
            className={`inline-flex size-8 items-center justify-center rounded-full border transition-colors ${isNight
              ? "border-white/12 bg-white/4 text-(--tone-text) hover:border-gold/50 hover:text-gold"
              : "border-border-light bg-white text-(--tone-text) hover:border-brown/45 hover:text-brown"
              }`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Koota"
            className={`inline-flex size-8 items-center justify-center rounded-full border transition-colors ${isNight
              ? "border-white/12 bg-white/4 text-(--tone-text) hover:border-gold/50 hover:text-gold"
              : "border-border-light bg-white text-(--tone-text) hover:border-brown/45 hover:text-brown"
              }`}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
