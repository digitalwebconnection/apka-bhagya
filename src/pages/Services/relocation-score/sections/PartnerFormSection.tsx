import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  BarChart3,
  Check,
  Lock,
  MapPin,
  Shuffle,
  User,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import BlurFade from "../../../../components/ui/BlurFade";
import { CONTINENT_POLYGONS } from "../../../../components/ui/geo-globe-utils/geo-data";
import {
  createScreenPoint,
  projectLatLonGlobe,
  rotationFromView,
  type GlobeView,
} from "../../../../components/ui/geo-globe-utils/geo";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";
import BirthDetailsFields, {
  FieldError,
  groupClass,
  inputClass,
  labelClass,
} from "../components/BirthDetailsFields";
import {
  FIELD_ORDER,
  createEmptyInput,
  saveInput,
  serializeInputToParams,
  validateAll,
  validateField,
} from "../utils/validation";
import type {
  PersonErrors,
  PersonFieldKey,
  PersonGender,
  PersonInput,
  RelocationInput,
} from "../types/relocation";

export const RESULT_PATH = PATHS.services.relocationScoreResult;

const TEST_SAMPLE: RelocationInput = {
  person: {
    name: "Aastha Mehta",
    birthDate: "1994-08-14",
    birthTime: "09:30",
    gender: "female",
    place: {
      id: "mumbai-in",
      name: "Mumbai",
      state: "Maharashtra",
      country: "India",
      displayName: "Mumbai, Maharashtra, India",
      lat: 19.076,
      lon: 72.8777,
      timeZone: "Asia/Kolkata",
    },
  },
  destination: "Bengaluru, India",
};

const GENDERS: { value: PersonGender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const HIGHLIGHTS = [
  "Discover your ideal destination.",
  "Explore relocation potential.",
  "Find cities aligned with your birth chart.",
  "Preview your relocation score.",
];

// Use \uFE0E text variation selector so browsers render clean typographic glyphs instead of purple emoji boxes
const ZODIAC_ARC = [
  "♓\uFE0E",
  "♈\uFE0E",
  "♉\uFE0E",
  "♊\uFE0E",
  "♎\uFE0E",
  "♌\uFE0E",
];

function buildGlobeContinentPaths(cx: number, cy: number, radius: number): string[] {
  const view: GlobeView = {
    cx,
    cy,
    radius,
    rotation: rotationFromView(-14, 22),
  };
  const pt = createScreenPoint();
  const paths: string[] = [];

  for (const poly of CONTINENT_POLYGONS) {
    let d = "";
    let hasVisible = false;
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      projectLatLonGlobe(view, lat, lon, pt);
      if (pt.z > -0.15) hasVisible = true;
      d += `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }
    if (hasVisible && d) paths.push(`${d}Z`);
  }
  return paths;
}

function RelocationGlobeIllustration({
  isNight,
  reduced,
}: {
  isNight: boolean;
  reduced: boolean;
}) {
  const continentPaths = useMemo(() => buildGlobeContinentPaths(150, 150, 84), []);

  return (
    <div className="relative mx-auto my-6 w-full max-w-90 select-none sm:mx-0">
      {/* Soft warm aura */}
      <motion.div
        aria-hidden="true"
        animate={reduced ? undefined : { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.04, 0.96] }}
        transition={reduced ? undefined : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-4 rounded-full bg-radial from-gold/35 via-amber-400/15 to-transparent blur-2xl"
      />

      <svg viewBox="0 0 360 260" className="relative z-10 h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="formGlobeGrad" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor={isNight ? "#4A2E14" : "#FDE68A"} />
            <stop offset="55%" stopColor={isNight ? "#2D1C0C" : "#DBA85C"} />
            <stop offset="100%" stopColor={isNight ? "#180F06" : "#B4762C"} />
          </radialGradient>
          <radialGradient id="formMistGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isNight ? "rgba(250,204,21,0.14)" : "rgba(255,252,245,0.96)"} />
            <stop offset="65%" stopColor={isNight ? "rgba(20,16,12,0.5)" : "rgba(254,243,199,0.55)"} />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <linearGradient id="formArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(250,204,21,0)" />
            <stop offset="45%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="rgba(245,158,11,0)" />
          </linearGradient>
          <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="formGlobeClip">
            <circle cx="150" cy="150" r="84" />
          </clipPath>
        </defs>

        {/* Partial Zodiac Wheel Arc behind upper-right of globe */}
        <g opacity={isNight ? 0.65 : 0.85}>
          <path
            d="M 114 86 A 108 108 0 1 1 258 198"
            fill="none"
            stroke="#D97706"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <path
            d="M 140 94 A 80 80 0 1 1 236 184"
            fill="none"
            stroke="#D97706"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          {/* Radial sector divider lines */}
          {Array.from({ length: 7 }, (_, idx) => {
            const angle = (-138 + idx * 30) * (Math.PI / 180);
            const cx = 204;
            const cy = 126;
            return (
              <line
                key={idx}
                x1={cx + Math.cos(angle) * 80}
                y1={cy + Math.sin(angle) * 80}
                x2={cx + Math.cos(angle) * 108}
                y2={cy + Math.sin(angle) * 108}
                stroke="#D97706"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
            );
          })}
          {ZODIAC_ARC.map((glyph, idx) => {
            const angle = (-123 + idx * 30) * (Math.PI / 180);
            const r = 94;
            const cx = 204 + Math.cos(angle) * r;
            const cy = 126 + Math.sin(angle) * r;
            return (
              <text
                key={glyph}
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="14"
                fontFamily="Georgia, 'Times New Roman', serif"
                fill={isNight ? "#FDE047" : "#8C521E"}
              >
                {glyph}
              </text>
            );
          })}
        </g>

        {/* Golden Globe Sphere */}
        <circle cx="150" cy="150" r="84" fill="url(#formGlobeGrad)" />

        {/* Real Natural Earth continents projected on the sphere */}
        <g clipPath="url(#formGlobeClip)" fill={isNight ? "rgba(250,204,21,0.22)" : "rgba(255,251,235,0.46)"}>
          {continentPaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* Subtle golden sphere rim */}
        <circle
          cx="150"
          cy="150"
          r="84"
          fill="none"
          stroke={isNight ? "rgba(250,204,21,0.35)" : "rgba(255,251,235,0.65)"}
          strokeWidth="1.2"
        />

        {/* Double sweeping golden light arcs */}
        <path
          d="M 42 204 Q 150 144 268 102"
          fill="none"
          stroke="url(#formArcGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          filter="url(#goldGlow)"
        />
        <path
          d="M 52 194 Q 154 134 256 96"
          fill="none"
          stroke="url(#formArcGrad)"
          strokeWidth="1.2"
          strokeOpacity="0.6"
          strokeLinecap="round"
        />
        {!reduced && (
          <motion.path
            d="M 42 204 Q 150 144 268 102"
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="36 260"
            animate={{ strokeDashoffset: [296, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* 3 Destination Pin Markers with pulsing halos */}
        {[
          { x: 96, y: 118, delay: 0 },
          { x: 174, y: 144, delay: 0.55 },
          { x: 198, y: 100, delay: 1.1 },
        ].map((pin, i) => (
          <motion.g
            key={i}
            animate={reduced ? undefined : { y: [0, -4, 0] }}
            transition={
              reduced
                ? undefined
                : { duration: 2.8, delay: pin.delay, repeat: Infinity, ease: "easeInOut" }
            }
          >
            {!reduced && (
              <motion.circle
                cx={pin.x}
                cy={pin.y - 16}
                r="10"
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.4"
                animate={{ scale: [0.8, 1.7], opacity: [0.7, 0] }}
                transition={{ duration: 2.2, delay: pin.delay, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <path
              d={`M ${pin.x} ${pin.y} C ${pin.x - 9.5} ${pin.y - 11}, ${pin.x - 9.5} ${pin.y - 25}, ${pin.x} ${pin.y - 25} C ${pin.x + 9.5} ${pin.y - 25}, ${pin.x + 9.5} ${pin.y - 11}, ${pin.x} ${pin.y} Z`}
              fill="#F59E0B"
              stroke="#FFFBEB"
              strokeWidth="1.5"
            />
            <circle cx={pin.x} cy={pin.y - 16.5} r="3.2" fill="#FFFBEB" />
          </motion.g>
        ))}

        {/* Soft blurred cloud mist at bottom of globe */}
        <ellipse cx="145" cy="226" rx="115" ry="24" fill="url(#formMistGrad)" />
        <ellipse cx="95" cy="218" rx="48" ry="18" fill="url(#formMistGrad)" />
        <ellipse cx="205" cy="220" rx="52" ry="18" fill="url(#formMistGrad)" />
      </svg>
    </div>
  );
}

export default function PartnerFormSection() {
  const navigate = useNavigate();
  const { isNight } = useTheme();
  const reduced = Boolean(useReducedMotion());
  const uid = useId().replace(/:/g, "");
  const nameId = `${uid}-name`;
  const destId = `${uid}-destination`;
  const genderErrId = `${uid}-gender-err`;

  const [form, setForm] = useState<RelocationInput>(createEmptyInput);
  const [errors, setErrors] = useState<PersonErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const refs = useRef<Partial<Record<PersonFieldKey, HTMLElement | null>>>({});

  const updatePerson = useCallback(
    <K extends keyof PersonInput>(key: K, v: PersonInput[K]) => {
      setForm((prev) => {
        const next: RelocationInput = {
          ...prev,
          person: { ...prev.person, [key]: v },
        };
        const fieldMap: Record<keyof PersonInput, PersonFieldKey> = {
          name: "name",
          birthDate: "date",
          birthTime: "time",
          place: "place",
          gender: "gender",
        };
        const f = fieldMap[key];
        setErrors((e) =>
          e[f] && !validateField(next.person, f) ? { ...e, [f]: undefined } : e,
        );
        return next;
      });
    },
    [],
  );

  const blur = useCallback(
    (f: PersonFieldKey) => {
      setForm((cur) => {
        const msg = validateField(cur.person, f);
        const touched =
          submitted ||
          (f === "name" && cur.person.name !== "") ||
          (f === "date" && cur.person.birthDate !== "") ||
          (f === "time" && cur.person.birthTime !== "");
        if (touched) {
          setErrors((e) => ({ ...e, [f]: msg }));
        }
        return cur;
      });
    },
    [submitted],
  );

  const totalErrors = Object.values(errors).filter(Boolean).length;

  const handleAutoFill = () => {
    setForm(TEST_SAMPLE);
    setErrors({});
    setSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const { isValid, errors: next } = validateAll(form);
    setErrors(next);
    if (!isValid) {
      for (const f of FIELD_ORDER) {
        if (next[f]) {
          refs.current[f]?.focus();
          return;
        }
      }
      return;
    }
    setLoading(true);
    saveInput(form);
    const query = serializeInputToParams(form).toString();
    window.setTimeout(
      () => navigate(`${RESULT_PATH}?${query}`, { state: { input: form } }),
      600,
    );
  };

  return (
    <Section
      surface="alt"
      id="relocation-form"
      className="relative scroll-mt-24 overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22"
    >
      {/* Subtle warm champagne / obsidian backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? "linear-gradient(180deg, #0E0B08 0%, #14100C 100%)"
            : "linear-gradient(180deg, #FFFDF9 0%, #FDF7EB 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[44fr_56fr] lg:gap-14">
          {/* LEFT COLUMN: Title, Globe Illustration, 4 Checkmark Bullets */}
          <div className="min-w-0">
            <BlurFade delay={0}>
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brown uppercase dark:text-gold">
                <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                <span>Relocation Score</span>
                <span className="h-px w-14 bg-amber-500/45" aria-hidden="true" />
              </div>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h2 className="mt-3 font-heading text-3xl leading-[1.1] font-bold text-(--tone-text) sm:text-4xl lg:text-[2.75rem]">
                Discover Your
                <span className="mt-1 block bg-linear-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] bg-clip-text text-transparent dark:from-[#FDE047] dark:via-[#FACC15] dark:to-[#F59E0B]">
                  Relocation Score
                </span>
              </h2>
            </BlurFade>

            <BlurFade delay={0.12}>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-(--tone-body) sm:text-base">
                Find the best places to live, work and grow based on your birth chart.
              </p>
            </BlurFade>

            <BlurFade delay={0.16}>
              <RelocationGlobeIllustration isNight={isNight} reduced={reduced} />
            </BlurFade>

            <BlurFade delay={0.2}>
              <ul className="space-y-2.5">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-(--tone-text)">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#FACC15] to-[#D97706] text-ink-light">
                      <Check className="h-3 w-3 stroke-[2.8]" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </BlurFade>
          </div>

          {/* RIGHT COLUMN: Open Editorial Birth Details Form */}
          <div className="min-w-0">
            <BlurFade delay={0.08}>
              <h2
                id="relocation-form-heading"
                className="font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl"
              >
                Enter Your Birth Details
              </h2>
              <p className="mt-1.5 text-sm text-(--tone-body)">
                Accurate birth details help us map your planetary lines and relocation potential.
              </p>
            </BlurFade>

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="relocation-form-heading"
              className="mt-6 space-y-4"
            >
              <div className="sr-only" aria-live="polite">
                {loading ? "Preparing your relocation score report…" : ""}
              </div>

              <AnimatePresence>
                {submitted && totalErrors > 0 && (
                  <motion.div
                    role="alert"
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                    <p className="font-semibold text-red-500">
                      Please review {totalErrors} {totalErrors === 1 ? "field" : "fields"} highlighted below.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Name */}
              <div>
                <label htmlFor={nameId} className={labelClass}>
                  Name <span className="text-[#EA580C] dark:text-gold" aria-hidden="true">*</span>
                </label>
                <div className={groupClass(Boolean(errors.name))}>
                  <span className="flex h-full items-center pl-3.5 text-(--tone-body)">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <input
                    ref={(el) => {
                      refs.current.name = el;
                    }}
                    id={nameId}
                    type="text"
                    autoComplete="off"
                    placeholder="e.g. Aastha Mehta"
                    value={form.person.name}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${nameId}-err` : undefined}
                    onChange={(e) => updatePerson("name", e.target.value)}
                    onBlur={() => blur("name")}
                    className={inputClass}
                  />
                </div>
                <FieldError id={`${nameId}-err`} msg={errors.name} />
              </div>

              {/* Birth Date, Birth Time & Birth Place */}
              <BirthDetailsFields
                idPrefix="person"
                value={form.person}
                errors={errors}
                onChange={updatePerson}
                onBlurField={blur}
                registerRef={(f, el) => {
                  refs.current[f] = el;
                }}
              />

              {/* Gender */}
              <div
                role="radiogroup"
                aria-label="Gender"
                aria-describedby={errors.gender ? genderErrId : undefined}
              >
                <span className={labelClass}>
                  Gender <span className="text-[#EA580C] dark:text-gold" aria-hidden="true">*</span>
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {GENDERS.map((g, i) => {
                    const checked = form.person.gender === g.value;
                    return (
                      <label
                        key={g.value}
                        className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border bg-white/95 px-3 text-sm font-semibold shadow-2xs transition-colors focus-within:ring-2 focus-within:ring-amber-500/25 dark:bg-(--tone-card)/90 ${checked
                            ? "border-amber-500 bg-amber-500/12 text-(--tone-text) dark:border-gold dark:bg-gold/15"
                            : errors.gender
                              ? "border-red-500/70 text-(--tone-body)"
                              : "border-border-light text-(--tone-text) hover:border-amber-500/60 dark:border-(--tone-border) dark:hover:border-gold/60"
                          }`}
                      >
                        <input
                          ref={
                            i === 0
                              ? (el) => {
                                refs.current.gender = el;
                              }
                              : undefined
                          }
                          type="radio"
                          name="relocation-gender"
                          value={g.value}
                          checked={checked}
                          onChange={() => updatePerson("gender", g.value)}
                          className="sr-only"
                        />
                        <span>{g.label}</span>
                      </label>
                    );
                  })}
                </div>
                <FieldError id={genderErrId} msg={errors.gender} />
              </div>

              {/* Optional Planned Destination */}
              <div>
                <label htmlFor={destId} className={labelClass}>
                  Planned destination (city/country){" "}
                  <span className="font-normal text-(--tone-body) normal-case">(Optional)</span>
                </label>
                <div className={groupClass(false)}>
                  <span className="flex h-full items-center pl-3.5 text-(--tone-body)">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <input
                    id={destId}
                    type="text"
                    autoComplete="off"
                    placeholder="e.g. Bengaluru, India or London, UK"
                    value={form.destination}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, destination: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleAutoFill}
                  disabled={loading}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-[#FEF3C7]/75 px-6 py-3 text-xs font-semibold text-(--tone-text) transition-colors hover:bg-[#FDE68A]/80 disabled:opacity-60 dark:bg-gold/12 dark:hover:bg-gold/20 sm:w-auto"
                >
                  <Shuffle className="h-3.5 w-3.5 text-amber-700 dark:text-gold" aria-hidden="true" />
                  Auto-Fill Test Data
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-12 w-full flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#F59E0B] to-[#EA580C] px-8 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-6px_rgba(234,88,12,0.5)] transition-transform hover:scale-[1.015] active:scale-[0.985] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
                >
                  {loading ? (
                    <>
                      <Loader variant="button" size="md" label="Analysing Relocation…" />
                      Analysing Relocation…
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                      Check Relocation Score
                    </>
                  )}
                </button>
              </div>

              <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-(--tone-body)">
                <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-gold" aria-hidden="true" />
                Private &amp; Instant · No signup required
              </p>
            </form>
          </div>
        </div>
      </div>
    </Section>
  );
}
