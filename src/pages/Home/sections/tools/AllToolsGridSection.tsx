import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  ASTROLOGY_SERVICES,
  type AstrologyService,
} from "../../../../data/services";
import { useTheme } from "../../../../hooks/useTheme";
import Section from "../../../../components/ui/Section";

interface ConstellationEdge {
  id: string;
  from: AstrologyService;
  to: AstrologyService;
}

export default function AllToolsGridSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const edges = useMemo<ConstellationEdge[]>(() => {
    const bySlug = new Map(ASTROLOGY_SERVICES.map((s) => [s.slug, s]));
    const seen = new Set<string>();
    const list: ConstellationEdge[] = [];

    for (const service of ASTROLOGY_SERVICES) {
      for (const targetSlug of service.related) {
        const target = bySlug.get(targetSlug);
        if (!target) continue;
        const key = [service.slug, target.slug].sort().join("--");
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ id: key, from: service, to: target });
      }
    }
    return list;
  }, []);

  const activeTool = useMemo(
    () => ASTROLOGY_SERVICES.find((s) => s.slug === activeSlug) ?? null,
    [activeSlug],
  );

  const relatedSet = useMemo(
    () => new Set(activeTool?.related ?? []),
    [activeTool],
  );

  const inactiveStroke = isNight ? "var(--color-gold)" : "var(--color-brown)";
  const activeStroke = isNight ? "var(--color-gold)" : "var(--color-brown)";

  // Clamp floating card coordinates so it stays inside the constellation bounds
  const floatingCardStyle = useMemo(() => {
    if (!activeTool) return undefined;
    const { x, y } = activeTool.constellationPos;
    const clampedX = Math.min(Math.max(x, 18), 82);
    const placeAbove = y > 55;
    return {
      left: `${clampedX}%`,
      top: placeAbove ? `${y - 11}%` : `${y + 13}%`,
      transform: placeAbove ? "translate(-50%, -100%)" : "translate(-50%, 0%)",
    };
  }, [activeTool]);

  return (
    <Section
      surface="alt"
      className="relative overflow-hidden border-b border-(--tone-border) py-20 sm:py-14"
    >
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-120 w-180 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/8 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-5xl">
            Navigate the Constellation
          </h2>
          <p className="mt-3 text-base text-(--tone-body)">
            Hover or focus any star to see connected Vedic tools and launch it
            directly.
          </p>
        </div>

        {/* Interactive Constellation Map (Desktop & Tablet >= 768px) */}
        <div
          onMouseLeave={() => setActiveSlug(null)}
          className="relative mt-12 hidden h-105 w-full md:block"
        >
          {/* SVG Layer: Constellation Relationship Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {edges.map(({ id, from, to }) => {
              const isConnected =
                activeSlug !== null &&
                (from.slug === activeSlug || to.slug === activeSlug);

              return (
                <g key={id}>
                  {/* Base dashed relationship line */}
                  <line
                    x1={from.constellationPos.x}
                    y1={from.constellationPos.y}
                    x2={to.constellationPos.x}
                    y2={to.constellationPos.y}
                    stroke={inactiveStroke}
                    strokeWidth="0.3"
                    strokeDasharray="1.1 1.1"
                    strokeOpacity={
                      activeSlug === null
                        ? isNight
                          ? 0.3
                          : 0.35
                        : isConnected
                          ? 0.15
                          : 0.12
                    }
                  />

                  {/* Animated solid line drawing in when connected node is active */}
                  {isConnected && (
                    <motion.line
                      key={`${id}-${activeSlug}`}
                      x1={from.constellationPos.x}
                      y1={from.constellationPos.y}
                      x2={to.constellationPos.x}
                      y2={to.constellationPos.y}
                      stroke={activeStroke}
                      strokeWidth="0.55"
                      strokeLinecap="round"
                      initial={
                        prefersReducedMotion
                          ? { pathLength: 1, opacity: 1 }
                          : { pathLength: 0, opacity: 0.4 }
                      }
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.4,
                        ease: "easeOut",
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* 9 Interactive Star Link Nodes */}
          {ASTROLOGY_SERVICES.map((tool, idx) => {
            const Icon = tool.icon;
            const isActive = activeSlug === tool.slug;
            const isRelated = relatedSet.has(tool.slug);
            const isDimmed = activeSlug !== null && !isActive && !isRelated;

            return (
              <motion.div
                key={tool.slug}
                style={{
                  left: `${tool.constellationPos.x}%`,
                  top: `${tool.constellationPos.y}%`,
                }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: [0, -3.5, 0, 2.5, 0],
                        x: [0, 1.5, 0, -1.5, 0],
                      }
                }
                transition={{
                  duration: 5.5 + (idx % 3) * 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: idx * 0.25,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${
                  isActive ? "z-30" : isRelated ? "z-20" : "z-10"
                } ${isDimmed ? "opacity-40" : "opacity-100"}`}
              >
                <Link
                  to={tool.path}
                  aria-label={`${tool.name}: ${tool.description}`}
                  onMouseEnter={() => setActiveSlug(tool.slug)}
                  onFocus={() => setActiveSlug(tool.slug)}
                  onTouchStart={() => setActiveSlug(tool.slug)}
                  className="group flex flex-col items-center rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <div className="relative flex items-center justify-center">
                    {isActive && !prefersReducedMotion && (
                      <motion.span
                        layoutId="constellationStarHalo"
                        aria-hidden="true"
                        animate={{
                          scale: [1, 1.38, 1],
                          opacity: [0.6, 0.2, 0.6],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -inset-2.5 rounded-full bg-gold/45 in-data-[mode='day']:bg-brown/20"
                      />
                    )}

                    <span
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-200 ${
                        isActive
                          ? 'scale-120 border-gold bg-gold text-black shadow-[0_0_24px_rgba(247,206,20,0.55)] in-data-[mode="day"]:border-brown'
                          : isRelated
                            ? 'scale-105 border-gold/80 bg-(--tone-card) text-(--tone-text) shadow-sm in-data-[mode="day"]:border-brown/70'
                            : 'border-brown/35 bg-(--tone-card) text-(--tone-text) shadow-sm group-hover:scale-110 group-hover:border-gold in-data-[mode="night"]:border-(--tone-border)'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <span
                    className={`mt-2.5 whitespace-nowrap text-sm transition-colors ${
                      isActive
                        ? 'font-bold text-gold in-data-[mode="day"]:text-brown'
                        : "font-semibold text-(--tone-text)"
                    }`}
                  >
                    {tool.name}
                  </span>
                </Link>
              </motion.div>
            );
          })}

          {/* Floating Info Card near active node */}
          <AnimatePresence>
            {activeTool && floatingCardStyle && (
              <motion.div
                key={activeTool.slug}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 6, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, scale: 0.96 }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                style={floatingCardStyle}
                className="pointer-events-auto absolute z-40 w-72 rounded-2xl border border-(--tone-border) bg-(--tone-card)/95 p-4 shadow-xl backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                    {activeTool.name}
                  </h3>
                  <span className="rounded-md border border-(--tone-border) bg-(--tone-brown-soft) px-2 py-0.5 text-[10px] font-semibold text-(--tone-text)">
                    {activeTool.tag}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-(--tone-body)">
                  {activeTool.description}
                </p>
                <Link
                  to={activeTool.path}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-black transition-transform duration-150 hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <span>Try now</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile 2-Column Tool Grid (< 768px, zero hover dependence) */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 md:hidden">
          {ASTROLOGY_SERVICES.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.slug}
                to={tool.path}
                aria-label={`${tool.name}: ${tool.description}`}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-(--tone-border) bg-(--tone-card) p-4 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brown/35 text-(--tone-text) in-data-[mode='night']:border-gold/50 in-data-[mode='night']:text-gold">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-heading text-base font-bold text-(--tone-text)">
                    {tool.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-(--tone-body)">
                    {tool.description}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-gold in-data-[mode='day']:text-brown">
                  <span>Try now</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
