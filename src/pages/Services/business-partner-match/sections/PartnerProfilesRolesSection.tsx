import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Lightbulb,
  MapPin,
  MessageSquare,
  Scale,
  ShieldCheck,
  Star,
  TrendingUp,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import type { BusinessMatchResult, PartnerSummary } from "../types/result";

const SIGN_GLYPHS: Record<string, string> = {
  Aries: "♈",
  Taurus: "♉",
  Gemini: "♊",
  Cancer: "♋",
  Leo: "♌",
  Virgo: "♍",
  Libra: "♎",
  Scorpio: "♏",
  Sagittarius: "♐",
  Capricorn: "♑",
  Aquarius: "♒",
  Pisces: "♓",
};

const ALL_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PILLAR_ICONS = [ShieldCheck, TrendingUp, MessageSquare, Scale];

function FourPointStar({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SunOrbBadge({ reduced }: { reduced: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-radial from-white/95 via-amber-50/90 to-amber-100/80 shadow-[0_8px_28px_rgba(250,204,21,0.38)] backdrop-blur-xs sm:h-28 sm:w-28 dark:from-(--tone-card) dark:via-(--tone-card) dark:to-amber-950/60"
      animate={reduced ? undefined : { y: [0, -4, 0] }}
      transition={reduced ? undefined : { duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 120 120" className="h-[86%] w-[86%] drop-shadow-[0_4px_10px_rgba(217,119,6,0.32)]">
        <defs>
          <radialGradient id="sunOrbCore" cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="40%" stopColor="#FDE047" />
            <stop offset="80%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          <linearGradient id="sunOrbRay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        {Array.from({ length: 16 }, (_, i) => {
          const deg = i * 22.5;
          const d =
            i % 2 === 0
              ? "M60 10 C63 24, 57 31, 64 40 L56 40 C62 31, 57 24, 60 10 Z"
              : "M60 18 L63 40 L57 40 Z";
          return <path key={i} d={d} transform={`rotate(${deg} 60 60)`} fill="url(#sunOrbRay)" />;
        })}
        <circle cx="60" cy="60" r="22" fill="url(#sunOrbCore)" stroke="#FEF08A" strokeWidth="1.2" />
        <path d="M51 55 Q54 53 57 55" fill="none" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        <path d="M63 55 Q66 53 69 55" fill="none" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        <circle cx="54" cy="57.5" r="1.4" fill="#78350F" opacity="0.7" />
        <circle cx="66" cy="57.5" r="1.4" fill="#78350F" opacity="0.7" />
        <path d="M55 65 Q60 69 65 65" fill="none" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      </svg>
    </motion.div>
  );
}

function CrescentMoonOrbBadge({ reduced }: { reduced: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-radial from-white/95 via-amber-50/90 to-amber-100/80 shadow-[0_8px_28px_rgba(250,204,21,0.38)] backdrop-blur-xs sm:h-28 sm:w-28 dark:from-(--tone-card) dark:via-(--tone-card) dark:to-amber-950/60"
      animate={reduced ? undefined : { y: [0, -4, 0] }}
      transition={reduced ? undefined : { duration: 4.8, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 120 120" className="h-[80%] w-[80%] drop-shadow-[0_4px_12px_rgba(180,83,9,0.32)]">
        <defs>
          <radialGradient id="crescentGoldGrad" cx="35%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="42%" stopColor="#FDE047" />
            <stop offset="80%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
        </defs>
        <path
          d="M72 22 C44 22, 24 44, 24 64 C24 88, 46 102, 74 98 C52 94, 42 78, 42 60 C42 42, 54 27, 72 22 Z"
          fill="url(#crescentGoldGrad)"
          stroke="#FEF3C7"
          strokeWidth="1"
        />
        <circle cx="36" cy="58" r="4" fill="#92400E" opacity="0.16" />
        <circle cx="44" cy="78" r="5" fill="#78350F" opacity="0.14" />
        <circle cx="48" cy="40" r="3" fill="#B45309" opacity="0.15" />
      </svg>
    </motion.div>
  );
}

function PartnerCard({
  p,
  label,
  side,
  reduced,
}: {
  p: PartnerSummary;
  label: string;
  side: "left" | "right";
  reduced: boolean;
}) {
  const isLeft = side === "left";

  return (
    <div className={`relative mx-auto w-full max-w-md pt-3 ${isLeft ? "lg:pl-8" : "lg:pr-8"}`}>
      {/* Overlapping Sun / Moon Glass Sphere on outer corner */}
      <div
        className={`relative z-30 mx-auto -mb-10 flex justify-center sm:absolute sm:top-0 sm:mb-0 ${
          isLeft ? "sm:left-0" : "sm:right-0"
        }`}
      >
        {isLeft ? <SunOrbBadge reduced={reduced} /> : <CrescentMoonOrbBadge reduced={reduced} />}
      </div>

      {/* Upper Partner Info Card */}
      <div
        className={`relative z-10 rounded-3xl border border-gold/45 bg-white/78 px-5 pb-8 pt-12 shadow-[0_12px_32px_-12px_rgba(180,83,9,0.14)] backdrop-blur-sm sm:pt-5 dark:bg-(--tone-card)/85 ${
          isLeft ? "sm:pl-24 sm:pr-6" : "sm:pl-6 sm:pr-24"
        }`}
      >
        {/* Floating Partner pill straddling the top border */}
        <div
          className={`flex ${
            isLeft ? "justify-center sm:justify-start" : "justify-center"
          } sm:-mt-8.5`}
        >
          <span className="inline-flex rounded-full border border-amber-400/70 bg-linear-to-b from-[#FDE68A] via-[#FACC15] to-[#F59E0B] px-5 py-0.5 text-xs font-bold text-[#2A1A0B] shadow-[0_4px_12px_rgba(245,158,11,0.28)]">
            {label}
          </span>
        </div>

        <div className={`mt-2.5 min-w-0 ${isLeft ? "text-center sm:text-left" : "text-center"}`}>
          <h3 className="truncate font-heading text-2xl font-semibold text-(--tone-text) sm:text-[1.8rem]">
            {p.name}
          </h3>
          <div
            className={`mt-1.5 flex items-center gap-1.5 text-xs text-(--tone-body) ${
              isLeft ? "justify-center sm:justify-start" : "justify-center"
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-gold" aria-hidden="true" />
            <span>{p.birthLabel}</span>
          </div>
          <div
            className={`mt-1 flex items-center gap-1.5 text-xs text-(--tone-body) ${
              isLeft ? "justify-center sm:justify-start" : "justify-center"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-gold" aria-hidden="true" />
            <span className="truncate">{p.placeLabel || "Birth Location"}</span>
          </div>
        </div>
      </div>

      {/* Lower Overlapping 3-Column Lagna / Moon / Mercury Strip */}
      <dl className="relative z-20 -mt-5 grid grid-cols-3 divide-x divide-amber-500/20 rounded-2xl border border-gold/40 bg-white/90 px-2 py-3 text-center shadow-[0_10px_28px_-10px_rgba(180,83,9,0.16)] backdrop-blur-sm dark:bg-(--tone-surface)/90">
        <div className="px-1">
          <div className="text-xl font-semibold text-amber-600 dark:text-gold">
            {SIGN_GLYPHS[p.lagna] ?? "♈"}
          </div>
          <dt className="mt-1 text-[11px] font-medium text-(--tone-body)">Lagna</dt>
          <dd className="text-xs font-bold text-(--tone-text) sm:text-sm">{p.lagna}</dd>
        </div>

        <div className="px-1">
          <div className="text-xl font-semibold text-amber-600 dark:text-gold">☾</div>
          <dt className="mt-1 text-[11px] font-medium text-(--tone-body)">Moon</dt>
          <dd className="text-xs font-bold text-(--tone-text) sm:text-sm">{p.moon}</dd>
        </div>

        <div className="px-1">
          <div className="text-xl font-semibold text-amber-600 dark:text-gold">
            {SIGN_GLYPHS[p.mercury] ?? "☿"}
          </div>
          <dt className="mt-1 text-[11px] font-medium text-(--tone-body)">Mercury</dt>
          <dd className="text-xs font-bold text-(--tone-text) sm:text-sm">{p.mercury}</dd>
        </div>
      </dl>
    </div>
  );
}

function CompatibilityCenterGauge({
  overall,
  verdict,
  isNight,
  reduced,
}: {
  overall: number;
  verdict: string;
  isNight: boolean;
  reduced: boolean;
}) {
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, overall));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative mx-auto flex h-60 w-60 flex-col items-center justify-center sm:h-64 sm:w-64">
      {/* Subtle rotating zodiac backdrop */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 70, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="130" cy="130" r="122" fill="none" stroke="rgba(217,119,6,0.22)" strokeWidth="1" />
        <circle cx="130" cy="130" r="98" fill="none" stroke="rgba(217,119,6,0.18)" strokeWidth="1" />
        {ALL_GLYPHS.map((g, i) => {
          const tRad = (((i * 30 + 15) * Math.PI) / 180);
          return (
            <text
              key={g}
              x={130 + Math.cos(tRad) * 110}
              y={130 + Math.sin(tRad) * 110}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="11"
              fill={isNight ? "rgba(253,224,71,0.4)" : "rgba(180,83,9,0.35)"}
            >
              {g}
            </text>
          );
        })}
      </motion.svg>

      {/* Radial glow */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-radial from-gold/35 via-amber-300/15 to-transparent blur-xl" />

      {/* Circular progress gauge */}
      <div className="relative flex h-48 w-48 items-center justify-center sm:h-52 sm:w-52">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90 drop-shadow-[0_6px_18px_rgba(245,158,11,0.3)]">
          <defs>
            <linearGradient id="gaugeGoldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill={isNight ? "rgba(20,16,12,0.85)" : "rgba(255,252,245,0.92)"}
            stroke={isNight ? "rgba(250,204,21,0.16)" : "rgba(245,158,11,0.2)"}
            strokeWidth="12"
          />
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="url(#gaugeGoldGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={reduced ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: dashOffset }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>

        {/* Center percentage */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-3 text-center">
          <span className="font-heading text-4xl font-bold tracking-tight text-(--tone-text) sm:text-[2.65rem]">
            {overall.toFixed(1)}%
          </span>
          <span className="mt-0.5 text-xs font-medium text-(--tone-body) sm:text-sm">
            Compatibility
          </span>
        </div>

        {/* Bottom overlapping Verdict Pill */}
        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/65 bg-linear-to-b from-[#FDE68A] via-[#FACC15] to-[#F59E0B] px-5 py-1.5 text-xs font-bold text-[#2A1A0B] shadow-[0_8px_20px_rgba(245,158,11,0.35)]">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {verdict}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PartnerProfilesRolesSection({ result }: { result: BusinessMatchResult }) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());

  return (
    <Section surface="base" className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22">
      {/* Champagne-cream (day) / Obsidian-espresso (night) background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0B0907 0%, #14100C 52%, #0B0907 100%)"
            : "linear-gradient(180deg, #FFFDF8 0%, #FDF4DE 52%, #FAE8C2 100%)",
        }}
      />

      {/* Top-left flowing golden silk corner ribbon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 380 180"
        className="pointer-events-none absolute left-0 top-0 h-28 w-56 sm:h-36 sm:w-72"
      >
        <path
          d="M0,0 L260,0 C180,65 95,115 0,145 Z"
          fill={isNight ? "rgba(250,204,21,0.06)" : "rgba(245,158,11,0.22)"}
        />
        <path
          d="M0,0 L175,0 C115,52 62,88 0,108 Z"
          fill={isNight ? "rgba(217,119,6,0.06)" : "rgba(253,224,71,0.22)"}
        />
      </svg>

      {/* Bottom flowing golden silk waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full sm:h-56"
      >
        <path
          d="M0,125 C340,210 720,95 1080,185 C1260,230 1380,175 1440,140 L1440,300 L0,300 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(245,158,11,0.22)"}
        />
        <path
          d="M0,210 C380,155 760,275 1140,200 C1280,175 1380,215 1440,195 L1440,300 L0,300 Z"
          fill={isNight ? "rgba(217,119,6,0.06)" : "rgba(217,119,6,0.22)"}
        />
      </svg>

      {/* Subtle corner sparkles */}
      <FourPointStar
        size={12}
        className="pointer-events-none absolute left-[16%] top-[14%] text-amber-500/75 dark:text-gold/75"
      />
      <FourPointStar
        size={12}
        className="pointer-events-none absolute right-[16%] top-[14%] text-amber-500/75 dark:text-gold/75"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* TOP HEADER */}
        <div className="mx-auto max-w-3xl text-center">
          <BlurFade>
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-24 bg-linear-to-r from-transparent to-amber-600/55 sm:w-44" />
              <FourPointStar size={16} className="text-amber-600 dark:text-gold" />
              <span className="h-px w-24 bg-linear-to-l from-transparent to-amber-600/55 sm:w-44" />
            </div>

            <h2 className="mt-3 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl lg:text-[2.6rem]">
              Business Partner &amp; Co-Founder Kundli Match
            </h2>
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Discover the cosmic connection and how your charts align for a successful partnership.
            </p>
          </BlurFade>
        </div>

        {/* MIDDLE ROW: Partner 1 Card | Center Compatibility Ring | Partner 2 Card */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.15fr_auto_1.15fr] lg:gap-6">
          <BlurFade delay={0.08}>
            <PartnerCard p={result.partner1} label="Partner 1" side="left" reduced={reduced} />
          </BlurFade>

          <BlurFade delay={0.14}>
            <CompatibilityCenterGauge
              overall={result.overall}
              verdict={result.verdict}
              isNight={isNight}
              reduced={reduced}
            />
          </BlurFade>

          <BlurFade delay={0.2}>
            <PartnerCard p={result.partner2} label="Partner 2" side="right" reduced={reduced} />
          </BlurFade>
        </div>



      </div>
    </Section>
  );
}
