import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import PartnerBridgeBar from "../components/PartnerBridgeBar";
import { StrengthsNodes3D } from "../components/ThreeDModel";
import type { InsightItem } from "../types/result";

function OpenInsightRow({
  item,
  tone,
  index,
  mirrored = false,
  reduced,
}: {
  item: InsightItem;
  tone: "good" | "warn";
  index: number;
  mirrored?: boolean;
  reduced: boolean;
}) {
  const good = tone === "good";
  const Icon = good ? CheckCircle2 : AlertTriangle;

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, x: good ? -16 : 16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, delay: reduced ? 0 : index * 0.08, ease: "easeOut" }}
      whileHover={reduced ? undefined : { x: mirrored ? -4 : 4, transition: { duration: 0.2 } }}
      className={`group relative py-4 ${
        mirrored ? "lg:text-right" : "text-left"
      }`}
    >
      <div
        className={`flex items-start gap-4 ${
          mirrored ? "lg:flex-row-reverse" : ""
        }`}
      >
        {/* Floating Circular Medallion (no rectangular box) */}
        <motion.span
          animate={reduced ? undefined : { y: [0, -3, 0] }}
          transition={
            reduced
              ? undefined
              : { duration: 3.6, delay: index * 0.35, repeat: Infinity, ease: "easeInOut" }
          }
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border backdrop-blur-xs transition-transform duration-200 group-hover:scale-110 ${
            good
              ? "border-emerald-500/45 bg-radial from-white/95 to-emerald-500/18 text-emerald-600 shadow-[0_6px_20px_-4px_rgba(16,185,129,0.28)] dark:from-(--tone-card) dark:to-emerald-950/50 dark:text-emerald-300"
              : "border-amber-500/50 bg-radial from-white/95 to-amber-500/20 text-amber-600 shadow-[0_6px_20px_-4px_rgba(245,158,11,0.3)] dark:from-(--tone-card) dark:to-amber-950/50 dark:text-amber-300"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </motion.span>

        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-base font-bold text-(--tone-text) sm:text-lg">
            {item.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-(--tone-body)">
            {item.description}
          </p>
        </div>
      </div>

      {/* Subtle fading hairline divider */}
      <div
        aria-hidden="true"
        className={`mt-4 h-px w-full ${
          mirrored
            ? "bg-linear-to-l from-amber-500/35 via-amber-500/15 to-transparent"
            : "bg-linear-to-r from-emerald-500/35 via-amber-500/15 to-transparent"
        }`}
      />
    </motion.div>
  );
}

function ColumnHeading({
  title,
  tone,
  mirrored = false,
}: {
  title: string;
  tone: "good" | "warn";
  mirrored?: boolean;
}) {
  const good = tone === "good";
  const Icon = good ? CheckCircle2 : AlertTriangle;

  return (
    <div className={`flex items-center gap-3 ${mirrored ? "lg:flex-row-reverse lg:text-right" : ""}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
          good
            ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
            : "border-amber-500/50 bg-amber-500/12 text-amber-600 dark:text-amber-300"
        }`}
      >
        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <h2 className="font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
        {title}
      </h2>
    </div>
  );
}

export default function StrengthsWatchoutsSection({
  strengths,
  watchouts,
  partner1Name = "Partner 1",
  partner2Name = "Partner 2",
}: {
  strengths: InsightItem[];
  watchouts: InsightItem[];
  partner1Name?: string;
  partner2Name?: string;
}) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());
  const pairCount = Math.max(strengths.length, watchouts.length);

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Champagne-cream (day) / Obsidian (night) background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 55%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF8 0%, #FDF4DE 55%, #FAE7BE 100%)",
        }}
      />

      {/* Subtle golden silk wave at bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full sm:h-40"
      >
        <path
          d="M0,110 C380,185 780,75 1140,155 C1290,185 1380,145 1440,115 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(245,158,11,0.2)"}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BlurFade>
          <div className="mb-12 flex flex-col items-center gap-3 text-center">
            <PartnerBridgeBar
              leftLabel={partner1Name}
              rightLabel={partner2Name}
              centerLabel="Strengths & Watchouts"
              className="w-full max-w-md"
            />
            <StrengthsNodes3D
              strengthsCount={strengths.length}
              watchoutsCount={watchouts.length}
              isNight={isNight}
            />
          </div>
        </BlurFade>

        {/* Desktop Open Box-Free Dual Flow */}
        <div className="hidden lg:block">
          <div className="mb-6 grid grid-cols-[1fr_76px_1fr] items-center gap-4">
            <ColumnHeading title="Key Partnership Strengths" tone="good" mirrored />
            <div aria-hidden="true" className="mx-auto h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_12px_#FACC15]" />
            <ColumnHeading title="Watchouts & Governance Guardrails" tone="warn" />
          </div>

          <div className="relative space-y-2">
            {/* Continuous vertical golden energy spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-transparent via-amber-500/45 to-transparent"
            >
              <motion.span
                animate={
                  reduced
                    ? undefined
                    : { y: ["5%", "90%", "5%"], opacity: [0.35, 1, 0.35] }
                }
                transition={
                  reduced
                    ? undefined
                    : { duration: 5, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_14px_#FACC15]"
              />
            </div>

            {Array.from({ length: pairCount }, (_, i) => {
              const s = strengths[i];
              const w = watchouts[i];
              return (
                <div key={i} className="grid grid-cols-[1fr_76px_1fr] items-center gap-4">
                  <div>
                    {s && (
                      <OpenInsightRow
                        item={s}
                        tone="good"
                        index={i}
                        mirrored
                        reduced={reduced}
                      />
                    )}
                  </div>

                  {/* Center Orbital Index Node */}
                  <div className="relative flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="h-px w-full bg-linear-to-r from-emerald-500/35 via-gold/65 to-amber-500/35"
                    />
                    <motion.span
                      initial={reduced ? { scale: 1 } : { scale: 0.75, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.35, delay: reduced ? 0 : i * 0.08 }}
                      className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-gold/70 bg-linear-to-b from-[#FFFBEB] to-[#FDE68A] text-xs font-bold text-[#2A1A0B] shadow-[0_0_18px_rgba(250,204,21,0.5)] dark:from-(--tone-card) dark:to-amber-950/75 dark:text-gold"
                    >
                      0{i + 1}
                    </motion.span>
                  </div>

                  <div>
                    {w && (
                      <OpenInsightRow
                        item={w}
                        tone="warn"
                        index={i}
                        reduced={reduced}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / Tablet Open Box-Free View */}
        <div className="space-y-10 lg:hidden">
          <div>
            <ColumnHeading title="Key Partnership Strengths" tone="good" />
            <div className="mt-4">
              {strengths.map((s, i) => (
                <OpenInsightRow
                  key={s.id}
                  item={s}
                  tone="good"
                  index={i}
                  reduced={reduced}
                />
              ))}
            </div>
          </div>

          <div>
            <ColumnHeading title="Watchouts & Governance Guardrails" tone="warn" />
            <div className="mt-4">
              {watchouts.map((w, i) => (
                <OpenInsightRow
                  key={w.id}
                  item={w}
                  tone="warn"
                  index={i}
                  reduced={reduced}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
