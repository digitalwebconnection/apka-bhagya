import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";
import Section from "../../../../components/ui/Section";

const FinalCTA3DScene = lazy(() => import("./FinalCTA3DScene"));

type IntentId = "kundli" | "match" | "career" | "consult";

interface IntentOption {
  id: IntentId;
  label: string;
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
    bhava: "1st House · Tanu Bhava",
    sanskrit: "Lagna, Nakshatra & Planetary Degrees",
    ctaLabel: "Get Your Free Kundli",
    to: PATHS.services.kundli,
    activeHouses: [1],
    accentColor: "#FACC15",
  },
  {
    id: "match",
    label: "Marriage Match",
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
    bhava: "All 12 Bhavas · Complete Chart",
    sanskrit: "Private Session With a Verified Pandit",
    ctaLabel: "Book a Session",
    to: "/contact",
    activeHouses: [1, 4, 7, 10],
    accentColor: "#F59E0B",
  },
];



export default function FinalCTA() {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIntentId, setSelectedIntentId] = useState<IntentId>("kundli");
  const [hovered3D, setHovered3D] = useState(false);

  const activeIntent =
    INTENTS.find((item) => item.id === selectedIntentId) ?? INTENTS[0];
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  return (
    <Section
      surface="alt"
      className={`relative overflow-hidden border-b border-(--tone-border) py-10 sm:py-14 ${
        isNight ? "bg-[#070504]!" : ""
      }`}
    >
      {/* Ambient celestial horizon glow + nocturnal vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(circle at 74% 48%, rgba(250, 204, 21, 0.14) 0%, rgba(250, 204, 21, 0.03) 36%, transparent 66%), radial-gradient(ellipse 95% 85% at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.78) 100%)"
            : "radial-gradient(ellipse 65% 60% at 74% 50%, rgba(250, 204, 21, 0.24) 0%, transparent 65%), radial-gradient(ellipse 50% 50% at 15% 25%, rgba(254, 243, 199, 0.65) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* LEFT (6 cols): Editorial Headline, Interactive Intent Switcher & CTAs */}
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
            className="lg:col-span-6"
          >
            <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:leading-[1.1]">
              Ready to Explore Your{" "}
              <span className={goldText}>Birth Chart</span>?
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-(--tone-body)">
              Choose what you want to uncover today—watch the glassy celestial
              yantra align with your Vedic house and launch straight into your
              reading.
            </p>

            {/* Interactive Intent Selector */}
            <div className="mt-7 flex flex-wrap gap-2">
              {INTENTS.map((intent) => {
                const active = intent.id === selectedIntentId;
                return (
                  <button
                    key={intent.id}
                    type="button"
                    onClick={() => setSelectedIntentId(intent.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? isNight
                          ? "border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]"
                          : "border-[#CA8A04] bg-[#FEF3C7] text-ink-light"
                        : "border-(--tone-border) bg-(--tone-card) text-(--tone-body) hover:border-[#FACC15]/60 hover:text-(--tone-text)"
                    }`}
                  >
                    {intent.label}
                  </button>
                );
              })}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={activeIntent.to}
                className="group inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-7 py-3.5 text-sm font-semibold text-ink-light shadow-[0_10px_28px_-6px_rgba(250,204,21,0.45)] transition-all hover:bg-[#EAB308]"
              >
                <span>{activeIntent.ctaLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-card) px-6 py-3.5 text-sm font-semibold text-(--tone-text) transition-colors hover:border-[#FACC15] hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
              >
                <span>Book a Session</span>
              </Link>

              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-(--tone-body) transition-colors hover:text-[#CA8A04] dark:hover:text-[#FACC15]"
              >
                <span>Read FAQ</span>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT (6 cols): Glassy 3D Celestial Yantra + Frosted Kundli HUD */}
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
            className="relative flex flex-col items-center lg:col-span-6"
          >
            {/* Subtle backlit glass aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500"
              style={{
                backgroundColor: `${activeIntent.accentColor}${isNight ? "22" : "30"}`,
              }}
            />

            <Suspense
              fallback={
                <div className="flex h-85 w-full items-center justify-center sm:h-97.5">
                  <div className="h-32 w-32 animate-pulse rounded-full border border-[#FACC15]/30 bg-[#FACC15]/10" />
                </div>
              }
            >
              <FinalCTA3DScene
                accentColor={activeIntent.accentColor}
                isNight={isNight}
                speedMultiplier={hovered3D ? 1.8 : 1}
              />
            </Suspense>

          
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
