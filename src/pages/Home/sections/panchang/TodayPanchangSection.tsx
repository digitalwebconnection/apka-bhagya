import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  LocateFixed,
  MapPin,
  Sunrise,
  Sunset,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import Section from "../../../../components/ui/Section";
import {
  computePanchang,
  PRESET_CITIES,
  type CityLocation,
  type WindowStatus,
} from "./panchangUtils";

type FocusMoment = "now" | "abhijit" | "rahu" | "nextMuhurat" | "nextKaal";

/** Quadratic Bezier along wide observatory arc: P0=(40,188), P1=(500,-20), P2=(960,188) */
function horizonPoint(t: number): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, t));
  const u = 1 - clamped;
  const x = u * u * 40 + 2 * u * clamped * 500 + clamped * clamped * 960;
  const y = u * u * 188 + 2 * u * clamped * -20 + clamped * clamped * 188;
  return { x, y };
}

function buildArcPath(startT: number, endT: number, steps = 28): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = startT + ((endT - startT) * i) / steps;
    const { x, y } = horizonPoint(t);
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

function buildWindowBeamPath(startT: number, endT: number, steps = 12): string {
  const { x: startX } = horizonPoint(startT);
  const { x: endX } = horizonPoint(endT);
  return `${buildArcPath(startT, endT, steps)} L ${endX.toFixed(1)} 188 L ${startX.toFixed(1)} 188 Z`;
}

function buildAreaPath(endT: number, steps = 28): string {
  const { x: endX } = horizonPoint(endT);
  return `${buildArcPath(0, endT, steps)} L ${endX.toFixed(1)} 188 L 40 188 Z`;
}

const CONSTELLATION_STARS = [
  { x: 115, y: 58, s: 3.5 },
  { x: 162, y: 36, s: 5 },
  { x: 215, y: 52, s: 3 },
  { x: 258, y: 28, s: 4 },
  { x: 745, y: 34, s: 4.5 },
  { x: 798, y: 56, s: 3.5 },
  { x: 848, y: 26, s: 5 },
  { x: 892, y: 54, s: 3 },
];

function StarDiamond({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <polygon
      points={`${x},${y - s} ${x + s * 0.3},${y - s * 0.3} ${x + s},${y} ${x + s * 0.3},${y + s * 0.3} ${x},${y + s} ${x - s * 0.3},${y + s * 0.3} ${x - s},${y} ${x - s * 0.3},${y - s * 0.3}`}
      fill={fill}
    />
  );
}

function StatusLabel({
  status,
  isNight,
  variant,
}: {
  status: WindowStatus;
  isNight: boolean;
  variant: "auspicious" | "caution";
}) {
  if (status === "Active Now") {
    const color =
      variant === "caution"
        ? isNight
          ? "text-rose-400"
          : "text-rose-600"
        : isNight
          ? "text-emerald-400"
          : "text-emerald-600";
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase ${color}`}
      >
        <span className="h-1.5 w-1.5 animate-pulse bg-current" />
        Active Now
      </span>
    );
  }

  return (
    <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--tone-body)]">
      {status}
    </span>
  );
}

export default function TodayPanchangSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId();

  const [location, setLocation] = useState<CityLocation>(PRESET_CITIES[0]);
  const [locating, setLocating] = useState(false);
  const [focusMoment, setFocusMoment] = useState<FocusMoment>("now");
  const [now, setNow] = useState(() => new Date());
  const [sunOverride, setSunOverride] = useState<{
    sunrise: Date;
    sunset: Date;
  } | null>(null);
  const [dataSource, setDataSource] = useState<"ephemeris" | "live-api">(
    "ephemeris",
  );

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-detect user's current city on initial mount (graceful fallback to New Delhi)
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);

    fetch("https://get.geojs.io/v1/ip/geo.json", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const lat = Number(data.latitude);
        const lon = Number(data.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon) && data.city) {
          setLocation({
            id: "detected",
            name: String(data.city),
            region: String(data.country || ""),
            lat: Number(lat.toFixed(2)),
            lon: Number(lon.toFixed(2)),
            timeZone:
              typeof data.timezone === "string" && data.timezone
                ? data.timezone
                : Intl.DateTimeFormat().resolvedOptions().timeZone,
          });
        }
      })
      .catch(() => {
        // Silent fallback to default city
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // Fetch live Sunrise & Sunset from sunrise-sunset.org for real-world today
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);

    fetch(
      `https://api.sunrise-sunset.org/json?lat=${location.lat}&lng=${location.lon}&date=today&formatted=0`,
      { signal: controller.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.status === "OK" && data.results?.sunrise && data.results?.sunset) {
          const sr = new Date(data.results.sunrise);
          const ss = new Date(data.results.sunset);
          if (!Number.isNaN(sr.getTime()) && !Number.isNaN(ss.getTime())) {
            setSunOverride({ sunrise: sr, sunset: ss });
            setDataSource("live-api");

            // If user's system clock date differs from real-world today, align `now` to the true date
            setNow((prev) => {
              const prevDay = new Intl.DateTimeFormat("en-CA", {
                timeZone: location.timeZone,
              }).format(prev);
              const apiDay = new Intl.DateTimeFormat("en-CA", {
                timeZone: location.timeZone,
              }).format(sr);
              if (prevDay !== apiDay) {
                const synced = new Date(sr);
                synced.setHours(
                  prev.getHours(),
                  prev.getMinutes(),
                  prev.getSeconds(),
                  0,
                );
                return synced;
              }
              return prev;
            });
          }
        }
      })
      .catch(() => {
        setSunOverride(null);
        setDataSource("ephemeris");
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [location.lat, location.lon, location.timeZone]);

  const panchang = useMemo(
    () => computePanchang(now, location, sunOverride),
    [now, location, sunOverride],
  );

  const handleUseMyLocation = () => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          id: "custom",
          name: "My Location",
          region: "GPS",
          lat: Number(pos.coords.latitude.toFixed(2)),
          lon: Number(pos.coords.longitude.toFixed(2)),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 6000 },
    );
  };

  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";
  const nextMWindow = panchang.nextMuhurat.arcWindow;
  const nextKWindow = panchang.nextKaal.arcWindow;

  const activeT =
    focusMoment === "abhijit"
      ? (panchang.abhijitWindow.start + panchang.abhijitWindow.end) / 2
      : focusMoment === "rahu"
        ? (panchang.rahuWindow.start + panchang.rahuWindow.end) / 2
        : focusMoment === "nextMuhurat" && nextMWindow
          ? (nextMWindow.start + nextMWindow.end) / 2
          : focusMoment === "nextKaal" && nextKWindow
            ? (nextKWindow.start + nextKWindow.end) / 2
            : panchang.isDaytime
              ? panchang.sunProgress
              : 0.5;

  const markerPos = horizonPoint(activeT);
  const elapsedT = panchang.isDaytime ? panchang.sunProgress : 1;
  const elapsedPath = buildArcPath(0, elapsedT, 32);
  const elapsedArea = buildAreaPath(elapsedT, 32);
  const abhijitPath = buildArcPath(
    panchang.abhijitWindow.start,
    panchang.abhijitWindow.end,
    12,
  );
  const abhijitBeam = buildWindowBeamPath(
    panchang.abhijitWindow.start,
    panchang.abhijitWindow.end,
    12,
  );
  const rahuPath = buildArcPath(
    panchang.rahuWindow.start,
    panchang.rahuWindow.end,
    12,
  );
  const rahuBeam = buildWindowBeamPath(
    panchang.rahuWindow.start,
    panchang.rahuWindow.end,
    12,
  );
  const nextMPath = nextMWindow
    ? buildArcPath(nextMWindow.start, nextMWindow.end, 10)
    : null;
  const nextMBeam = nextMWindow
    ? buildWindowBeamPath(nextMWindow.start, nextMWindow.end, 10)
    : null;
  const nextKPath = nextKWindow
    ? buildArcPath(nextKWindow.start, nextKWindow.end, 10)
    : null;
  const nextKBeam = nextKWindow
    ? buildWindowBeamPath(nextKWindow.start, nextKWindow.end, 10)
    : null;

  const abhijitMid = horizonPoint(
    (panchang.abhijitWindow.start + panchang.abhijitWindow.end) / 2,
  );
  const rahuMid = horizonPoint(
    (panchang.rahuWindow.start + panchang.rahuWindow.end) / 2,
  );
  const nextMMid = nextMWindow
    ? horizonPoint((nextMWindow.start + nextMWindow.end) / 2)
    : null;
  const nextKMid = nextKWindow
    ? horizonPoint((nextKWindow.start + nextKWindow.end) / 2)
    : null;

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-b border-[var(--tone-border)] py-20 sm:py-24"
    >
      {/* Atmospheric sky wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(ellipse 80% 55% at 50% 42%, rgba(250, 204, 21, 0.09) 0%, transparent 72%)"
            : "radial-gradient(ellipse 80% 55% at 50% 42%, rgba(250, 204, 21, 0.2) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Top Masthead */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--tone-border)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className={`text-xs font-bold tracking-[0.22em] uppercase ${goldText}`}>
              Vedic Observatory · {panchang.weekday}
            </p>
            <h2 className="mt-2.5 font-heading text-3xl font-bold tracking-tight text-[var(--tone-text)] sm:text-5xl">
              {panchang.tithiName}
              <span className="mx-3 font-normal text-[var(--tone-border)]">/</span>
              <span className={goldText}>{panchang.nakshatra}</span>
            </h2>
            <p className="mt-2 text-sm text-[var(--tone-body)]">
              {panchang.paksha} · {panchang.vara.vedic} · {panchang.illumination}%
              Lunar Illumination
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="inline-flex items-center gap-1.5 border-b border-[var(--tone-border)] pb-1.5 text-xs focus-within:border-[#FACC15]">
              <MapPin className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
              <label htmlFor={`${baseId}-city`} className="sr-only">
                Select city for Panchang calculations
              </label>
              <select
                id={`${baseId}-city`}
                value={location.id}
                onChange={(e) => {
                  const found = PRESET_CITIES.find((c) => c.id === e.target.value);
                  if (found) setLocation(found);
                }}
                className="cursor-pointer bg-transparent font-semibold text-[var(--tone-text)] focus:outline-none"
              >
                {(location.id === "custom" || location.id === "detected") && (
                  <option value={location.id} className="bg-[var(--tone-card)]">
                    {location.name}
                  </option>
                )}
                {PRESET_CITIES.map((city) => (
                  <option
                    key={city.id}
                    value={city.id}
                    className="bg-[var(--tone-card)] text-[var(--tone-text)]"
                  >
                    {city.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locating}
                title="Use my current coordinates"
                aria-label="Use my current location"
                className={`ml-1 p-1 transition-opacity hover:opacity-75 ${goldText}`}
              >
                <LocateFixed
                  className={`h-3.5 w-3.5 ${locating ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <Link
              to={PATHS.services.dailyTithi}
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FACC15] px-6 py-3 text-sm font-semibold text-[#1C1917] shadow-[0_10px_28px_-6px_rgba(250,204,21,0.45)] transition-all hover:bg-[#EAB308]"
            >
              <span>Open Full Panchang</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Graphical Celestial Horizon Panorama (SVG Illustration) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6 }}
          className="relative py-8 sm:py-10"
        >
          <svg
            viewBox="0 0 1000 220"
            className="w-full overflow-visible"
            role="img"
            aria-label={`Graphical solar horizon panorama from sunrise at ${panchang.sunrise} to sunset at ${panchang.sunset}`}
          >
            <defs>
              <linearGradient id={`${baseId}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="#FACC15"
                  stopOpacity={isNight ? "0.18" : "0.26"}
                />
                <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
              </linearGradient>

              <linearGradient id={`${baseId}-abhijit`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
              </linearGradient>

              <linearGradient id={`${baseId}-rahu`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.02" />
              </linearGradient>

              <radialGradient id={`${baseId}-sun-glow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FACC15" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Constellation asterism lines & 4-point stars */}
            <g opacity={isNight ? "0.65" : "0.55"}>
              <polyline
                points="115,58 162,36 215,52 258,28"
                fill="none"
                stroke={isNight ? "rgba(250,204,21,0.28)" : "rgba(202,138,4,0.28)"}
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <polyline
                points="745,34 798,56 848,26 892,54"
                fill="none"
                stroke={isNight ? "rgba(250,204,21,0.28)" : "rgba(202,138,4,0.28)"}
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              {CONSTELLATION_STARS.map((st) => (
                <StarDiamond
                  key={`${st.x}-${st.y}`}
                  x={st.x}
                  y={st.y}
                  s={st.s}
                  fill={isNight ? "#FACC15" : "#CA8A04"}
                />
              ))}
            </g>

            {/* Elapsed solar sky wash */}
            <path d={elapsedArea} fill={`url(#${baseId}-sky)`} />

            {/* Abhijit, Rahu & Upcoming sky beams */}
            <path
              d={abhijitBeam}
              fill={`url(#${baseId}-abhijit)`}
              opacity={focusMoment === "abhijit" ? "1" : "0.6"}
            />
            <path
              d={rahuBeam}
              fill={`url(#${baseId}-rahu)`}
              opacity={focusMoment === "rahu" ? "1" : "0.6"}
            />
            {nextMBeam && panchang.nextMuhurat.name !== "Abhijit Muhurat" && (
              <path
                d={nextMBeam}
                fill={`url(#${baseId}-abhijit)`}
                opacity={focusMoment === "nextMuhurat" ? "1" : "0.55"}
              />
            )}
            {nextKBeam && panchang.nextKaal.name !== "Rahu Kaal" && (
              <path
                d={nextKBeam}
                fill={`url(#${baseId}-rahu)`}
                opacity={focusMoment === "nextKaal" ? "1" : "0.55"}
              />
            )}

            {/* Distant layered mountain & sacred shikhar horizon silhouette */}
            <path
              d="M 20 188 L 95 168 L 155 177 L 235 156 L 315 174 L 405 162 L 478 175 L 500 152 L 522 175 L 605 164 L 690 176 L 770 158 L 855 174 L 925 166 L 980 188 Z"
              fill={isNight ? "rgba(250,204,21,0.05)" : "rgba(124,77,43,0.08)"}
            />
            <path
              d="M 20 188 L 120 176 L 210 182 L 295 170 L 385 182 L 500 166 L 615 182 L 710 171 L 810 183 L 905 175 L 980 188 Z"
              fill={isNight ? "rgba(124,77,43,0.16)" : "rgba(124,77,43,0.14)"}
            />

            {/* Horizon baseline */}
            <line
              x1="20"
              y1="188"
              x2="980"
              y2="188"
              stroke={isNight ? "rgba(255,255,255,0.18)" : "rgba(28,21,16,0.2)"}
              strokeWidth="1.2"
            />

            {/* Full daylight trajectory */}
            <path
              d="M 40 188 Q 500 -20 960 188"
              fill="none"
              stroke={isNight ? "rgba(250,204,21,0.2)" : "rgba(202,138,4,0.25)"}
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            {/* Elapsed golden arc */}
            <path
              d={elapsedPath}
              fill="none"
              stroke={isNight ? "#FACC15" : "#CA8A04"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Abhijit Muhurat emerald arc */}
            <path
              d={abhijitPath}
              fill="none"
              stroke="#10B981"
              strokeWidth={focusMoment === "abhijit" ? "7" : "5"}
              strokeLinecap="round"
            />

            {/* Rahu Kaal rose arc */}
            <path
              d={rahuPath}
              fill="none"
              stroke="#F43F5E"
              strokeWidth={focusMoment === "rahu" ? "7" : "5"}
              strokeLinecap="round"
            />

            {/* Upcoming Muhurat & Kaal arcs */}
            {nextMPath && panchang.nextMuhurat.name !== "Abhijit Muhurat" && (
              <path
                d={nextMPath}
                fill="none"
                stroke="#14B8A6"
                strokeWidth={focusMoment === "nextMuhurat" ? "7" : "4.5"}
                strokeLinecap="round"
              />
            )}
            {nextKPath && panchang.nextKaal.name !== "Rahu Kaal" && (
              <path
                d={nextKPath}
                fill="none"
                stroke="#F59E0B"
                strokeWidth={focusMoment === "nextKaal" ? "7" : "4.5"}
                strokeLinecap="round"
              />
            )}

            {/* Arc Callout Labels */}
            <text
              x={abhijitMid.x}
              y={abhijitMid.y - 12}
              textAnchor="middle"
              className="fill-emerald-600 text-[10px] font-bold tracking-wider uppercase dark:fill-emerald-400"
            >
              Abhijit
            </text>
            <text
              x={rahuMid.x}
              y={rahuMid.y - 12}
              textAnchor="middle"
              className="fill-rose-600 text-[10px] font-bold tracking-wider uppercase dark:fill-rose-400"
            >
              Rahu Kaal
            </text>
            {nextMMid && panchang.nextMuhurat.name !== "Abhijit Muhurat" && (
              <text
                x={nextMMid.x > 850 ? nextMMid.x - 10 : nextMMid.x < 150 ? nextMMid.x + 10 : nextMMid.x}
                y={nextMMid.y - 16}
                textAnchor={nextMMid.x > 850 ? "end" : nextMMid.x < 150 ? "start" : "middle"}
                className="fill-teal-600 text-[10px] font-bold tracking-wider uppercase dark:fill-teal-400"
              >
                Next: {panchang.nextMuhurat.name.split(" ")[0]}
              </text>
            )}
            {nextKMid && panchang.nextKaal.name !== "Rahu Kaal" && (
              <text
                x={nextKMid.x > 850 ? nextKMid.x - 10 : nextKMid.x < 150 ? nextKMid.x + 10 : nextKMid.x}
                y={nextKMid.y - 16}
                textAnchor={nextKMid.x > 850 ? "end" : nextKMid.x < 150 ? "start" : "middle"}
                className="fill-amber-600 text-[10px] font-bold tracking-wider uppercase dark:fill-amber-400"
              >
                Next: {panchang.nextKaal.name.split(" ")[0]}
              </text>
            )}

            {/* Graphical Solar Corona & 8-Ray Starburst Marker */}
            {(panchang.isDaytime || focusMoment !== "now") && (
              <g>
                <line
                  x1={markerPos.x}
                  y1={markerPos.y}
                  x2={markerPos.x}
                  y2="188"
                  stroke={isNight ? "rgba(250,204,21,0.42)" : "rgba(202,138,4,0.45)"}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {/* Soft diamond glow halo (rect rotated 45deg, no circles) */}
                <rect
                  x={markerPos.x - 16}
                  y={markerPos.y - 16}
                  width="32"
                  height="32"
                  transform={`rotate(45 ${markerPos.x} ${markerPos.y})`}
                  fill={`url(#${baseId}-sun-glow)`}
                />
                <StarDiamond
                  x={markerPos.x}
                  y={markerPos.y}
                  s={11}
                  fill={
                    focusMoment === "abhijit"
                      ? "#10B981"
                      : focusMoment === "nextMuhurat"
                        ? "#14B8A6"
                        : focusMoment === "rahu"
                          ? "#F43F5E"
                          : focusMoment === "nextKaal"
                            ? "#F59E0B"
                            : "#FACC15"
                  }
                />
              </g>
            )}
          </svg>

          {/* Horizon Anchor Labels */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-[var(--tone-text)]">
              <Sunrise className={`h-4 w-4 ${goldText}`} aria-hidden="true" />
              <span>Suryodaya · {panchang.sunrise}</span>
            </span>

            <span className="font-mono text-[11px] tracking-wider text-[var(--tone-body)] uppercase">
              Solar Noon {panchang.solarNoon} · {panchang.daylightDuration} Daylight
            </span>

            <span className="inline-flex items-center gap-2 font-semibold text-[var(--tone-text)]">
              <span>Suryastam · {panchang.sunset}</span>
              <Sunset className={`h-4 w-4 ${goldText}`} aria-hidden="true" />
            </span>
          </div>
        </motion.div>

        {/* Interactive Muhurat & Kaal Horizon Inspector */}
        <div className="relative grid gap-8 border-t border-[var(--tone-border)] pt-9 sm:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-[var(--tone-border)]">
          <div className="lg:pr-10">
            <button
              type="button"
              onMouseEnter={() => setFocusMoment("abhijit")}
              onMouseLeave={() => setFocusMoment("now")}
              onFocus={() => setFocusMoment("abhijit")}
              onBlur={() => setFocusMoment("now")}
              onClick={() =>
                setFocusMoment((prev) => (prev === "abhijit" ? "now" : "abhijit"))
              }
              className="group w-full text-left transition-opacity"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-emerald-500 uppercase">
                  <span className="h-2 w-4 bg-emerald-500" />
                  Abhijit Muhurat
                </span>
                <StatusLabel
                  status={panchang.abhijitStatus}
                  isNight={isNight}
                  variant="auspicious"
                />
              </div>
              <p className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-[var(--tone-text)] transition-colors group-hover:text-emerald-500 sm:text-3xl">
                {panchang.abhijit}
              </p>
              <p className="mt-1 text-xs text-[var(--tone-body)]">
                Auspicious midday zenith window · hover or tap to highlight on arc
              </p>
            </button>

            <button
              type="button"
              onMouseEnter={() => nextMWindow && setFocusMoment("nextMuhurat")}
              onMouseLeave={() => setFocusMoment("now")}
              onFocus={() => nextMWindow && setFocusMoment("nextMuhurat")}
              onBlur={() => setFocusMoment("now")}
              onClick={() =>
                nextMWindow &&
                setFocusMoment((prev) =>
                  prev === "nextMuhurat" ? "now" : "nextMuhurat",
                )
              }
              className="group mt-5 flex w-full flex-wrap items-center justify-between gap-2 border-t border-[var(--tone-border)]/70 pt-3.5 text-left text-xs transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-teal-600 dark:text-teal-400">
                <span className="h-1.5 w-3 bg-teal-500" />
                Upcoming Muhurat · {panchang.nextMuhurat.name}
                {panchang.nextMuhurat.isTomorrow ? " (Tomorrow)" : ""}
              </span>
              <span className="font-mono font-semibold text-[var(--tone-text)]">
                {panchang.nextMuhurat.time}{" "}
                <span className="text-[var(--tone-body)]">
                  · {panchang.nextMuhurat.countdown}
                </span>
              </span>
            </button>
          </div>

          <div className="lg:pl-10">
            <button
              type="button"
              onMouseEnter={() => setFocusMoment("rahu")}
              onMouseLeave={() => setFocusMoment("now")}
              onFocus={() => setFocusMoment("rahu")}
              onBlur={() => setFocusMoment("now")}
              onClick={() =>
                setFocusMoment((prev) => (prev === "rahu" ? "now" : "rahu"))
              }
              className="group w-full text-left transition-opacity"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-rose-500 uppercase">
                  <span className="h-2 w-4 bg-rose-500" />
                  Rahu Kaal
                </span>
                <StatusLabel
                  status={panchang.rahuStatus}
                  isNight={isNight}
                  variant="caution"
                />
              </div>
              <p className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-[var(--tone-text)] transition-colors group-hover:text-rose-500 sm:text-3xl">
                {panchang.rahuKaal}
              </p>
              <p className="mt-1 text-xs text-[var(--tone-body)]">
                Caution window for new starts · hover or tap to highlight on arc
              </p>
            </button>

            <button
              type="button"
              onMouseEnter={() => nextKWindow && setFocusMoment("nextKaal")}
              onMouseLeave={() => setFocusMoment("now")}
              onFocus={() => nextKWindow && setFocusMoment("nextKaal")}
              onBlur={() => setFocusMoment("now")}
              onClick={() =>
                nextKWindow &&
                setFocusMoment((prev) =>
                  prev === "nextKaal" ? "now" : "nextKaal",
                )
              }
              className="group mt-5 flex w-full flex-wrap items-center justify-between gap-2 border-t border-[var(--tone-border)]/70 pt-3.5 text-left text-xs transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-400">
                <span className="h-1.5 w-3 bg-amber-500" />
                Upcoming Kaal · {panchang.nextKaal.name}
                {panchang.nextKaal.isTomorrow ? " (Tomorrow)" : ""}
              </span>
              <span className="font-mono font-semibold text-[var(--tone-text)]">
                {panchang.nextKaal.time}{" "}
                <span className="text-[var(--tone-body)]">
                  · {panchang.nextKaal.countdown}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Coordinates Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tone-border)] pt-5 text-xs text-[var(--tone-body)]">
          <span className="inline-flex items-center gap-2">
            <Compass className={`h-3.5 w-3.5 ${goldText}`} aria-hidden="true" />
            <span>
              {location.name} ({location.lat.toFixed(2)}° N,{" "}
              {location.lon.toFixed(2)}° E)
            </span>
          </span>
          <span>
            {dataSource === "live-api"
              ? "Live Astronomical API + Sidereal Ephemeris"
              : "Live Sidereal Ephemeris"}
          </span>
        </div>
      </div>
    </Section>
  );
}
