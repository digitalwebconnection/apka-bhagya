import {
  ChevronDown,
  Flame,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import BorderBeam from "../../../../components/ui/BorderBeam";
import LightRays from "../../../../components/ui/LightRays";
import OrbitingCircles from "../../../../components/ui/OrbitingCircles";
import Ripple from "../../../../components/ui/Ripple";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import ManglikChartCard from "../components/ManglikChartCard";
import type { PartnerSummaryInfo } from "../types/matchResult";

interface ManglikDoshaSectionProps {
  boy: PartnerSummaryInfo;
  girl: PartnerSummaryInfo;
  verdict: string;
  compatible: boolean;
}

export default function ManglikDoshaSection({
  boy,
  girl,
  verdict,
  compatible,
}: ManglikDoshaSectionProps) {
  const { isNight } = useTheme();

  const bothManglik = boy.isManglik && girl.isManglik;
  const bothClear = !boy.isManglik && !girl.isManglik;

  const headerBadgeLabel = bothClear
    ? "Both Charts Clear"
    : bothManglik
      ? "Mutually Neutralized"
      : "Review Advised";

  const centerPillLabel = bothClear
    ? "Aligned"
    : bothManglik
      ? "Neutralized"
      : "Review";

  const verdictHeadline = bothClear
    ? "Harmonious Mars Alignment"
    : bothManglik
      ? "Mutual Manglik Neutralization"
      : "Manglik Balance Review Recommended";

  const cancellationLabel = bothClear
    ? "Not Needed"
    : bothManglik
      ? "Mutual Cancel"
      : "Check Navamsa";

  const statusPillClass = compatible
    ? isNight
      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
      : "border-emerald-300 bg-emerald-50 text-emerald-800"
    : isNight
      ? "border-amber-500/45 bg-amber-500/15 text-amber-200"
      : "border-amber-300 bg-amber-50 text-amber-900";

  return (
    <Section
      surface="alt"
      id="manglik-analysis"
      className="relative overflow-hidden border-y border-(--tone-border)/70 py-12 sm:py-16"
    >
      {/* Ambient MCP LightRays Backdrop */}
      <LightRays
        count={5}
        color={
          compatible
            ? isNight
              ? "rgba(16, 185, 129, 0.16)"
              : "rgba(16, 185, 129, 0.12)"
            : isNight
              ? "rgba(245, 158, 11, 0.18)"
              : "rgba(245, 158, 11, 0.13)"
        }
        blur={44}
        speed={16}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase ${
                isNight ? "text-gold" : "text-brown"
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kuja / Mars Dosha Check</span>
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Manglik Dosha Analysis
            </h2>
            <p className="mt-1.5 text-sm text-(--tone-body)">
              Evaluates Mars (Mangal) placement across houses 1, 4, 7, 8, and 12
              in both natal charts.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${statusPillClass}`}
          >
            {compatible ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{headerBadgeLabel}</span>
          </span>
        </div>

        {/* 3-Column Comparison Stage */}
        <div className="mt-7 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_136px_minmax(0,1fr)]">
          <BlurFade delay={0} offset={10} className="h-full">
            <ManglikChartCard
              partner={boy}
              roleLabel="Boy's Natal Chart"
              isBoy
              isNight={isNight}
            />
          </BlurFade>

          {/* Center Mars Resonance Core */}
          <div className="relative flex min-h-28 flex-col items-center justify-center overflow-hidden rounded-2xl py-4 lg:min-h-0 lg:py-0">
            <div className="relative flex size-28 items-center justify-center">
              <Ripple
                mainCircleSize={58}
                numCircles={3}
                mainCircleOpacity={0.28}
                ringColor={compatible ? "#10B981" : "#F59E0B"}
                fillTint={
                  compatible
                    ? "rgba(16, 185, 129, 0.04)"
                    : "rgba(245, 158, 11, 0.05)"
                }
                className="opacity-85"
              />

              <OrbitingCircles
                radius={44}
                duration={18}
                iconSize={10}
                pathColor={
                  compatible
                    ? "rgba(16, 185, 129, 0.28)"
                    : "rgba(245, 158, 11, 0.32)"
                }
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    compatible ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    compatible ? "bg-gold" : "bg-rose-400"
                  }`}
                />
              </OrbitingCircles>

              <div
                aria-hidden="true"
                className={`relative z-10 flex size-14 items-center justify-center rounded-full border shadow-md ${
                  compatible
                    ? isNight
                      ? "border-emerald-500/50 bg-[#141A16] text-emerald-300"
                      : "border-emerald-300 bg-white text-emerald-700"
                    : isNight
                      ? "border-amber-500/50 bg-[#1B150E] text-amber-300"
                      : "border-amber-300 bg-white text-amber-800"
                }`}
              >
                {compatible ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : (
                  <ShieldAlert className="h-6 w-6" />
                )}
              </div>
            </div>

            <span
              className={`relative z-10 mt-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${statusPillClass}`}
            >
              {centerPillLabel}
            </span>
          </div>

          <BlurFade delay={0.08} offset={10} className="h-full">
            <ManglikChartCard
              partner={girl}
              roleLabel="Girl's Natal Chart"
              isBoy={false}
              isNight={isNight}
            />
          </BlurFade>
        </div>

        {/* Elevated Verdict Card */}
        <div
          className={`relative mt-6 overflow-hidden rounded-2xl border p-5 sm:p-6 ${
            compatible
              ? isNight
                ? "border-emerald-500/35 bg-card-dark/92"
                : "border-emerald-300/90 bg-white/95 shadow-xs"
              : isNight
                ? "border-amber-500/35 bg-card-dark/92"
                : "border-amber-300/90 bg-white/95 shadow-xs"
          }`}
        >
          <BorderBeam
            colorFrom={compatible ? "#10B981" : "#F59E0B"}
            colorTo={compatible ? "#34D399" : "#F43F5E"}
            size={120}
            duration={9}
            borderWidth={1.5}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${statusPillClass}`}
              >
                {compatible ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
              </span>
              <div>
                <span className="block text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                  Final Kuja Verdict
                </span>
                <h3 className="font-heading text-base font-bold text-(--tone-text) sm:text-lg">
                  {verdictHeadline}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span
                className={`rounded-full border px-2.5 py-1 ${
                  isNight
                    ? "border-white/12 bg-white/3 text-(--tone-text)"
                    : "border-border-light bg-[#FAF7F2] text-(--tone-text)"
                }`}
              >
                Boy: {boy.manglikLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 ${
                  isNight
                    ? "border-white/12 bg-white/3 text-(--tone-text)"
                    : "border-border-light bg-[#FAF7F2] text-(--tone-text)"
                }`}
              >
                Girl: {girl.manglikLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 font-semibold ${statusPillClass}`}
              >
                Cancellation: {cancellationLabel}
              </span>
            </div>
          </div>

          <p className="relative z-10 mt-3.5 text-sm leading-relaxed text-(--tone-body)">
            {verdict}
          </p>
        </div>

        {/* Accessible Native Details Disclosure (Modern Web Guidance) */}
        <details
          className={`group mt-4 rounded-2xl border transition-colors ${
            isNight
              ? "border-white/12 bg-card-dark/80 text-(--tone-text)"
              : "border-border-light bg-white/90 text-(--tone-text)"
          }`}
        >
          <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-3.5 text-xs font-semibold tracking-wide text-(--tone-text) sm:text-sm [&::-webkit-details-marker]:hidden">
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 -rotate-90 text-gold transition-transform duration-200 group-open:rotate-0 motion-reduce:transition-none"
            />
            <span>How Vedic Manglik Dosha &amp; Cancellation Rules Work</span>
          </summary>

          <div className="border-t border-(--tone-border)/70 px-5 py-4">
            <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-(--tone-body) md:grid-cols-3">
              <div>
                <p className="font-semibold text-(--tone-text)">
                  1. Trigger Houses (1, 4, 7, 8, 12)
                </p>
                <p className="mt-1">
                  Kuja Dosha arises when Mars (Mangal) occupies the 1st, 4th,
                  7th, 8th, or 12th house from the Ascendant (Lagna) or Moon
                  chart.
                </p>
              </div>
              <div>
                <p className="font-semibold text-(--tone-text)">
                  2. Dual-Chart Neutralization
                </p>
                <p className="mt-1">
                  When both partners have Manglik placement, the fiery Mars
                  energy balances across both charts and classical texts treat
                  the Dosha as neutralized.
                </p>
              </div>
              <div>
                <p className="font-semibold text-(--tone-text)">
                  3. Navamsa (D-9) &amp; Benefic Aspects
                </p>
                <p className="mt-1">
                  Even a one-sided Manglik chart can be cancelled by benefic
                  Jupiter/Venus aspects, Mars in own/exalted sign, or strong D-9
                  harmony.
                </p>
              </div>
            </div>
          </div>
        </details>
      </div>
    </Section>
  );
}
