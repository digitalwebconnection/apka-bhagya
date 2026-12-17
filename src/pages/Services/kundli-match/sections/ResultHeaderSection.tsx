import { lazy, Suspense, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Download,
  Link2,
  MapPin,
  MessageCircle,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import DotPattern from "../../../../components/ui/DotPattern";
import Section from "../../../../components/ui/Section";
import { getWhatsAppDeepLink, PANDIT_CONFIG } from "../../../../data/pandits";
import { useTheme } from "../../../../hooks/useTheme";
import CompatibilityScoreboardCard from "../components/CompatibilityScoreboardCard";
import ResultSynastryStatic from "../components/ResultSynastryStatic";
import type {
  MatchResultData,
  PartnerSummaryInfo,
} from "../types/matchResult";

const ResultSynastry3D = lazy(() => import("../components/ResultSynastry3D"));

interface ResultHeaderSectionProps {
  data: MatchResultData;
}

function detectLowEndOrNoWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return true;
    if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) {
      return true;
    }
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      return true;
    }
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !gl;
  } catch {
    return true;
  }
}


function PartnerGlassOverlayCard({
  label,
  partner,
  isBoy,
  isNight,
  delay,
  className = "",
}: {
  label: string;
  partner: PartnerSummaryInfo;
  isBoy: boolean;
  isNight: boolean;
  delay: number;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, delay, ease: "easeOut" }
      }
      className={`relative overflow-hidden rounded-2xl border p-3.5 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-0.5 ${isNight
        ? "border-gold/25 bg-card-dark/82 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)]"
        : "border-border-light/95 bg-white/85 shadow-[0_14px_34px_-10px_rgba(124,77,43,0.18)]"
        } ${className}`.trim()}
    >
      {/* Top specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent"
      />

      <div className="flex items-center justify-between gap-2">
        <span
          className={`shrink-0 whitespace-nowrap text-xs font-semibold tracking-wider uppercase ${isNight ? "text-[#D6CCBC]" : "text-[#4A3728]"
            }`}
        >
          {label}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${isNight
            ? "bg-gold/18 text-gold"
            : "bg-[#FEF3C7] text-[#78350F]"
            }`}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>
            {partner.vedicRashi} · {partner.zodiacSign}
          </span>
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2.5">
        <div
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-heading text-xs font-bold ${isBoy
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
        <h2 className="truncate font-heading text-sm font-bold text-(--tone-text) sm:text-base">
          {partner.name}
        </h2>
      </div>

      <dl className="mt-2.5 space-y-1.5 border-t border-(--tone-border)/70 pt-2 text-xs text-(--tone-body)">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <dt className="sr-only">Date of Birth</dt>
            <dd className="text-(--tone-text)">{partner.dobFormatted}</dd>
          </div>
          <div className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <dt className="sr-only">Time of Birth</dt>
            <dd className="text-(--tone-text)">{partner.timeFormatted}</dd>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <dt className="sr-only">Place of Birth</dt>
          <dd className="truncate text-(--tone-text)">{partner.placeName}</dd>
        </div>
      </dl>
    </motion.div>
  );
}

export default function ResultHeaderSection({
  data,
}: ResultHeaderSectionProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);
  const [lowEndOrNoWebGL] = useState(() => detectLowEndOrNoWebGL());
  const [copiedShare, setCopiedShare] = useState(false);
  const useStaticFallback = prefersReducedMotion || lowEndOrNoWebGL;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareTitle = `${data.boy.name} & ${data.girl.name} Kundli Matching Report`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle} — ${data.totalScore}/${data.maxScore} Gunas`,
          url,
        });
        return;
      } catch {
        // Fall back to clipboard copy if share sheet dismissed/blocked
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      setCopiedShare(false);
    }
  };


  return (
    <Section
      surface="base"
      className="relative overflow-hidden py-8 sm:py-12 lg:py-8"
    >
      {/* Subtle DotPattern + Radial Glow Backdrop */}
      <DotPattern
        width={22}
        height={22}
        cr={1}
        className={`opacity-35 mask-[radial-gradient(ellipse_at_center,white_25%,transparent_78%)] ${isNight ? "text-gold/25" : "text-brown/20"
          }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(circle at 72% 45%, rgba(124, 77, 43, 0.25) 0%, rgba(250, 204, 21, 0.08) 34%, transparent 68%), radial-gradient(circle at 18% 20%, rgba(250, 204, 21, 0.06) 0%, transparent 48%)"
            : "radial-gradient(circle at 72% 45%, #FEF3C7 0%, #FFFBEB 34%, #FFFDF7 68%, #FFFFFF 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">


        {/* 2. 2-Column Hero Layout (Mobile: Characters First -> Score -> CTAs; Desktop: Left Score/CTAs | Right 3D Stage) */}
        <div className="mt-4 grid items-center gap-7 lg:mt-6 lg:grid-cols-12 lg:gap-9">
          {/* Left Column on Desktop (Order 2 on Mobile): Title + Scoreboard + Hero CTAs */}
          <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-span-5">
            <BlurFade delay={0} offset={8} blur="4px">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${isNight ? "text-gold" : "text-brown"
                    }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ashtakoota Guna Milan</span>
                </span>
              </div>

              <h1 className="mt-3 font-heading text-3xl leading-[1.08] font-bold tracking-tight text-(--tone-text) sm:text-4xl lg:text-[2.75rem]">
                Kundli Matching{" "}
                {isNight ? (
                  <span className="text-gold underline decoration-gold/80 decoration-4 underline-offset-8">
                    Report
                  </span>
                ) : (
                  <span className="relative inline-block">
                    <span className="relative z-10 text-brown">Report</span>
                    <svg
                      viewBox="0 0 180 20"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-1 left-0 z-0 h-3.5 w-full text-gold-bright"
                    >
                      <path
                        d="M3 13C48 5 130 4 177 11"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}
              </h1>

              <p
                className={`mt-2.5 text-sm font-medium sm:text-base ${isNight ? "text-[#D6CCBC]" : "text-[#4A3728]"
                  }`}
              >
                <span className="font-semibold text-(--tone-text)">
                  {data.boy.name}
                </span>{" "}
                <span className="text-rose-500" aria-hidden="true">
                  &amp;
                </span>{" "}
                <span className="font-semibold text-(--tone-text)">
                  {data.girl.name}
                </span>{" "}
                <span aria-hidden="true" className="mx-1 text-gold">
                  ·
                </span>{" "}
                Ashtakoota Guna Milan
              </p>
            </BlurFade>

            {/* Interactive Celestial 36-Tick & Benchmark Scoreboard */}
            <BlurFade delay={0.1} offset={12}>
              <CompatibilityScoreboardCard data={data} isNight={isNight} />
            </BlurFade>



          </div>

          {/* Right Column on Desktop (Order 1 on Mobile): Interactive 3D Couple & Partner Cards */}
          <BlurFade
            delay={0.14}
            offset={14}
            className="order-1 min-w-0 lg:order-2 lg:col-span-7"
          >
            <div
              className={`relative overflow-hidden rounded-3xl p-3 sm:p-4 ${isNight
                ? ""
                : ""
                }`}
            >
              {/* Soft inner halo behind 3D stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full bg-radial from-gold/15 via-rose-500/5 to-transparent blur-2xl"
              />

              {/* Top Floating Pills Pulled Closer to 3D Scene: Rashi Pair & Manglik Status */}
              <div className="relative z-20 -mb-4 flex flex-wrap items-center justify-between gap-2 px-1 sm:-mb-6">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${isNight
                    ? "border-gold/35 bg-card-dark/85 text-(--tone-text)"
                    : "border-border-light bg-white/95 text-ink-light shadow-xs"
                    }`}
                >
                  <Link2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>
                    {data.boy.vedicRashi} × {data.girl.vedicRashi}
                  </span>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold backdrop-blur-md ${data.manglikCompatible
                    ? isNight
                      ? "border-emerald-500/40 bg-card-dark/85 text-emerald-200"
                      : "border-emerald-200 bg-white/95 text-emerald-800 shadow-xs"
                    : isNight
                      ? "border-amber-500/40 bg-card-dark/85 text-amber-200"
                      : "border-amber-300 bg-white/95 text-amber-900 shadow-xs"
                    }`}
                >
                  {data.manglikCompatible ? (
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <ShieldAlert
                      className="h-3.5 w-3.5 shrink-0 text-amber-500"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    Manglik:{" "}
                    {data.manglikCompatible ? "Aligned" : "Review"}
                  </span>
                </div>
              </div>

              {/* Unobstructed 3D Couple & Kundli Canvas / Static Fallback */}
              <div className="relative z-10 w-full">
                {useStaticFallback ? (
                  <ResultSynastryStatic isNight={isNight} />
                ) : (
                  <Suspense fallback={<ResultSynastryStatic isNight={isNight} />}>
                    <ResultSynastry3D
                      isMobile={isMobile}
                      isNight={isNight}
                      scoreRatio={data.totalScore / data.maxScore}
                    />
                  </Suspense>
                )}
              </div>

              {/* Both Partner Details Aligned Cleanly Beneath Each Character */}
              <div className="relative z-20 -mt-3 grid grid-cols-1 gap-3 sm:-mt-5 sm:grid-cols-2 sm:items-stretch">
                <PartnerGlassOverlayCard
                  label="Your Details"
                  partner={data.boy}
                  isBoy
                  isNight={isNight}
                  delay={0.22}
                />

                <PartnerGlassOverlayCard
                  label="Partner's Details"
                  partner={data.girl}
                  isBoy={false}
                  isNight={isNight}
                  delay={0.34}
                />
              </div>
            </div>
          </BlurFade>
        </div>

        {/* 3. Summary Line */}
        <BlurFade delay={0.22} offset={10}>
          <div
            className={`mt-6 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm sm:items-center sm:px-5 ${isNight
              ? "border-gold/25 bg-gold/[0.06] text-(--tone-text)"
              : "border-amber-300/70 bg-[#FFFBEB] text-[#1C1510]"
              }`}
          >
            <Sparkles
              className={`mt-0.5 h-4 w-4 shrink-0 sm:mt-0 ${isNight ? "text-gold" : "text-brown"
                }`}
              aria-hidden="true"
            />
            <p className="leading-relaxed">{data.summaryLine}</p>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
