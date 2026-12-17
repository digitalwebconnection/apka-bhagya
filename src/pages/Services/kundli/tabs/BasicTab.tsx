import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useTheme } from "../../../../hooks/useTheme";
import type { MockKundliResult } from "../types/kundli";

const BasicArmillary3D = lazy(() => import("../components/BasicArmillary3D"));

interface BasicTabProps {
  data: MockKundliResult;
}

const CHAPTERS = [
  { id: "basic-birth", num: "01", label: "Birth Details" },
  { id: "basic-panchang", num: "02", label: "Birth Panchang" },
  { id: "basic-avakhada", num: "03", label: "Avakhada Details" },
] as const;

function parseTimeProgress(birthTime: string, unknownTime: boolean): number {
  if (unknownTime) return 0.5; // Noon baseline
  const match = birthTime.match(/(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)/i);
  if (!match) return 0.5;
  let hours = Number(match[1]) % 12;
  const minutes = Number(match[2]);
  if (match[3].toUpperCase() === "PM") hours += 12;
  const totalMinutes = hours * 60 + minutes;
  // Map 06:00 (360) -> 0.0, 18:00 (1080) -> 1.0, clamped cleanly for arc
  const daytimeRatio = (totalMinutes - 360) / 720;
  return Math.max(0.06, Math.min(0.94, daytimeRatio));
}

export default function BasicTab({ data }: BasicTabProps) {
  const { isNight } = useTheme();
  const [, setActiveSection] = useState<string>("basic-birth");
  const [] = useState(false);

  const accentText = isNight ? "text-gold" : "text-brown";
  const accentRule = isNight ? "border-gold/75" : "border-brown/70";
  const ruleClass = isNight ? "border-white/15" : "border-[#D6CBB8]";
  const divideClass = isNight ? "divide-white/15" : "divide-[#D6CBB8]";
  const numeralColor = isNight ? "text-white/15" : "text-brown/20";

  useEffect(() => {
    const elements = CHAPTERS.map((s) =>
      document.getElementById(s.id),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const findBirthDetail = (keyword: string) =>
    data.basic.birthDetails.find((r) =>
      r.label.toLowerCase().includes(keyword.toLowerCase()),
    )?.value;

  const sunriseVal = findBirthDetail("sunrise") ?? "06:00 AM";
  const sunsetVal = findBirthDetail("sunset") ?? "06:30 PM";

  const skipKeys = new Set([
    "name",
    "gender",
    "date of birth",
    "time of birth",
    "place of birth",
    "sunrise",
    "sunset",
  ]);
  const coordinateRows = data.basic.birthDetails.filter(
    (row) => !skipKeys.has(row.label.toLowerCase()),
  );

  const primaryPanchang = data.basic.panchang.slice(0, 2);
  const secondaryPanchang = data.basic.panchang.slice(2);

  // Compute point along quadratic Bezier (18,62) -> (120,4) -> (222,62)
  const sunPoint = useMemo(() => {
    const t = parseTimeProgress(
      data.summary.birthTime,
      data.summary.unknownTime,
    );
    const omt = 1 - t;
    const x = omt * omt * 18 + 2 * omt * t * 120 + t * t * 222;
    const y = omt * omt * 62 + 2 * omt * t * 4 + t * t * 62;
    return { x, y };
  }, [data.summary.birthTime, data.summary.unknownTime]);

  return (
    <div className="space-y-14 sm:space-y-16">

      {/* CHAPTER 01 — BIRTH DETAILS */}
      <section
        id="basic-birth"
        className={`grid gap-8 border-b pb-14 lg:grid-cols-12 lg:gap-0 ${ruleClass}`}
      >
        {/* Left Editorial Column + Solar Horizon Diagram */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pr-10">
          <div>
            <span
              aria-hidden="true"
              className={`block font-heading text-5xl font-light tracking-tight tabular-nums ${numeralColor}`}
            >
              01
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Birth Details
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-(--tone-body)">
              Coordinates, solar timings, and ayanamsa used for this chart.
            </p>
            <p
              className={`mt-4 text-[11px] font-semibold tracking-[0.16em] uppercase ${accentText}`}
            >
              Lahiri Ayanamsa
            </p>
          </div>

          {/* Bespoke Solar Horizon Arc */}
          <div className={`border-t pt-5 ${ruleClass}`}>
            <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
              Solar Horizon
            </p>
            <svg
              viewBox="0 0 240 76"
              className="w-full max-w-65"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="8"
                y1="62"
                x2="232"
                y2="62"
                className="stroke-(--tone-border)"
                strokeWidth="1"
              />
              <path
                d="M 18 62 Q 120 4 222 62"
                className={isNight ? "stroke-gold/45" : "stroke-brown/40"}
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
              {/* Sunrise & Sunset horizon anchors */}
              <circle
                cx="18"
                cy="62"
                r="2.5"
                className={isNight ? "fill-gold/70" : "fill-brown/70"}
              />
              <circle
                cx="222"
                cy="62"
                r="2.5"
                className={isNight ? "fill-gold/70" : "fill-brown/70"}
              />
              {/* Birth-time solar marker */}
              <circle
                cx={sunPoint.x}
                cy={sunPoint.y}
                r="10"
                className={isNight ? "fill-gold/18" : "fill-amber-400/25"}
              />
              <circle
                cx={sunPoint.x}
                cy={sunPoint.y}
                r="4.5"
                className={isNight ? "fill-gold" : "fill-amber-600"}
              />
            </svg>
            <div className="mt-1 flex max-w-65 items-center justify-between text-xs tabular-nums">
              <div>
                <span className="block text-[10px] tracking-wider text-(--tone-body) uppercase">
                  Sunrise
                </span>
                <span className="font-semibold text-(--tone-text)">
                  {sunriseVal}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] tracking-wider text-(--tone-body) uppercase">
                  Sunset
                </span>
                <span className="font-semibold text-(--tone-text)">
                  {sunsetVal}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dossier Sheet */}
        <div className={`space-y-8 lg:col-span-8 lg:border-l lg:pl-10 ${ruleClass}`}>
          {/* Top Native Identity Trio */}
          <div className={`grid gap-6 border-b pb-8 sm:grid-cols-3 sm:gap-0 sm:divide-x ${ruleClass} ${divideClass}`}>
            <div className="sm:pr-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                Native
              </p>
              <p className="mt-1.5 font-heading text-2xl font-bold text-(--tone-text)">
                {data.summary.name}
              </p>
              <p className="mt-1 text-xs capitalize text-(--tone-body)">
                {data.summary.gender}
              </p>
            </div>

            <div className="sm:px-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                Birth Moment
              </p>
              <p className="mt-1.5 font-heading text-2xl font-bold text-(--tone-text) tabular-nums">
                {data.summary.birthDate}
              </p>
              <p className="mt-1 text-xs text-(--tone-body) tabular-nums">
                {data.summary.unknownTime
                  ? "12:00 PM (Noon Baseline)"
                  : data.summary.birthTime}
              </p>
            </div>

            <div className="sm:pl-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                Birth Place
              </p>
              <p className="mt-1.5 font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
                {data.summary.place}
              </p>
              <p className="mt-1 text-xs text-(--tone-body)">
                Standard Local Time
              </p>
            </div>
          </div>

          {/* Core Triad Strip */}
          <div className={`grid gap-6 border-b pb-8 sm:grid-cols-3 sm:gap-0 sm:divide-x ${ruleClass} ${divideClass}`}>
            <div className="sm:pr-6">
              <p
                className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${accentText}`}
              >
                Lagna (Ascendant)
              </p>
              <p className="mt-1.5 font-heading text-lg font-semibold text-(--tone-text)">
                {data.summary.lagnaSign}
              </p>
            </div>
            <div className="sm:px-6">
              <p
                className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${accentText}`}
              >
                Moon Sign (Rashi)
              </p>
              <p className="mt-1.5 font-heading text-lg font-semibold text-(--tone-text)">
                {data.summary.moonSign}
              </p>
            </div>
            <div className="sm:pl-6">
              <p
                className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${accentText}`}
              >
                Janma Nakshatra
              </p>
              <p className="mt-1.5 font-heading text-lg font-semibold text-(--tone-text)">
                {data.summary.nakshatra}
              </p>
            </div>
          </div>

          {/* Coordinates & Ayanamsa Ledger */}
          <div>
            <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
              Astronomical Coordinates
            </p>
            <dl className="grid gap-x-12 sm:grid-cols-2">
              {coordinateRows.map((row) => (
                <div
                  key={row.label}
                  className={`flex items-baseline justify-between gap-4 border-b py-3 ${ruleClass}`}
                >
                  <dt className="text-xs font-medium text-(--tone-body) sm:text-sm">
                    {row.label}
                  </dt>
                  <dd className="text-right text-sm font-semibold text-(--tone-text) tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* CHAPTER 02 — BIRTH PANCHANG (Title on Right, Content on Left on desktop) */}
      <section
        id="basic-panchang"
        className={`grid gap-8 border-b pb-14 lg:grid-cols-12 lg:gap-0 ${ruleClass}`}
      >
        <div
          className={`flex flex-col justify-between gap-6 lg:order-2 lg:col-span-4 lg:border-l lg:pl-10 ${ruleClass}`}
        >
          <div>
            <span
              aria-hidden="true"
              className={`block font-heading text-5xl font-light tracking-tight tabular-nums ${numeralColor}`}
            >
              02
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Birth Panchang
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-(--tone-body)">
              Five limbs of Vedic timekeeping at the exact moment of birth.
            </p>
          </div>

          {/* Interactive 3D Vedic Armillary Sphere */}
          <div className={`border-t pt-4 ${ruleClass}`}>
            <p className="mb-1 text-[10px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
              Pancha-Anga Celestial Sphere
            </p>
            <Suspense fallback={<div className="h-52 w-full sm:h-56" />}>
              <BasicArmillary3D isNight={isNight} />
            </Suspense>
          </div>
        </div>

        <div className="space-y-8 lg:order-1 lg:col-span-8 lg:pr-10">
          {/* Primary Limbs — Top-Ruled Editorial Callouts */}
          <div className="grid gap-8 sm:grid-cols-2">
            {primaryPanchang.map((tile) => (
              <div
                key={tile.label}
                className={`border-t-2 pt-4 ${accentRule}`}
              >
                <p
                  className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${accentText}`}
                >
                  {tile.label}
                </p>
                <p className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                  {tile.value}
                </p>
                {tile.sub && (
                  <p className="mt-1 text-xs text-(--tone-body)">{tile.sub}</p>
                )}
              </div>
            ))}
          </div>

          {/* Remaining Limbs */}
          {secondaryPanchang.length > 0 && (
            <dl className={`grid gap-x-10 gap-y-6 border-t pt-7 sm:grid-cols-2 lg:grid-cols-3 ${ruleClass}`}>
              {secondaryPanchang.map((tile) => (
                <div
                  key={tile.label}
                  className={`border-b pb-4 ${ruleClass}`}
                >
                  <dt className="text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                    {tile.label}
                  </dt>
                  <dd className="mt-1.5 font-heading text-lg font-semibold text-(--tone-text)">
                    {tile.value}
                  </dd>
                  {tile.sub && (
                    <p className="mt-0.5 text-xs text-(--tone-body)">
                      {tile.sub}
                    </p>
                  )}
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* CHAPTER 03 — AVAKHADA DETAILS */}
      <section
        id="basic-avakhada"
        className="grid gap-8 pb-4 lg:grid-cols-12 lg:gap-0"
      >
        <div className="lg:col-span-4 lg:pr-10">
          <span
            aria-hidden="true"
            className={`block font-heading text-5xl font-light tracking-tight tabular-nums ${numeralColor}`}
          >
            03
          </span>
          <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
            Avakhada Details
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-(--tone-body)">
            Traditional Nakshatra &amp; Rashi attributes used in compatibility
            and naming.
          </p>
        </div>

        <div className={`lg:col-span-8 lg:border-l lg:pl-10 ${ruleClass}`}>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 md:grid-cols-3">
            {data.basic.avakhada.map((item) => (
              <div
                key={item.label}
                className={`border-t pt-3.5 ${ruleClass}`}
              >
                <dt className="text-[11px] font-semibold tracking-[0.14em] text-(--tone-body) uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1.5 font-heading text-lg font-semibold text-(--tone-text)">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
