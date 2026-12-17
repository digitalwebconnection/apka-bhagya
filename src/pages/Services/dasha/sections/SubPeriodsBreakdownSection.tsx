import { useState } from "react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import type { MahadashaPeriod } from "../types/dasha.types";

interface SubPeriodsBreakdownSectionProps {
  currentMahadasha: MahadashaPeriod;
}

export default function SubPeriodsBreakdownSection({
  currentMahadasha,
}: SubPeriodsBreakdownSectionProps) {
  const defaultAntarId =
    currentMahadasha.antardashas.find((a) => a.isCurrent)?.id ??
    currentMahadasha.antardashas[0]?.id;
  const [selectedAntarId, setSelectedAntarId] = useState<string>(
    defaultAntarId,
  );

  const selectedAntar =
    currentMahadasha.antardashas.find((a) => a.id === selectedAntarId) ??
    currentMahadasha.antardashas[0];

  return (
    <Section surface="base" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              Detailed Windows
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Sub-Periods Breakdown
            </h2>
            <p className="mt-2 text-sm text-(--tone-body)">
              Antardasha and Pratyantardasha tables for your running{" "}
              <strong className="text-(--tone-text)">
                {currentMahadasha.planet} Mahadasha
              </strong>
              . Click any Antardasha row to inspect its Pratyantar sub-periods.
            </p>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Antardasha Table */}
          <BlurFade delay={0.06}>
            <div className="overflow-hidden rounded-2xl border border-(--tone-border) bg-(--tone-surface)">
              <div className="border-b border-(--tone-border) px-5 py-4">
                <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                  Antardasha (Bhukti) Periods
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-(--tone-border) text-xs font-semibold tracking-wider text-(--tone-body) uppercase">
                    <tr>
                      <th className="px-4 py-3">Planet</th>
                      <th className="px-4 py-3">Start</th>
                      <th className="px-4 py-3">End</th>
                      <th className="px-4 py-3 text-right">Span</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--tone-border)">
                    {currentMahadasha.antardashas.map((antar) => {
                      const isSelected = selectedAntar?.id === antar.id;
                      return (
                        <tr
                          key={antar.id}
                          onClick={() => setSelectedAntarId(antar.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-gold/15"
                              : "hover:bg-(--tone-card)/60"
                          }`}
                        >
                          <td className="px-4 py-3 font-semibold text-(--tone-text)">
                            <span className="inline-flex items-center gap-2">
                              <span>
                                {currentMahadasha.planet} / {antar.planet}
                              </span>
                              {antar.isCurrent && (
                                <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-black uppercase">
                                  Now
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-(--tone-body) tabular-nums">
                            {antar.startDate}
                          </td>
                          <td className="px-4 py-3 text-xs text-(--tone-body) tabular-nums">
                            {antar.endDate}
                          </td>
                          <td className="px-4 py-3 text-right text-xs font-medium text-(--tone-text) tabular-nums">
                            {antar.durationMonths}m
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </BlurFade>

          {/* Pratyantar Table */}
          {selectedAntar && (
            <BlurFade delay={0.1}>
              <div className="overflow-hidden rounded-2xl border border-(--tone-border) bg-(--tone-surface)">
                <div className="border-b border-(--tone-border) px-5 py-4">
                  <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                    Pratyantardasha ({currentMahadasha.planet} /{" "}
                    {selectedAntar.planet})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-(--tone-border) text-xs font-semibold tracking-wider text-(--tone-body) uppercase">
                      <tr>
                        <th className="px-4 py-3">Pratyantar</th>
                        <th className="px-4 py-3">Start</th>
                        <th className="px-4 py-3">End</th>
                        <th className="px-4 py-3 text-right">Days</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-(--tone-border)">
                      {selectedAntar.pratyantars.map((prat) => (
                        <tr
                          key={prat.id}
                          className={prat.isCurrent ? "bg-gold/15" : ""}
                        >
                          <td className="px-4 py-3 font-semibold text-(--tone-text)">
                            <span className="inline-flex items-center gap-2">
                              <span>{prat.planet}</span>
                              {prat.isCurrent && (
                                <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-black uppercase">
                                  Now
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-(--tone-body) tabular-nums">
                            {prat.startDate}
                          </td>
                          <td className="px-4 py-3 text-xs text-(--tone-body) tabular-nums">
                            {prat.endDate}
                          </td>
                          <td className="px-4 py-3 text-right text-xs font-medium text-(--tone-text) tabular-nums">
                            {prat.durationDays}d
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </BlurFade>
          )}
        </div>
      </div>
    </Section>
  );
}
