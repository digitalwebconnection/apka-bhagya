import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Heart, HeartHandshake, Sparkles } from "lucide-react";
import AnimatedBeam from "../../../../../components/ui/AnimatedBeam";
import BlurFade from "../../../../../components/ui/BlurFade";
import ScoreGauge from "../ScoreGauge";
import type { computeLoveScore } from "../../utils/loveScore";

type LoveReportData = ReturnType<typeof computeLoveScore>;

interface GunMilanCtaSectionProps {
  report: LoveReportData;
  onCheck36Gun: () => void;
}

export default function GunMilanCtaSection({
  report,
  onCheck36Gun,
}: GunMilanCtaSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const beamContainerRef = useRef<HTMLDivElement | null>(null);
  const yourNodeRef = useRef<HTMLDivElement | null>(null);
  const partnerNodeRef = useRef<HTMLDivElement | null>(null);
  const hubNodeRef = useRef<HTMLDivElement | null>(null);

  return (
    <BlurFade delay={0.12}>
      <div className="mt-12 grid items-stretch gap-8 border-y border-rose-500/20 py-10 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-5">
          <ScoreGauge
            score={report.score}
            yourName={report.input.yourName}
            yourGender={report.input.yourGender}
            partnerName={report.input.partnerName}
            partnerGender={report.input.partnerGender}
          />
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden rounded-3xl border border-rose-500/20 bg-linear-to-br from-rose-500/[0.04] via-(--tone-surface)/60 to-gold/[0.05] p-6 sm:p-8 lg:col-span-7">
          {/* Magic UI AnimatedBeam: Both birth charts converging into 36 Gun Hub */}
          <div
            ref={beamContainerRef}
            className="relative mb-6 flex items-center justify-between gap-2 rounded-2xl border border-(--tone-border)/70 bg-(--tone-surface)/60 px-4 py-3.5 backdrop-blur-xs"
          >
            <div
              ref={yourNodeRef}
              className="relative z-10 flex items-center gap-2 rounded-full border border-rose-400/35 bg-(--tone-card) px-3 py-1.5 shadow-xs"
            >
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="max-w-22 truncate text-xs font-bold text-(--tone-text)">
                {report.input.yourName}
              </span>
            </div>

            <div
              ref={hubNodeRef}
              className="relative z-10 flex items-center gap-1.5 rounded-full border border-gold/50 bg-linear-to-r from-rose-500/15 to-gold/15 px-3.5 py-1.5 text-xs font-bold text-(--tone-text) shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>?? / 36 Gun</span>
            </div>

            <div
              ref={partnerNodeRef}
              className="relative z-10 flex items-center gap-2 rounded-full border border-amber-400/40 bg-(--tone-card) px-3 py-1.5 shadow-xs"
            >
              <span className="max-w-22 truncate text-xs font-bold text-(--tone-text)">
                {report.input.partnerName}
              </span>
              <span className="h-2 w-2 rounded-full bg-gold" />
            </div>

            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={yourNodeRef}
              toRef={hubNodeRef}
              curvature={-22}
              duration={3.5}
              pathColor="#F43F5E"
              pathOpacity={0.22}
              gradientStartColor="#F43F5E"
              gradientStopColor="#FACC15"
            />
            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={partnerNodeRef}
              toRef={hubNodeRef}
              curvature={22}
              reverse
              duration={3.5}
              pathColor="#FACC15"
              pathOpacity={0.22}
              gradientStartColor="#FACC15"
              gradientStopColor="#F43F5E"
            />
          </div>

          <div className="flex items-start gap-4">
            <motion.span
              aria-hidden="true"
              animate={
                prefersReducedMotion ? undefined : { scale: [1, 1.09, 1] }
              }
              transition={{
                repeat: Infinity,
                duration: 2.0,
                ease: "easeInOut",
              }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-rose-500/20 to-amber-500/20 text-rose-500 shadow-sm"
            >
              <HeartHandshake className="h-6 w-6" />
            </motion.span>

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/10 px-3 py-1 text-[11px] font-bold tracking-wide text-rose-600 dark:text-rose-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Your Gun Milan score: ??/36</span>
              </span>

              <h2 className="mt-3 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                Love score is just the start. Check your 36 Gun Matching
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                See your Ashtakoot Guna Milan score and Manglik status in
                seconds.
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onCheck36Gun}
                  className="inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-rose-500 via-pink-500 to-amber-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.99]"
                >
                  <Heart
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                  <span>Check 36 Gun Matching</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BlurFade>
  );
}
