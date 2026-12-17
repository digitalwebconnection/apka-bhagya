import { useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import MagicCard from "../../../../components/ui/MagicCard";
import StripedPattern from "../../../../components/ui/StripedPattern";
import type { PartnerSummaryInfo } from "../types/matchResult";

interface ManglikChartCardProps {
  partner: PartnerSummaryInfo;
  roleLabel: string;
  isBoy: boolean;
  isNight: boolean;
}

const MANGLIK_HOUSES = new Set([1, 4, 7, 8, 12]);
const TWELVE_HOUSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function ManglikChartCard({
  partner,
  roleLabel,
  isBoy,
  isNight,
}: ManglikChartCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const houseMatch = partner.manglikHouseNote.match(/House\s+(\d+)/i);
  const activeMarsHouse =
    partner.isManglik && houseMatch ? Number(houseMatch[1]) : null;

  const tileSurfaceClass = isNight
    ? "border-white/10 bg-white/[0.03]"
    : "border-[#E5DDD0]/80 bg-[#FAF7F2]/85";

  return (
    <MagicCard
      className="h-full rounded-2xl"
      surfaceClassName={isNight ? "bg-card-dark/94" : "bg-white/96"}
      gradientSize={260}
      gradientFrom={partner.isManglik ? "#F59E0B" : "#10B981"}
      gradientTo={partner.isManglik ? "#F43F5E" : "#FACC15"}
      gradientColor={
        partner.isManglik
          ? isNight
            ? "rgba(245, 158, 11, 0.12)"
            : "rgba(245, 158, 11, 0.08)"
          : isNight
            ? "rgba(16, 185, 129, 0.1)"
            : "rgba(16, 185, 129, 0.07)"
      }
      borderColor={
        partner.isManglik
          ? isNight
            ? "rgba(245, 158, 11, 0.35)"
            : "rgba(245, 158, 11, 0.45)"
          : isNight
            ? "rgba(16, 185, 129, 0.3)"
            : "rgba(16, 185, 129, 0.35)"
      }
    >
      <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
        {/* Top-right diagonal architectural accent */}
        <StripedPattern
          width={12}
          height={12}
          className={`opacity-[0.06] mask-[radial-gradient(circle_at_top_right,white,transparent_70%)] ${
            partner.isManglik
              ? "text-amber-500"
              : isNight
                ? "text-emerald-400"
                : "text-emerald-600"
          }`}
        />

        {/* Top: Partner Identity & Manglik Badge */}
        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className={`flex size-10 shrink-0 items-center justify-center rounded-full border font-heading text-xs font-bold ${
                  isBoy
                    ? isNight
                      ? "border-gold/50 bg-gold/15 text-gold"
                      : "border-brown/30 bg-[#FEF3C7] text-brown"
                    : isNight
                      ? "border-rose-400/50 bg-rose-500/15 text-rose-200"
                      : "border-rose-300 bg-rose-50 text-rose-800"
                }`}
              >
                {partner.initials}
              </div>

              <div className="min-w-0">
                <span className="block text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                  {roleLabel}
                </span>
                <h3 className="truncate font-heading text-lg font-bold text-(--tone-text)">
                  {partner.name}
                </h3>
                <p className="truncate text-xs text-(--tone-body)">
                  {partner.vedicRashi} · {partner.zodiacSign}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                partner.isManglik
                  ? isNight
                    ? "border-amber-500/45 bg-amber-500/15 text-amber-200"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                  : isNight
                    ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                    : "border-emerald-300 bg-emerald-50 text-emerald-800"
              }`}
            >
              {partner.isManglik ? (
                <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{partner.manglikLabel}</span>
            </span>
          </div>

          {/* 12-House Vedic Mars Placement Matrix */}
          <div className={`mt-4 rounded-xl border p-3 ${tileSurfaceClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold tracking-wider text-(--tone-body) uppercase">
                Kuja House Scan (1 · 4 · 7 · 8 · 12)
              </span>
              <span
                className={`font-semibold ${
                  activeMarsHouse
                    ? isNight
                      ? "text-amber-300"
                      : "text-amber-800"
                    : isNight
                      ? "text-emerald-300"
                      : "text-emerald-700"
                }`}
              >
                {activeMarsHouse
                  ? `Mars in House ${activeMarsHouse}`
                  : "All 5 Houses Clear"}
              </span>
            </div>

            <div
              className="mt-2.5 grid grid-cols-6 gap-1.5"
              role="img"
              aria-label={
                activeMarsHouse
                  ? `12-house Mars scan showing Mars posited in House ${activeMarsHouse}`
                  : "12-house Mars scan showing all Manglik trigger houses 1, 4, 7, 8, and 12 clear"
              }
            >
              {TWELVE_HOUSES.map((house) => {
                const isActive = activeMarsHouse === house;
                const isTriggerHouse = MANGLIK_HOUSES.has(house);

                let houseTileClass = isNight
                  ? "border-white/8 bg-white/[0.02] text-(--tone-body)/75"
                  : "border-black/5 bg-white/70 text-(--tone-body)/75";

                if (isActive) {
                  houseTileClass = isNight
                    ? "border-amber-400/75 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/35"
                    : "border-amber-400 bg-amber-100/90 text-amber-950 ring-1 ring-amber-300";
                } else if (isTriggerHouse && !partner.isManglik) {
                  houseTileClass = isNight
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                    : "border-emerald-300/80 bg-emerald-50/90 text-emerald-800";
                } else if (isTriggerHouse && partner.isManglik) {
                  houseTileClass = isNight
                    ? "border-amber-500/30 bg-amber-500/[0.06] text-amber-200/80"
                    : "border-amber-200 bg-amber-50/60 text-amber-900/80";
                }

                return (
                  <div
                    key={house}
                    className={`relative flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-semibold tabular-nums ${houseTileClass}`}
                  >
                    <span>H{house}</span>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full bg-amber-500 ${
                          prefersReducedMotion ? "" : "animate-pulse"
                        }`}
                      />
                    ) : isTriggerHouse && !partner.isManglik ? (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-emerald-500"
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom: 2x2 Birth Telemetry Grid + House Finding */}
        <div className="relative z-10 mt-4 space-y-3">
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className={`rounded-xl border px-3 py-2 ${tileSurfaceClass}`}>
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                <Calendar className="h-3 w-3 text-gold" aria-hidden="true" />
                <span>Date of Birth</span>
              </dt>
              <dd className="mt-1 truncate font-semibold text-(--tone-text)">
                {partner.dobFormatted}
              </dd>
            </div>

            <div className={`rounded-xl border px-3 py-2 ${tileSurfaceClass}`}>
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                <Clock className="h-3 w-3 text-gold" aria-hidden="true" />
                <span>Time of Birth</span>
              </dt>
              <dd className="mt-1 truncate font-semibold text-(--tone-text)">
                {partner.timeFormatted}
              </dd>
            </div>

            <div className={`rounded-xl border px-3 py-2 ${tileSurfaceClass}`}>
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                <Sparkles className="h-3 w-3 text-gold" aria-hidden="true" />
                <span>Vedic Rashi</span>
              </dt>
              <dd className="mt-1 truncate font-semibold text-(--tone-text)">
                {partner.vedicRashi} ({partner.zodiacSign})
              </dd>
            </div>

            <div className={`rounded-xl border px-3 py-2 ${tileSurfaceClass}`}>
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                <MapPin className="h-3 w-3 text-gold" aria-hidden="true" />
                <span>Birth Place</span>
              </dt>
              <dd
                title={partner.placeName}
                className="mt-1 truncate font-semibold text-(--tone-text)"
              >
                {partner.placeName}
              </dd>
            </div>
          </dl>

          {/* Footer House Finding Strip */}
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
              partner.isManglik
                ? isNight
                  ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
                  : "border-amber-300/80 bg-amber-50/90 text-amber-950"
                : isNight
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                  : "border-emerald-200 bg-emerald-50/85 text-emerald-950"
            }`}
          >
            {partner.isManglik ? (
              <AlertTriangle
                className="h-3.5 w-3.5 shrink-0 text-amber-500"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
            )}
            <span className="leading-snug">{partner.manglikHouseNote}</span>
          </div>
        </div>
      </div>
    </MagicCard>
  );
}
