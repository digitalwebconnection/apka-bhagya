import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Flower2,
  Heart,
  Send,
  Sparkles,
} from "lucide-react";
import ViewportMount from "../../../../components/common/ViewportMount";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";
import Section from "../../../../components/ui/Section";
import finalCtaSkyImg from "../../../../assets/final-cta-sky.jpg";
import cosmicCloudsVideo from "../../../../assets/cosmic-clouds-loop.mp4";

const FinalCTA3DScene = lazy(() => import("./FinalCTA3DScene"));

type IntentId = "kundli" | "match" | "career" | "consult";

interface IntentOption {
  id: IntentId;
  label: string;
  icon: typeof Flower2;
  bhava: string;
  sanskrit: string;
  ctaLabel: string;
  to: string;
  activeHouses: number[];
  accentColor: string;
}

const INTENTS: IntentOption[] = [
  {
    id: "kundli",
    label: "Birth Chart",
    icon: Flower2,
    bhava: "1st House · Tanu Bhava",
    sanskrit: "Lagna, Nakshatra & Planetary Degrees",
    ctaLabel: "Get Your Free Kundli",
    to: PATHS.services.kundli,
    activeHouses: [1],
    accentColor: "#FFB002",
  },
  {
    id: "match",
    label: "Marriage Match",
    icon: Heart,
    bhava: "7th House · Kalatra Bhava",
    sanskrit: "Ashtakoota 36-Guna Compatibility",
    ctaLabel: "Check Kundli Match",
    to: PATHS.services.kundliMatch,
    activeHouses: [7],
    accentColor: "#10B981",
  },
  {
    id: "career",
    label: "Career & Dasha",
    icon: Briefcase,
    bhava: "10th House · Karma Bhava",
    sanskrit: "Mahadasha Windows & Transit Timing",
    ctaLabel: "Explore Career Tools",
    to: PATHS.services.kundli,
    activeHouses: [10],
    accentColor: "#0EA5E9",
  },
  {
    id: "consult",
    label: "1-on-1 Guidance",
    icon: Send,
    bhava: "All 12 Bhavas · Complete Chart",
    sanskrit: "Private Session With a Verified Pandit",
    ctaLabel: "Book a Session",
    to: PATHS.about,
    activeHouses: [1, 4, 7, 10],
    accentColor: "#FF8003",
  },
];

const ZODIAC_WHEEL_GLYPHS = [
  "♊︎",
  "♋︎",
  "♌︎",
  "♍︎",
  "♎︎",
  "♏︎",
  "♐︎",
  "♑︎",
  "♒︎",
  "♓︎",
  "♈︎",
  "♉︎",
];

export interface FinalCTAProps {
  headlinePrefix?: string;
  headlineAccent?: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaTo?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  showIntentTabs?: boolean;
}

export default function FinalCTA({
  headlinePrefix,
  headlineAccent,
  description,
  primaryCtaLabel,
  primaryCtaTo,
  secondaryCtaLabel,
  secondaryCtaTo,
  showIntentTabs = true,
}: FinalCTAProps = {}) {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIntentId, setSelectedIntentId] = useState<IntentId>("kundli");
  const [hovered3D, setHovered3D] = useState(false);

  const activeIntent =
    INTENTS.find((item) => item.id === selectedIntentId) ?? INTENTS[0];
  const resolvedPrimaryLabel = primaryCtaLabel ?? activeIntent.ctaLabel;
  const resolvedPrimaryTo = primaryCtaTo ?? activeIntent.to;
  const resolvedSecondaryLabel = secondaryCtaLabel ?? "Book a Session";
  const resolvedSecondaryTo = secondaryCtaTo ?? PATHS.about;

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20"
    >
      {/* Cosmic Sky Video Backdrop (falls back to static poster for reduced motion) */}
      {prefersReducedMotion ? (
        <img
          src={finalCtaSkyImg}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-right opacity-95"
        />
      ) : (
        <video
          src={cosmicCloudsVideo}
          poster={finalCtaSkyImg}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-right opacity-95"
        />
      )}

      {/* Left-to-right gradient mask so left copy stays crisp in both themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "linear-gradient(100deg, #0B0B0F 0%, rgba(11, 11, 15, 0.94) 38%, rgba(11, 11, 15, 0.58) 58%, rgba(11, 11, 15, 0.12) 100%)"
            : "linear-gradient(100deg, #FFFBF2 0%, rgba(255, 251, 242, 0.96) 38%, rgba(255, 248, 231, 0.68) 56%, rgba(255, 251, 242, 0.06) 80%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT (6 cols): Eyebrow, Headline with Swash, Intent Pills, CTAs & Om Ornament */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              ease: "easeOut",
            }}
            className="lg:col-span-7"
          >
            {/* Top editorial eyebrow kicker + extending hairline */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-primary-text">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vedic Astrology</span>
              </span>
              <span
                aria-hidden="true"
                className="h-px max-w-44 flex-1 bg-linear-to-r from-primary/60 to-transparent"
              />
            </div>

            <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight text-(--text) sm:text-5xl lg:leading-[1.08]">
              {headlinePrefix ?? "Ready to Explore Your "}
              <span className="block text-primary-text">
                {headlineAccent ? (
                  <span className="relative inline-block">
                    <span>{headlineAccent}</span>
                    <svg
                      viewBox="0 0 180 16"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full text-primary"
                    >
                      <path
                        d="M3 10C48 3 125 2 177 11"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                ) : (
                  <>
                    Birth{" "}
                    <span className="relative inline-block">
                      <span>Chart?</span>
                      <svg
                        viewBox="0 0 180 16"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full text-primary"
                      >
                        <path
                          d="M3 10C48 3 125 2 177 11"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-(--text-muted)">
              {description ??
                "Choose what you want to uncover today—watch the glassy celestial yantra align with your Vedic house and launch straight into your reading."}
            </p>

            {/* Interactive Intent Tabs */}
            {showIntentTabs && (
              <div className="mt-6 flex flex-wrap gap-2">
                {INTENTS.map((intent) => {
                  const active = intent.id === selectedIntentId;
                  const IntentIcon = intent.icon;
                  return (
                    <button
                      key={intent.id}
                      type="button"
                      onClick={() => setSelectedIntentId(intent.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all ${
                        active
                          ? "border-primary bg-linear-to-r from-gold to-gold-dark text-black shadow-card"
                          : "border-(--border) bg-(--surface)/95 text-(--text-muted) hover:border-primary/60 hover:text-(--text)"
                      }`}
                    >
                      <IntentIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{intent.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to={resolvedPrimaryTo}
                className="btn-brand group inline-flex items-center gap-2.5 rounded-lg px-5 py-3 text-sm font-semibold transition-all"
              >
                <span>{resolvedPrimaryLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to={resolvedSecondaryTo}
                className="inline-flex items-center gap-2 rounded-lg border border-(--border) bg-(--surface)/95 px-5 py-3 text-sm font-semibold text-(--text) transition-colors hover:border-primary hover:text-primary-text"
              >
                <CalendarDays
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span>{resolvedSecondaryLabel}</span>
              </Link>
            </div>

            {/* Sacred Om (ॐ) divider */}
            <div
              aria-hidden="true"
              className="mt-7 flex max-w-md items-center gap-3"
            >
              <span className="h-px flex-1 bg-linear-to-r from-transparent to-primary/50" />
              <span className="font-heading text-lg text-primary-text">ॐ</span>
              <span className="h-px flex-1 bg-linear-to-l from-transparent to-primary/50" />
            </div>
          </motion.div>

          {/* RIGHT (6 cols): Glowing Zodiac Wheel Arch + 3D Celestial Kundli Model */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.5,
              delay: prefersReducedMotion ? 0 : 0.08,
            }}
            onMouseEnter={() => setHovered3D(true)}
            onMouseLeave={() => setHovered3D(false)}
            className="relative flex flex-col items-center lg:col-span-5"
          >
            {/* Glowing Zodiac Wheel Arch behind the 3D Kundli */}
            <svg
              viewBox="0 0 420 420"
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-1/2 h-92 w-92 -translate-x-1/2 opacity-40 sm:h-104 sm:w-104"
              fill="none"
            >
              <circle
                cx="210"
                cy="210"
                r="195"
                stroke="#FFC122"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
              <circle
                cx="210"
                cy="210"
                r="152"
                stroke="#FFB002"
                strokeWidth="1.1"
                strokeOpacity="0.65"
              />
              {ZODIAC_WHEEL_GLYPHS.map((glyph, idx) => {
                const angle = ((idx * 30 - 15) * Math.PI) / 180;
                const lineAngle = (idx * 30 * Math.PI) / 180;
                return (
                  <g key={idx}>
                    <line
                      x1={210 + Math.cos(lineAngle) * 152}
                      y1={210 + Math.sin(lineAngle) * 152}
                      x2={210 + Math.cos(lineAngle) * 195}
                      y2={210 + Math.sin(lineAngle) * 195}
                      stroke="#FFB002"
                      strokeWidth="0.9"
                      strokeOpacity="0.45"
                    />
                    <text
                      x={210 + Math.cos(angle) * 173}
                      y={210 + Math.sin(angle) * 173 + 5}
                      textAnchor="middle"
                      fontSize="15"
                      fill="#FFE082"
                      opacity="0.85"
                    >
                      {glyph}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Ambient golden aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500"
              style={{
                backgroundColor: `${activeIntent.accentColor}33`,
              }}
            />

            <ViewportMount
              className="w-full"
              keepMounted
              fallback={
                <div className="flex h-90 w-full items-center justify-center sm:h-105">
                  <div className="h-36 w-36 animate-pulse rounded-full border border-(--border) bg-primary/15" />
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-90 w-full items-center justify-center sm:h-105">
                    <div className="h-36 w-36 animate-pulse rounded-full border border-(--border) bg-primary/15" />
                  </div>
                }
              >
                <FinalCTA3DScene
                  accentColor={activeIntent.accentColor}
                  isNight={isNight}
                  speedMultiplier={hovered3D ? 1.8 : 1}
                />
              </Suspense>
            </ViewportMount>
          </motion.div>
        </div>
      </div>

      {/* Seamless SVG Celestial Horizon Divider flowing directly into Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 leading-none"
      >
        <svg
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14"
        >
          <defs>
            <linearGradient id="cta-horizon-gold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFB002" stopOpacity="0" />
              <stop offset="25%" stopColor="#FFB002" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#FFC122" stopOpacity="0.9" />
              <stop offset="75%" stopColor="#FF8003" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FF8003" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,58 C360,10 1080,10 1440,58 L1440,64 L0,64 Z"
            fill="var(--surface)"
          />
          <path
            d="M0,58 C360,10 1080,10 1440,58"
            fill="none"
            stroke="url(#cta-horizon-gold)"
            strokeWidth="2"
          />
          <path
            d="M720,16 L722.5,22.5 L729,25 L722.5,27.5 L720,34 L717.5,27.5 L711,25 L717.5,22.5 Z"
            fill="#FFC122"
          />
        </svg>
      </div>
    </Section>
  );
}
