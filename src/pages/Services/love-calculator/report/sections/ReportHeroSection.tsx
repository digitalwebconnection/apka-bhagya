import { lazy, Suspense } from "react";
import { Heart } from "lucide-react";
import BlurFade from "../../../../../components/ui/BlurFade";
import type { computeLoveScore } from "../../utils/loveScore";

const LoveReportOrb3D = lazy(() => import("../LoveReportOrb3D"));

type LoveReportData = ReturnType<typeof computeLoveScore>;

interface ReportHeroSectionProps {
  report: LoveReportData;
  show3DOrb: boolean;
  isNight: boolean;
}

export default function ReportHeroSection({
  report,
  show3DOrb,
  isNight,
}: ReportHeroSectionProps) {
  return (
    <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
      <div className="space-y-7 lg:col-span-6">
        <BlurFade delay={0.05}>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${report.tier.pillClass}`}
          >
            <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{report.tier.label}</span>
          </span>

          <h1 className="mt-5 font-heading text-4xl leading-[1.08] font-bold tracking-tight text-(--tone-text) sm:text-5xl">
            {report.input.yourName}{" "}
            <span className="bg-linear-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
              &amp;
            </span>{" "}
            {report.input.partnerName}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-(--tone-body)">
            {report.tier.message}
          </p>
        </BlurFade>

        {/* Side-by-Side Partner Planetary & Birth Snapshot */}
        <BlurFade delay={0.09}>
          <div className="grid gap-5 border-t border-(--tone-border) pt-6 sm:grid-cols-2 sm:gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-bold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                {report.input.yourName}
              </p>
              <p className="text-[13px] leading-relaxed font-medium text-(--tone-text) sm:text-sm">
                Lagna {report.yourProfile.lagna} · Moon{" "}
                {report.yourProfile.moonSign} ({report.yourProfile.nakshatra}) ·
                Venus {report.yourProfile.venusSign}
              </p>
              {(report.input.yourDob ||
                report.input.yourBirthTime ||
                report.input.yourLocation) && (
                <p className="text-xs leading-relaxed text-(--tone-body) tabular-nums">
                  {[
                    report.input.yourDob,
                    report.input.yourBirthTime,
                    report.input.yourLocation,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="space-y-1.5 border-t border-(--tone-border)/60 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
              <p className="text-xs font-bold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                {report.input.partnerName}
              </p>
              <p className="text-[13px] leading-relaxed font-medium text-(--tone-text) sm:text-sm">
                Lagna {report.partnerProfile.lagna} · Moon{" "}
                {report.partnerProfile.moonSign} (
                {report.partnerProfile.nakshatra}) · Venus{" "}
                {report.partnerProfile.venusSign}
              </p>
              {(report.input.partnerDob ||
                report.input.partnerBirthTime ||
                report.input.partnerLocation) && (
                <p className="text-xs leading-relaxed text-(--tone-body) tabular-nums">
                  {[
                    report.input.partnerDob,
                    report.input.partnerBirthTime,
                    report.input.partnerLocation,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </div>
        </BlurFade>
      </div>

      {/* Large Open 3D Celestial Heart Astrolabe */}
      <div className="relative h-76 w-full sm:h-92 lg:col-span-6">
        {show3DOrb ? (
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <div className="h-44 w-44 animate-pulse rounded-full bg-rose-500/15" />
              </div>
            }
          >
            <LoveReportOrb3D
              score={report.score}
              isNight={isNight}
              yourGender={report.input.yourGender}
              partnerGender={report.input.partnerGender}
            />
          </Suspense>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex h-44 w-44 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10">
              <Heart
                className="h-16 w-16 fill-rose-500/35 text-rose-500"
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
