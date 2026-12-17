import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Sparkles } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import MagicCard from "../../../../components/ui/MagicCard";
import Section from "../../../../components/ui/Section";
import ShineBorder from "../../../../components/ui/ShineBorder";
import { useTheme } from "../../../../hooks/useTheme";
import KootaSpotlightStage from "../components/KootaSpotlightStage";
import type { KootaKey, KootaResult } from "../types/matchResult";
import {
  formatKootaScore,
  getKootaStatus,
  getKootaStatusMeta,
  KOOTA_VISUAL_META,
  type KootaFilter,
} from "../utils/kootaMeta";

interface AshtakootaDetailsSectionProps {
  kootas: KootaResult[];
  totalScore: number;
  boyName: string;
  girlName: string;
}

export default function AshtakootaDetailsSection({
  kootas,
  boyName,
  girlName,
}: AshtakootaDetailsSectionProps) {
  const { isNight } = useTheme();

  const defaultSelectedKey = useMemo<KootaKey>(() => {
    const nadi = kootas.find((k) => k.key === "nadi");
    return nadi?.key ?? kootas[0]?.key ?? "nadi";
  }, [kootas]);

  const [selectedKey, setSelectedKey] = useState<KootaKey>(defaultSelectedKey);
  const [filter, setFilter] = useState<KootaFilter>("all");

  useMemo(() => {
    let full = 0;
    let partial = 0;
    let low = 0;
    for (const k of kootas) {
      const s = getKootaStatus(k.score, k.maxScore);
      if (s === "full") full += 1;
      else if (s === "partial") partial += 1;
      else low += 1;
    }
    return { fullCount: full, partialCount: partial, lowCount: low };
  }, [kootas]);


  const filteredKootas = useMemo(() => {
    if (filter === "all") return kootas;
    return kootas.filter((k) => getKootaStatus(k.score, k.maxScore) === filter);
  }, [kootas, filter]);

  if (kootas.length === 0) return null;

  const activeIndexRaw = kootas.findIndex((k) => k.key === selectedKey);
  const activeIndex = activeIndexRaw >= 0 ? activeIndexRaw : 0;

  const handleSelectIndex = (index: number) => {
    const target = kootas[index];
    if (target) setSelectedKey(target.key);
  };

  return (
    <Section
      surface="base"
      id="koota-breakdown"
      className="scroll-mt-24 py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Layer 1: Header & Summary Metrics */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase ${isNight ? "text-gold" : "text-brown"
                }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ashtakoota Guna Milan</span>
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              8 Vedic Koota Compatibility Details
            </h2>

          </div>
        </div>

        {/* Layer 3: Featured Synastry Spotlight Stage */}
        <div className="mt-5">
          <KootaSpotlightStage
            kootas={kootas}
            activeIndex={activeIndex}
            onSelectIndex={handleSelectIndex}
            boyName={boyName}
            girlName={girlName}
            isNight={isNight}
          />
        </div>

        {/* Layer 4: Filterable 8-Koota Interactive MagicCard Bento Grid */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
                All 8 Koota Cards
              </h3>

            </div>

          </div>

          <div
            id="koota-filter-panel"
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {filteredKootas.length === 0 ? (
              <div
                className={`col-span-full flex flex-col items-center justify-center rounded-xl border px-6 py-10 text-center ${isNight
                  ? "border-white/10 bg-card-dark/70"
                  : "border-border-light bg-[#FAF7F2]/70"
                  }`}
              >
                <p className="text-sm font-medium text-(--tone-text)">
                  No Kootas match this compatibility filter.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`mt-3 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${isNight
                    ? "border-gold/50 bg-gold/15 text-gold hover:bg-gold/25"
                    : "border-brown/35 bg-white text-brown hover:bg-[#FAF7F2]"
                    }`}
                >
                  Show all 8 Kootas
                </button>
              </div>
            ) : (
              filteredKootas.map((koota, idx) => {
                const isSelected = kootas[activeIndex]?.key === koota.key;
                const visual = KOOTA_VISUAL_META[koota.key];
                const Icon = visual.Icon;
                const status = getKootaStatus(koota.score, koota.maxScore);
                const statusMeta = getKootaStatusMeta(status, isNight);
                const scoreLabel = formatKootaScore(koota.score);
                const fullTicks = Math.floor(koota.score);
                const hasHalfTick = koota.score % 1 >= 0.25;

                return (
                  <BlurFade
                    key={koota.key}
                    delay={idx * 0.035}
                    offset={8}
                    className="h-full"
                  >
                    <div className="relative h-full rounded-2xl">
                      {isSelected && (
                        <ShineBorder
                          borderWidth={1.5}
                          duration={8}
                          shineColor={[koota.accentHex, "#FACC15"]}
                          className="z-30"
                        />
                      )}

                      <MagicCard
                        className="h-full rounded-2xl"
                        surfaceClassName={
                          isNight ? "bg-card-dark/92" : "bg-white/95"
                        }
                        gradientFrom={koota.accentHex}
                        gradientTo="#FACC15"
                        gradientColor={
                          isNight
                            ? "rgba(250, 204, 21, 0.09)"
                            : "rgba(124, 77, 43, 0.06)"
                        }
                        borderColor={
                          isSelected
                            ? koota.accentHex
                            : isNight
                              ? "rgba(255, 255, 255, 0.1)"
                              : "rgba(229, 221, 208, 0.95)"
                        }
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedKey(koota.key)}
                          aria-pressed={isSelected}
                          className="flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl p-4 text-left focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset focus-visible:outline-none sm:p-5"
                        >
                          {/* Card Header */}
                          <div>
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="flex size-9 shrink-0 items-center justify-center rounded-xl border"
                                  style={{
                                    borderColor: `${koota.accentHex}45`,
                                    backgroundColor: `${koota.accentHex}18`,
                                    color: koota.accentHex,
                                  }}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <h4 className="truncate font-heading text-base font-bold text-(--tone-text)">
                                      {koota.title}
                                    </h4>
                                  </div>
                                  <span className="block text-[11px] font-medium text-(--tone-body) tabular-nums">
                                    Max {koota.maxScore}{" "}
                                    {koota.maxScore === 1 ? "Guna" : "Gunas"}
                                  </span>
                                </div>
                              </div>

                              <span
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${statusMeta.badgeClass}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                                />
                                {scoreLabel}/{koota.maxScore}
                              </span>
                            </div>

                            {isSelected && (
                              <div className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-(--tone-border) px-2 py-0.5 text-[10px] font-semibold tracking-wider text-(--tone-text) uppercase">
                                <Check
                                  className="h-2.5 w-2.5"
                                  style={{ color: koota.accentHex }}
                                  aria-hidden="true"
                                />
                                <span>Inspecting</span>
                              </div>
                            )}

                            <p className="mt-2.5 text-xs leading-relaxed text-(--tone-body)">
                              {koota.description}
                            </p>
                          </div>

                          {/* Middle: Discrete Guna Weight Tick Bar + Boy vs Girl Strip */}
                          <div className="mt-4 space-y-3">
                            <div>
                              <div
                                className="flex items-center gap-1"
                                aria-hidden="true"
                              >
                                {Array.from(
                                  { length: koota.maxScore },
                                  (_, tickIdx) => {
                                    const isFull = tickIdx < fullTicks;
                                    const isHalf =
                                      !isFull &&
                                      tickIdx === fullTicks &&
                                      hasHalfTick;

                                    return (
                                      <span
                                        key={tickIdx}
                                        className={`relative h-1.5 flex-1 overflow-hidden rounded-full ${isNight
                                          ? "bg-white/10"
                                          : "bg-black/8"
                                          }`}
                                      >
                                        {(isFull || isHalf) && (
                                          <span
                                            className="absolute inset-y-0 left-0 rounded-full"
                                            style={{
                                              width: isFull ? "100%" : "50%",
                                              backgroundColor: koota.accentHex,
                                            }}
                                          />
                                        )}
                                      </span>
                                    );
                                  },
                                )}
                              </div>
                            </div>

                            <div
                              className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl border px-2.5 py-2 text-xs ${isNight
                                ? "border-white/10 bg-white/3"
                                : "border-black/5 bg-[#FAF7F2]/90"
                                }`}
                            >
                              <div className="min-w-0">
                                <span className="block truncate text-[10px] font-medium text-(--tone-body) uppercase">
                                  {boyName}
                                </span>
                                <span
                                  title={koota.boyValue}
                                  className="mt-0.5 block truncate font-semibold text-(--tone-text)"
                                >
                                  {koota.boyValue}
                                </span>
                              </div>

                              <ArrowLeftRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-(--tone-body)/70"
                              />

                              <div className="min-w-0 text-right">
                                <span className="block truncate text-[10px] font-medium text-(--tone-body) uppercase">
                                  {girlName}
                                </span>
                                <span
                                  title={koota.girlValue}
                                  className="mt-0.5 block truncate font-semibold text-(--tone-text)"
                                >
                                  {koota.girlValue}
                                </span>
                              </div>
                            </div>

                            <p className="line-clamp-2 text-xs leading-relaxed text-(--tone-body)">
                              {koota.resultNote}
                            </p>
                          </div>
                        </button>
                      </MagicCard>
                    </div>
                  </BlurFade>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
