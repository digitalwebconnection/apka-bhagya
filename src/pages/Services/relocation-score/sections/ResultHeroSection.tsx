import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Lightbulb, MapPin, Moon, Sparkles, Star, Sun } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import {
  GeoGlobe,
  type GeoGlobeHandle,
  type GlobeConnection,
  type GlobeLocation,
  type GlobeTone,
} from "../../../../components/ui/geo-globe";
import NumberTicker from "../../../../components/ui/NumberTicker";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { MATCHING_CITIES } from "../../kundli-match/data/cities";
import type { RelocationResult } from "../types/result";

const GLOBAL_CITY_COORDS: Record<string, { label: string; lat: number; lon: number }> = {
  london: { label: "London", lat: 51.51, lon: -0.13 },
  "new york": { label: "New York", lat: 40.71, lon: -74.01 },
  singapore: { label: "Singapore", lat: 1.35, lon: 103.82 },
  tokyo: { label: "Tokyo", lat: 35.68, lon: 139.69 },
  dubai: { label: "Dubai", lat: 25.2, lon: 55.27 },
  sydney: { label: "Sydney", lat: -33.87, lon: 151.21 },
  toronto: { label: "Toronto", lat: 43.65, lon: -79.38 },
  "san francisco": { label: "San Francisco", lat: 37.77, lon: -122.42 },
  berlin: { label: "Berlin", lat: 52.52, lon: 13.4 },
  paris: { label: "Paris", lat: 48.86, lon: 2.35 },
  melbourne: { label: "Melbourne", lat: -37.81, lon: 144.96 },
  bengaluru: { label: "Bengaluru", lat: 12.97, lon: 77.59 },
  bangalore: { label: "Bengaluru", lat: 12.97, lon: 77.59 },
  mumbai: { label: "Mumbai", lat: 19.08, lon: 72.88 },
  delhi: { label: "New Delhi", lat: 28.61, lon: 77.21 },
  "new delhi": { label: "New Delhi", lat: 28.61, lon: 77.21 },
  pune: { label: "Pune", lat: 18.52, lon: 73.86 },
  hyderabad: { label: "Hyderabad", lat: 17.39, lon: 78.49 },
  chennai: { label: "Chennai", lat: 13.08, lon: 80.27 },
};

const SIGN_GLYPHS: Record<string, string> = {
  Aries: "♈\uFE0E",
  Taurus: "♉\uFE0E",
  Gemini: "♊\uFE0E",
  Cancer: "♋\uFE0E",
  Leo: "♌\uFE0E",
  Virgo: "♍\uFE0E",
  Libra: "♎\uFE0E",
  Scorpio: "♏\uFE0E",
  Sagittarius: "♐\uFE0E",
  Capricorn: "♑\uFE0E",
  Aquarius: "♒\uFE0E",
  Pisces: "♓\uFE0E",
};

function resolveCity(query: string): { label: string; lat: number; lon: number } | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  for (const [key, coords] of Object.entries(GLOBAL_CITY_COORDS)) {
    if (q.includes(key)) return coords;
  }

  const matched = MATCHING_CITIES.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      c.displayName.toLowerCase().includes(q),
  );
  if (matched) {
    return { label: matched.name, lat: matched.lat, lon: matched.lon };
  }
  return null;
}

function CircularScoreGauge({ value }: { value: number }) {
  const reduced = Boolean(useReducedMotion());
  const r = 74;
  const circumference = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, value / 100));

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label="Overall relocation score"
      className="relative mx-auto flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48"
    >
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="relocRingGrad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle
          cx="90"
          cy="90"
          r={r}
          stroke="currentColor"
          className="text-gold/15"
          strokeWidth="14"
        />
        <motion.circle
          cx="90"
          cy="90"
          r={r}
          stroke="url(#relocRingGrad)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduced ? circumference * (1 - progress) : circumference }}
          animate={{ strokeDashoffset: circumference * (1 - progress) }}
          transition={{ duration: reduced ? 0 : 1.25, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline font-heading font-bold text-(--tone-text)">
          <NumberTicker value={value} decimalPlaces={1} className="text-4xl sm:text-[2.6rem]" />
          <span className="text-xl">%</span>
        </div>
        <span className="mt-0.5 text-xs font-medium text-(--tone-body)">Relocation Score</span>
      </div>
    </div>
  );
}

export default function ResultHeroSection({ result }: { result: RelocationResult }) {
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());
  const globeRef = useRef<GeoGlobeHandle>(null);
  const { person } = result;

  const tone: GlobeTone =
    result.verdictTone === "strong"
      ? "success"
      : result.verdictTone === "good"
        ? "accent"
        : "warning";

  const { locations, initialConnections, defaultCenter, focusId } = useMemo(() => {
    const originLat = person.lat ?? 19.08;
    const originLon = person.lon ?? 72.88;
    const originLabel = person.placeLabel.split(",")[0]?.trim() || "Birth City";

    const origin: GlobeLocation = {
      id: "origin",
      label: originLabel,
      lat: originLat,
      lon: originLon,
    };

    const locs: GlobeLocation[] = [origin];
    const conns: GlobeConnection[] = [];

    const destCoords = result.destination ? resolveCity(result.destination) : null;
    if (destCoords) {
      const destLoc: GlobeLocation = {
        id: "destination",
        label: destCoords.label,
        lat: destCoords.lat,
        lon: destCoords.lon,
      };
      locs.push(destLoc);
      conns.push({
        id: `reloc-main-${destCoords.label}`,
        from: origin.id,
        to: destLoc.id,
        tone,
      });
    } else {
      // No specific destination entered: show only the user's top recommended cities
      const recNames = result.favourablePlaces
        .flatMap((p) => p.cities.split("·").map((s) => s.trim()))
        .slice(0, 4);

      recNames.forEach((cityName, idx) => {
        const coords = resolveCity(cityName);
        if (!coords) return;
        if (locs.some((l) => l.label.toLowerCase() === coords.label.toLowerCase())) return;
        const id = `rec-${idx}`;
        locs.push({ id, label: coords.label, lat: coords.lat, lon: coords.lon });
        conns.push({
          id: `reloc-rec-${idx}`,
          from: origin.id,
          to: id,
          tone,
        });
      });
    }

    const target = locs[1] ?? origin;
    return {
      locations: locs,
      initialConnections: conns,
      defaultCenter: { lat: target.lat, lon: target.lon },
      focusId: target.id,
    };
  }, [person.lat, person.lon, person.placeLabel, result.destination, result.favourablePlaces, tone]);

  const [pulseCount, setPulseCount] = useState(0);

  // Periodically replay the user's relocation arc(s) so the motion stays alive
  useEffect(() => {
    if (reduced || initialConnections.length === 0) return;
    const timer = window.setInterval(() => {
      setPulseCount((n) => {
        const next = n + 1;
        for (const conn of initialConnections) {
          globeRef.current?.push({
            ...conn,
            id: `${conn.id}-pulse-${next}`,
          });
        }
        return next;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [reduced, initialConnections]);

  void pulseCount;

  return (
    <Section
      surface="base"
      className="relative overflow-hidden rounded-b-4xl py-10 sm:rounded-b-[2.75rem] sm:py-14 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(135deg, #0B0907 0%, #14100C 52%, #1E160D 100%)"
            : "linear-gradient(135deg, #FFFDF8 0%, #FEF6E2 52%, #FDEBC0 100%)",
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full sm:h-36"
      >
        <path
          d="M0,140 C320,200 620,90 960,150 C1180,190 1340,120 1440,95 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(250,204,21,0.18)"}
        />
        <path
          d="M0,170 C360,125 720,205 1080,155 C1260,130 1360,160 1440,145 L1440,200 L0,200 Z"
          fill={isNight ? "rgba(217,119,6,0.06)" : "rgba(255,255,255,0.55)"}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[54fr_46fr] lg:gap-8">
          {/* LEFT: Open Box-Free Editorial Report Summary */}
          <div className="min-w-0">
            <BlurFade>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
                  <Compass className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                  <span>Relocation Report</span>
                  <span className="h-px w-10 bg-amber-500/45" aria-hidden="true" />
                </div>

              </div>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h1 className="mt-4 font-heading text-4xl leading-[1.06] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.15rem]">
                {person.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-(--tone-body) sm:text-sm">
                <span>{person.birthLabel}</span>
                {person.placeLabel && (
                  <>
                    <span className="text-gold" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-(--tone-text)">
                      <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                      <span>{person.placeLabel.split(",")[0]}</span>
                      {result.destination && (
                        <>
                          <ArrowRight className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                          <span className="font-bold text-[#EA580C] dark:text-gold">
                            {result.destination}
                          </span>
                        </>
                      )}
                    </span>
                  </>
                )}
              </div>
            </BlurFade>

            {/* Centerpiece Score Gauge + Verdict */}
            <BlurFade delay={0.12}>
              <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
                <div className="relative shrink-0">
                  {/* Faint rotating celestial ring around gauge */}
                  <motion.div
                    aria-hidden="true"
                    animate={reduced ? undefined : { rotate: 360 }}
                    transition={reduced ? undefined : { duration: 40, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-amber-500/35"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-radial from-gold/30 via-amber-400/12 to-transparent blur-2xl"
                  />
                  <div className="relative">
                    <CircularScoreGauge value={result.overall} />
                  </div>
                </div>

                <div className="min-w-0 text-center sm:text-left">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-[#FDE68A] via-[#FACC15] to-[#F59E0B] px-4 py-1.5 text-xs font-bold text-ink-light shadow-[0_8px_22px_-4px_rgba(250,204,21,0.55)]">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {result.verdict}
                  </span>

                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-(--tone-body)">
                    {result.overall >= 82
                      ? "Strong planetary alignment supports career momentum, domestic peace, and smooth settlement."
                      : result.overall >= 72
                        ? "Supportive planetary lines indicate steady growth and comfortable adaptation in your new city."
                        : "Balanced potential with specific Dasha timing and simple remedies to smooth the transition."}
                  </p>

                  <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-(--tone-text) sm:justify-start">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span className="text-(--tone-body)">Best Place:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {result.bestPlace.city}
                    </span>
                    <span className="text-(--tone-body)/60" aria-hidden="true">·</span>
                    <span className="font-bold text-[#EA580C] dark:text-gold">
                      {result.bestPlace.score}% Match
                    </span>
                  </div>
                </div>
              </div>
            </BlurFade>

            {/* Open 3-Column Planetary Anchors Strip (No Boxes) */}
            <BlurFade delay={0.16}>
              <div className="mt-8 border-t border-amber-500/25 pt-6">
                <div className="mb-4 text-[11px] font-bold tracking-[0.18em] text-brown uppercase dark:text-gold">
                  Natal Planetary Anchors
                </div>

                <div className="grid grid-cols-3 gap-4 divide-x divide-amber-500/20">
                  {[
                    { label: "Lagna", sign: person.lagna, Icon: Sun },
                    { label: "Moon", sign: person.moon, Icon: Moon },
                    { label: "Mercury", sign: person.mercury, Icon: Sparkles },
                  ].map(({ label, sign, Icon }, idx) => (
                    <div
                      key={label}
                      className={`flex flex-col items-start ${idx > 0 ? "pl-4" : ""}`}
                    >
                      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-(--tone-body) uppercase">
                        <Icon className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                        <span>{label}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
                        <span className="text-amber-600 dark:text-gold" aria-hidden="true">
                          {SIGN_GLYPHS[sign] ?? ""}
                        </span>
                        <span className="truncate">{sign}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </BlurFade>

            {/* Bottom Open Editorial Insight Line */}
            <BlurFade delay={0.2}>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/20 text-amber-700 dark:text-gold">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-xs italic text-(--tone-body) sm:text-sm">
                  Your <span className="font-semibold text-(--tone-text)">{person.lagna}</span> Lagna &amp;{" "}
                  <span className="font-semibold text-(--tone-text)">{person.moon}</span> Moon guide how you thrive in{" "}
                  {result.destination ? result.destination.split(",")[0] : "a new city"}.
                </p>
              </div>
            </BlurFade>
          </div>

          {/* RIGHT: Interactive GeoGlobe showing ONLY the user's birth & relocation cities */}
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.65, delay: 0.14, ease: "easeOut" }}
            className="relative flex min-w-0 items-center justify-center"
          >
            <GeoGlobe
              ref={globeRef}
              locations={locations}
              connections={initialConnections}
              defaultValue={focusId}
              defaultCenter={defaultCenter}
              autoRotate
              coastline
              density="regular"
              label="Relocation route from your birth place to your destination"
              className="mx-auto max-w-140"
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
