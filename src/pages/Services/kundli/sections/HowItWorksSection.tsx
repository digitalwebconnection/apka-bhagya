import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Compass, FileText, MapPin, Sparkles } from "lucide-react";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";

const STEPS = [
  {
    step: "01",
    tag: "Input",
    icon: Calendar,
    title: "Enter Birth Details",
    desc: "Share your name, birth date, approximate or exact time, and birth city.",
  },
  {
    step: "02",
    tag: "Compute",
    icon: Compass,
    title: "Generate Charts & Tables",
    desc: "View your Lagna, Navamsa, KP cusps, Ashtakvarga bindus, and 16+ divisional charts.",
  },
  {
    step: "03",
    tag: "Decode",
    icon: FileText,
    title: "Read in Plain Words",
    desc: "Explore your Panchang, Avakhada, and Vimshottari Dasha timelines without clutter.",
  },
];

function StepPreview({ step, isNight }: { step: string; isNight: boolean }) {
  const frameClass = isNight
    ? "border-white/10 bg-black/40 shadow-inner"
    : "border-(--tone-border) bg-(--tone-bg)/90";
  const chipClass = isNight
    ? "border-white/10 bg-white/[0.04] text-[#E5DDD0]"
    : "border-(--tone-border) bg-(--tone-surface) text-(--tone-text)";
  const accentText = isNight ? "text-gold" : "text-brown";
  const accentFill = isNight ? "fill-gold" : "fill-brown";
  const accentPill = isNight
    ? "border-gold/35 bg-gold/12 text-gold"
    : "border-brown/25 bg-brown/10 text-brown";

  if (step === "01") {
    return (
      <div
        aria-hidden="true"
        className={`relative flex h-32 w-full flex-col justify-between overflow-hidden rounded-xl border p-3 ${frameClass}`}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold tracking-wider uppercase ${accentText}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isNight ? "bg-gold shadow-[0_0_6px_#FACC15]" : "bg-brown"
                }`}
            />
            Janma Input
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[9px] font-semibold tabular-nums ${isNight ? "bg-gold/10 text-gold/90" : "bg-brown/10 text-brown"
              }`}
          >
            IST +05:30
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[10px] tabular-nums">
          <div
            className={`flex items-center justify-between rounded-lg border px-2 py-1 ${chipClass}`}
          >
            <span>15 / 08 / 1995</span>
            <Calendar className={`h-2.5 w-2.5 ${accentText}`} />
          </div>
          <div
            className={`flex items-center justify-between rounded-lg border px-2 py-1 ${chipClass}`}
          >
            <span>10 : 30 AM</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex flex-1 items-center gap-1.5 truncate rounded-lg border px-2 py-1 text-[10px] ${chipClass}`}
          >
            <MapPin className={`h-2.5 w-2.5 shrink-0 ${accentText}`} />
            <span className="truncate">New Delhi · 28.61°N</span>
          </div>
          <span className="shrink-0 rounded-lg bg-gold px-2.5 py-1 text-[10px] font-bold text-black shadow-[0_0_12px_rgba(250,204,21,0.35)]">
            Calculate →
          </span>
        </div>
      </div>
    );
  }

  if (step === "02") {
    return (
      <div
        aria-hidden="true"
        className={`relative flex h-32 w-full items-center justify-between gap-3 overflow-hidden rounded-xl border p-3 ${frameClass}`}
      >
        {/* Subtle radial glow behind Kundli */}
        <div className="pointer-events-none absolute top-1/2 left-12 h-24 w-24 -translate-y-1/2 rounded-full bg-gold/10 blur-xl" />

        <svg
          viewBox="0 0 100 100"
          className="relative z-10 h-24 w-24 shrink-0"
          fill="none"
        >
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="4"
            className={isNight ? "stroke-gold/50" : "stroke-brown/55"}
            strokeWidth="1.4"
          />
          <line
            x1="4"
            y1="4"
            x2="96"
            y2="96"
            className={isNight ? "stroke-gold/30" : "stroke-brown/30"}
            strokeWidth="1"
          />
          <line
            x1="96"
            y1="4"
            x2="4"
            y2="96"
            className={isNight ? "stroke-gold/30" : "stroke-brown/30"}
            strokeWidth="1"
          />
          <polygon
            points="50,4 96,50 50,96 4,50"
            className={isNight ? "stroke-gold/75" : "stroke-brown/75"}
            strokeWidth="1.4"
          />
          {/* Planetary glyphs */}
          <text
            x="50"
            y="26"
            textAnchor="middle"
            className={`${accentFill} text-[8px] font-bold`}
          >
            Ju · Mo
          </text>
          <text
            x="25"
            y="52"
            textAnchor="middle"
            className={
              isNight
                ? "fill-[#FAF7F2] text-[7.5px]"
                : "fill-brown text-[7.5px]"
            }
          >
            Su
          </text>
          <text
            x="75"
            y="52"
            textAnchor="middle"
            className={`${isNight ? "fill-amber-400" : "fill-amber-700"
              } text-[7.5px] font-semibold`}
          >
            Ve
          </text>
          <text
            x="50"
            y="78"
            textAnchor="middle"
            className={
              isNight
                ? "fill-[#FAF7F2] text-[7.5px]"
                : "fill-brown text-[7.5px]"
            }
          >
            Sa · Ma
          </text>
          <circle cx="50" cy="49" r="2.2" className={accentFill} />
        </svg>

        <div className="relative z-10 flex flex-1 flex-col gap-1.5">
          {[
            { name: "Lagna (D1)", val: "Karka" },
            { name: "Navamsa (D9)", val: "Simha" },
            { name: "KP & Bindus", val: "16+ Charts" },
          ].map((row) => (
            <div
              key={row.name}
              className={`flex items-center justify-between rounded-md border px-2 py-1 text-[10px] ${chipClass}`}
            >
              <span className="text-(--tone-body)">{row.name}</span>
              <span className={`font-semibold ${accentText}`}>{row.val}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-32 w-full flex-col justify-between overflow-hidden rounded-xl border p-3 ${frameClass}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className={`h-3 w-3 ${accentText}`} />
          <span className="text-[11px] font-semibold text-(--tone-text)">
            Guru Mahadasha
          </span>
        </div>
        <span
          className={`rounded-md border px-2 py-0.5 text-[9px] font-semibold uppercase ${accentPill}`}
        >
          Active
        </span>
      </div>

      {/* Segmented Dasha Timeline */}
      <div className="space-y-1">
        <div
          className={`relative flex h-3 w-full overflow-hidden rounded-full p-0.5 ${isNight ? "bg-white/10" : "bg-brown/15"
            }`}
        >
          <div className="h-full w-[32%] rounded-l-full bg-gold" />
          <div className="h-full w-[26%] bg-amber-500/85" />
          <div className="h-full w-[24%] bg-brown/90" />
          <div className="h-full w-[18%] rounded-r-full bg-emerald-500/85" />
        </div>
        <div className="flex items-center justify-between text-[9px] text-(--tone-body) tabular-nums">
          <span className={`font-semibold ${accentText}`}>Guru · 16y</span>
          <span>Shani · 19y</span>
          <span>Budha · 17y</span>
          <span>Ketu · 7y</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
        <div className={`truncate rounded-md border px-2 py-1 ${chipClass}`}>
          Nakshatra:{" "}
          <span className={`font-semibold ${accentText}`}>Rohini</span>
        </div>
        <div className={`truncate rounded-md border px-2 py-1 ${chipClass}`}>
          Yoga: <span className={`font-semibold ${accentText}`}>Siddha</span>
        </div>
      </div>
    </div>
  );
}

function CelestialParticlesBg({
  isNight,
  reducedMotion,
}: {
  isNight: boolean;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const COUNT = 56;
    const particles = Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -(0.00018 + Math.random() * 0.00032),
      size: 1.2 + Math.random() * 2.2,
      phase: (i / COUNT) * Math.PI * 2,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let time = 0;
    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.015;

      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx * (0.6 + p.z);
          p.y += p.vy * (0.6 + p.z);
          if (p.y < -0.04) p.y = 1.04;
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;
        }

        const px = p.x * width;
        const py = p.y * height;
        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.8 + p.phase);
        const radius = p.size * (0.65 + p.z * 0.65);
        const alpha = (isNight ? 0.55 : 0.45) * p.z * twinkle;

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = isNight
          ? `rgba(250, 204, 21, ${alpha.toFixed(3)})`
          : `rgba(124, 77, 43, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (p.z > 0.72) {
          ctx.beginPath();
          ctx.arc(px, py, radius * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = isNight
            ? `rgba(250, 204, 21, ${(alpha * 0.2).toFixed(3)})`
            : `rgba(217, 119, 6, ${(alpha * 0.16).toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    drawFrame();
    if (!reducedMotion) {
      const loop = () => {
        drawFrame();
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isNight, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full mask-[radial-gradient(ellipse_90%_85%_at_50%_50%,black_55%,transparent_100%)]"
    />
  );
}

export default function HowItWorksSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isNight } = useTheme();

  return (
    <Section surface="alt" className="relative overflow-hidden py-14 sm:py-14">
      {/* Animated 3D-projected floating celestial particles + ambient glow */}
      <CelestialParticlesBg
        isNight={isNight}
        reducedMotion={prefersReducedMotion}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 h-96 w-[85%] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${isNight
            ? "bg-radial from-gold/16 via-amber-500/6 to-transparent"
            : "bg-radial from-gold/22 via-amber-200/20 to-transparent"
          }`}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              How It Works
            </h2>
          </div>
          <p className="max-w-md text-sm text-(--tone-body)">
            Three quick steps from your birth details to a complete Vedic chart
            breakdown.
          </p>
        </div>

        <div className="relative pl-8 md:pl-0">
          {/* Desktop horizontal dashed yellow connector behind cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-[12%] left-[12%] z-0 hidden -translate-y-1/2 md:block"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.85,
                ease: "easeOut",
              }}
              className="relative h-px w-full origin-left border-t border-dashed border-gold/45"
            >
              {!prefersReducedMotion && (
                <motion.span
                  animate={{ left: ["0%", "100%"] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -top-1.25 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_12px_3px_rgba(250,204,21,0.85)]"
                />
              )}
            </motion.div>
          </div>

          {/* Mobile vertical dashed yellow connector on the left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-6 left-2.5 z-0 w-px md:hidden"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.85,
                ease: "easeOut",
              }}
              className="relative h-full w-px origin-top border-l border-dashed border-gold/45"
            >
              {!prefersReducedMotion && (
                <motion.span
                  animate={{ top: ["0%", "100%"] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute left-[-4.5px] h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_12px_3px_rgba(250,204,21,0.85)]"
                />
              )}
            </motion.div>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.step}
                  initial={
                    prefersReducedMotion ? undefined : { opacity: 0, y: 22 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.45,
                    delay: prefersReducedMotion ? 0 : idx * 0.15,
                    ease: "easeOut",
                  }}
                  className={`group relative h-full rounded-2xl p-[1.5px] transition-all duration-300 hover:-translate-y-1 ${isNight
                      ? "bg-linear-to-br from-gold/50 via-white/15 to-gold/25 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.9),0_0_28px_-6px_rgba(250,204,21,0.16)] hover:from-gold/80 hover:via-amber-300/40 hover:to-gold/45 hover:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.95),0_0_36px_-4px_rgba(250,204,21,0.3)]"
                      : "bg-linear-to-br from-brown/35 via-gold/55 to-brown/25 shadow-[0_18px_40px_-10px_rgba(28,21,16,0.18),0_6px_16px_-4px_rgba(124,77,43,0.12)] hover:from-brown/50 hover:via-gold/80 hover:to-brown/35 hover:shadow-[0_24px_48px_-10px_rgba(28,21,16,0.24),0_8px_24px_-4px_rgba(250,204,21,0.28)]"
                    }`}
                >
                  <div
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[14.5px] p-6 backdrop-blur-md ${isNight
                        ? "bg-[#120E0A]/90 ring-1 ring-inset ring-white/5"
                        : "bg-white/95 ring-1 ring-inset ring-brown/5"
                      }`}
                  >
                    {/* Large faded step number in top-right */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-4 right-5 font-heading text-4xl font-bold tracking-tight select-none sm:text-5xl ${isNight ? "text-white/[0.07]" : "text-brown/12"
                        }`}
                    >
                      {item.step}
                    </span>

                    <div className="space-y-4">
                      {/* Round icon in yellow-outlined circle */}
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${isNight
                            ? "border-gold/55 bg-gold/10 text-gold shadow-[0_0_20px_-6px_rgba(250,204,21,0.4)]"
                            : "border-brown/45 bg-brown/10 text-brown shadow-xs"
                          }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>

                      {/* Mini CSS/SVG visual preview */}
                      <StepPreview step={item.step} isNight={isNight} />

                      {/* Existing title and description */}
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-(--tone-text) sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-(--tone-body)">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
