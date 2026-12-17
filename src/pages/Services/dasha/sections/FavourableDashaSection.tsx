import { useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Eye,
  Flame,
  HeartHandshake,
  Scale,
  Sparkles,
} from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { FAVOURABLE_DASHA_CRITERIA } from "../data/dashaContent";

const FACTOR_ICONS = [Crown, Sparkles, Eye, HeartHandshake, Flame];

export default function FavourableDashaSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 160, damping: 20 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 160, damping: 20 });

  const activeItem =
    FAVOURABLE_DASHA_CRITERIA[activeIndex] ?? FAVOURABLE_DASHA_CRITERIA[0];
  const ActiveIcon = FACTOR_ICONS[activeIndex % FACTOR_ICONS.length] ?? Scale;

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(nx * 16);
    rotateX.set(-ny * 16);
  };

  const resetStageTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const stepFactor = (delta: number) => {
    const total = FAVOURABLE_DASHA_CRITERIA.length;
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  return (
    <Section surface="alt" className="relative overflow-hidden py-16 sm:py-14">
      {/* Open ambient radial aura — no boxes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="flex flex-col gap-4 border-b border-(--tone-border) pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">

              <h2 className="mt-2 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl">
                Is Your Dasha Favourable?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                A planet&apos;s reputation alone never decides a Dasha. Rotate
                through the five classical chart factors to see what tips the
                scale toward smooth or demanding results.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => stepFactor(-1)}
                aria-label="Previous chart factor"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-(--tone-border) text-(--tone-text) transition-colors hover:border-gold hover:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-14 text-center text-xs font-semibold text-(--tone-body) tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(FAVOURABLE_DASHA_CRITERIA.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => stepFactor(1)}
                aria-label="Next chart factor"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-(--tone-border) text-(--tone-text) transition-colors hover:border-gold hover:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </BlurFade>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Interactive 3D Orbital Dial (Zero Boxes) */}
          <div
            onPointerMove={handleStagePointerMove}
            onPointerLeave={resetStageTilt}
            style={{ perspective: "1200px" }}
            className="flex items-center justify-center py-4 lg:col-span-5"
          >
            <motion.div
              style={{
                rotateX: prefersReducedMotion ? 0 : smoothRotateX,
                rotateY: prefersReducedMotion ? 0 : smoothRotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative flex h-72 w-72 items-center justify-center sm:h-84 sm:w-84"
            >
              {/* Outer 3D Orbital Ring */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion ? undefined : { rotateZ: 360 }
                }
                transition={{
                  repeat: Infinity,
                  duration: 36,
                  ease: "linear",
                }}
                className="absolute inset-2 rounded-full border border-dashed border-gold/35"
              />

              {/* Inner 3D Tilted Ring */}
              <div
                aria-hidden="true"
                style={{ transform: "translateZ(18px)" }}
                className="absolute inset-12 rounded-full border border-(--tone-border)"
              />

              {/* Central Floating Core */}
              <div
                style={{ transform: "translateZ(42px)" }}
                className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-radial from-gold/25 via-gold/5 to-transparent text-center backdrop-blur-xs"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/20 text-gold">
                  <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="mt-2 text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                  Factor {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="mt-0.5 max-w-28 font-heading text-xs font-bold text-(--tone-text)">
                  {activeItem.factor}
                </span>
              </div>

              {/* 5 Orbiting Interactive Factor Nodes */}
              {FAVOURABLE_DASHA_CRITERIA.map((item, idx) => {
                const Icon = FACTOR_ICONS[idx % FACTOR_ICONS.length] ?? Scale;
                const isSelected = idx === activeIndex;
                const angleDeg = idx * (360 / FAVOURABLE_DASHA_CRITERIA.length) - 90;
                const angleRad = (angleDeg * Math.PI) / 180;
                const radiusPercent = 43;
                const left = `${50 + Math.cos(angleRad) * radiusPercent}%`;
                const top = `${50 + Math.sin(angleRad) * radiusPercent}%`;

                return (
                  <button
                    key={item.factor}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`${item.factor} (Factor ${idx + 1})`}
                    aria-pressed={isSelected}
                    style={{
                      left,
                      top,
                      transform: isSelected
                        ? "translate(-50%, -50%) translateZ(56px) scale(1.14)"
                        : "translate(-50%, -50%) translateZ(24px)",
                    }}
                    className={`absolute flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none ${isSelected
                        ? "border-gold bg-gold text-black shadow-[0_0_24px_rgba(245,196,81,0.45)]"
                        : "border-(--tone-border) bg-(--tone-surface)/90 text-(--tone-body) hover:border-gold/70 hover:text-(--tone-text)"
                      }`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                );
              })}
            </motion.div>
          </div>

          {/* Right: Open Box-Free Editorial Comparison */}
          <div className="lg:col-span-7">
            <div style={{ perspective: "900px" }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeItem.factor}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 12, rotateX: -8 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, rotateX: 0 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -12, rotateX: 8 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.25, ease: "easeOut" }
                  }
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-heading text-4xl font-bold text-gold/70 tabular-nums sm:text-5xl">
                      {String(activeIndex + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                      {activeItem.factor}
                    </h3>
                  </div>

                  {/* Animated Polarity Spectrum Line */}
                  <div
                    aria-hidden="true"
                    className="relative mt-5 h-0.5 w-full bg-linear-to-r from-emerald-500/70 via-gold/60 to-rose-500/70"
                  >
                    <span className="absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_12px_rgba(245,196,81,0.8)]" />
                  </div>

                  {/* Open Hairline-Divided Two-Column Stream (No Boxes) */}
                  <div className="mt-7 grid gap-8 sm:grid-cols-2 sm:gap-10">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Supportive / Good Dasha</span>
                      </div>
                      <p className="mt-3 text-base leading-relaxed text-(--tone-text)">
                        {activeItem.favourable}
                      </p>
                    </div>

                    <div className="border-t border-(--tone-border) pt-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-10">
                      <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-rose-700 uppercase dark:text-rose-400">
                        <AlertTriangle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Challenging Dasha</span>
                      </div>
                      <p className="mt-3 text-base leading-relaxed text-(--tone-text)">
                        {activeItem.challenging}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Open Hairline Factor Index Strip */}
            <nav
              aria-label="Chart judgement factors"
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-(--tone-border) pt-6"
            >
              {FAVOURABLE_DASHA_CRITERIA.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.factor}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-current={isSelected ? "step" : undefined}
                    className={`relative cursor-pointer pb-1.5 text-left text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none ${isSelected
                        ? "text-(--tone-text)"
                        : "text-(--tone-body) hover:text-(--tone-text)"
                      }`}
                  >
                    <span className="mr-1.5 text-gold tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item.factor}</span>
                    {isSelected && (
                      <motion.span
                        layoutId="favourable-factor-underline"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 400, damping: 30 }
                        }
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </Section>
  );
}
