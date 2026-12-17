import { useState } from "react";
import { Briefcase, Coins, Heart, HeartPulse } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { AreaReading } from "../../../../data/horoscope/mockReadings";
import { useTheme } from "../../../../hooks/useTheme";
import BorderBeam from "../../../../components/ui/BorderBeam";

interface LifeAreaCardsProps {
  signName: string;
  areas: {
    love: AreaReading;
    finance: AreaReading;
    career: AreaReading;
    health: AreaReading;
  };
}

type AreaKey = "love" | "finance" | "career" | "health";

const AREA_META: Array<{
  key: AreaKey;
  num: string;
  title: string;
  subtitle: string;
  icon: typeof Heart;
  accent: string;
  image: string;
}> = [
  {
    key: "love",
    num: "01",
    title: "Love & Relationships",
    subtitle: "Heart, family & harmony",
    icon: Heart,
    accent: "#F43F5E",
    image: "/images/life-areas/love.jpg",
  },
  {
    key: "finance",
    num: "02",
    title: "Finance & Wealth",
    subtitle: "Savings, gains & caution",
    icon: Coins,
    accent: "#EAB308",
    image: "/images/life-areas/finance.jpg",
  },
  {
    key: "career",
    num: "03",
    title: "Career & Work",
    subtitle: "Focus, leadership & timing",
    icon: Briefcase,
    accent: "#FACC15",
    image: "/images/life-areas/career.jpg",
  },
  {
    key: "health",
    num: "04",
    title: "Health & Vitality",
    subtitle: "Energy, rest & balance",
    icon: HeartPulse,
    accent: "#10B981",
    image: "/images/life-areas/health.jpg",
  },
];

export default function LifeAreaCards({ signName, areas }: LifeAreaCardsProps) {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeKey, setActiveKey] = useState<AreaKey>("love");
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  return (
    <section
      aria-labelledby="life-areas-heading"
      className="border-t border-[var(--tone-border)] pt-12"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className={`text-[10px] font-bold tracking-[0.18em] uppercase ${goldText}`}
          >
            Focused Insights
          </span>
          <h2
            id="life-areas-heading"
            className="mt-1 font-heading text-2xl font-bold tracking-tight text-[var(--tone-text)] sm:text-3xl"
          >
            {signName} by Area of Life
          </h2>
        </div>
       
      </div>

      {/* Horizontal Expanding Glassy Showcase with Background Imagery */}
      <div className="flex flex-col gap-3 lg:h-100 lg:flex-row">
        {AREA_META.map(
          ({ key, num, title, subtitle, icon: Icon, accent, image }) => {
            const reading = areas[key];
            const isActive = key === activeKey;

            return (
              <div
                key={key}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                onClick={() => setActiveKey(key)}
                onMouseEnter={() => setActiveKey(key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveKey(key);
                  }
                }}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-6 transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                  isActive
                    ? "border-[#FACC15]/45 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)] lg:flex-[2.4]"
                    : "border-white/15 hover:border-[#FACC15]/35 lg:flex-1"
                }`}
              >
                {/* Showcase Background Image */}
                <img
                  src={image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
                    isActive
                      ? "scale-105 opacity-75"
                      : "scale-100 opacity-60 group-hover:scale-105 group-hover:opacity-75"
                  }`}
                />

                {/* Gradient Scrim for Crisp Readability */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? "bg-linear-to-t from-black/95 via-black/80 to-black/80"
                      : "bg-linear-to-t from-black/90 via-black/80 to-black/70"
                  }`}
                />

                {isActive && (
                  <BorderBeam
                    size={120}
                    duration={8}
                    borderWidth={1.25}
                    colorFrom={accent}
                    colorTo="#FACC15"
                  />
                )}

                {/* Top Row: Index + Icon + Score */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md"
                      style={{
                        borderColor: `${accent}55`,
                        backgroundColor: "rgba(11, 9, 7, 0.55)",
                      }}
                    >
                      <Icon
                        className="h-4.5 w-4.5"
                        style={{ color: accent }}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-mono text-xs font-bold text-white/75">
                      {num}
                    </span>
                  </div>

                  <span
                    className="rounded-md border border-white/15 bg-black/45 px-2.5 py-0.5 font-heading text-lg font-bold backdrop-blur-md"
                    style={{ color: isActive ? accent : "#FAF7F2" }}
                  >
                    {reading.score}%
                  </span>
                </div>

                {/* Middle / Bottom Content */}
                <div className="relative z-10 mt-6 flex flex-1 flex-col justify-end">
                  <span className="text-[11px] font-medium text-[#E5DDD0]/85">
                    {subtitle}
                  </span>
                  <h3 className="mt-1 font-heading text-xl font-bold text-[#FAF7F2]">
                    {title}
                  </h3>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 4 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.22,
                        }}
                        className="mt-4 space-y-3"
                      >
                        <p className="font-heading text-base leading-relaxed text-[#FAF7F2]">
                          {reading.summary}
                        </p>
                        <p className="text-xs leading-relaxed text-[#E5DDD0]/90 sm:text-sm">
                          {reading.details}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Thin Category Progress Line */}
                  <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${reading.score}%`,
                        backgroundColor: accent,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          },
        )}
      </div>
    </section>
  );
}
