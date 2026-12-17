import { useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Calendar,
  Clock,
  Flower2,
  MapPin,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import { useTheme } from "../../../../hooks/useTheme";
import { INDIAN_CITIES } from "../../kundli/data/indianCities";
import DashaScrollIllustration from "../components/DashaScrollIllustration";
import type { DashaFormInput, DashaGender } from "../types/dasha.types";
import {
  saveDashaInputToSession,
  serializeDashaInputToQuery,
} from "../utils/dashaCalculator";

interface FormErrors {
  name?: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
}

const TODAY_ISO = new Date().toISOString().split("T")[0];

const DEFAULT_FORM: DashaFormInput = {
  name: "",
  gender: "male",
  birthDate: "",
  birthTime: "12:00",
  birthPlace: "",
};

const FEATURE_ROWS = [
  {
    icon: Sparkles,
    title: "Your Life Timeline",
    subtitle: "Understand your major life phases",
  },
  {
    icon: Flower2,
    title: "Effects & Remedies",
    subtitle: "Know the impact and get guidance",
  },
  {
    icon: Send,
    title: "Plan Your Future",
    subtitle: "Align with cosmic energies",
  },
];

const STARS = [
  { top: "10%", left: "12%", size: 2, delay: 0 },
  { top: "18%", left: "34%", size: 1.5, delay: 0.7 },
  { top: "8%", left: "58%", size: 2, delay: 1.4 },
  { top: "24%", left: "78%", size: 1.5, delay: 0.4 },
  { top: "42%", left: "8%", size: 2, delay: 1.9 },
  { top: "55%", left: "44%", size: 1.5, delay: 1.1 },
  { top: "74%", left: "18%", size: 2, delay: 0.6 },
  { top: "82%", left: "52%", size: 1.5, delay: 1.6 },
  { top: "68%", left: "88%", size: 2, delay: 0.9 },
  { top: "36%", left: "92%", size: 1.5, delay: 2.2 },
];

const SPARKLE_STARS = [
  { top: "14%", left: "45%", delay: 0.3 },
  { top: "30%", left: "24%", delay: 1.2 },
  { top: "22%", left: "86%", delay: 0.8 },
  { top: "78%", left: "36%", delay: 1.7 },
];

const BG_ZODIAC_SIGNS = [
  "♈",
  "♉",
  "♊",
  "♋",
  "♌",
  "♍",
  "♎",
  "♏",
  "♐",
  "♑",
  "♒",
  "♓",
];

export default function FindRunningDashaSection() {
  const { isNight } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const editInput = (location.state as { editInput?: DashaFormInput } | null)
    ?.editInput;

  const [form, setForm] = useState<DashaFormInput>(
    () => editInput ?? DEFAULT_FORM,
  );
  const [placeQuery, setPlaceQuery] = useState<string>(
    () => editInput?.birthPlace ?? "",
  );
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);

  const citySuggestions = useMemo(() => {
    const q = placeQuery.trim().toLowerCase();
    if (!q) return INDIAN_CITIES.slice(0, 6);
    return INDIAN_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [placeQuery]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!form.birthDate) {
      nextErrors.birthDate = "Please select your birth date.";
    } else {
      const selected = new Date(`${form.birthDate}T00:00:00`);
      const today = new Date();
      if (Number.isNaN(selected.getTime()) || selected > today) {
        nextErrors.birthDate = "Birth date cannot be in the future.";
      }
    }
    if (!form.birthTime) {
      nextErrors.birthTime = "Please select your birth time.";
    }
    if (!form.birthPlace.trim()) {
      nextErrors.birthPlace = "Please select or enter your birthplace.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    const cleanInput: DashaFormInput = {
      ...form,
      name: form.name.trim(),
      birthPlace: form.birthPlace.trim(),
    };

    setIsSubmitting(true);
    saveDashaInputToSession(cleanInput);
    const query = serializeDashaInputToQuery(cleanInput);

    window.setTimeout(() => {
      navigate(`${PATHS.services.dashaResult}?${query}`, {
        state: { input: cleanInput },
      });
    }, 350);
  };

  const openPicker = (input: HTMLInputElement | null) => {
    if (!input) return;
    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
        return;
      } catch {
        // Fallback to focus
      }
    }
    input.focus();
  };

  const labelTone = isNight ? "text-[#F5C451]" : "text-[#9A6710]";
  const inputClasses = isNight
    ? "w-full rounded-full border border-white/15 bg-[#050505]/90 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-[#737373] focus:border-[#F5C451] focus:ring-2 focus:ring-[#F5C451]/30 focus:outline-none"
    : "w-full rounded-full border border-[#E5DDD0] bg-[#FAF7F2] py-2.5 pr-4 pl-10 text-sm text-[#1C1510] placeholder:text-[#8C7F72] focus:border-[#D97706] focus:ring-2 focus:ring-[#F5C451]/35 focus:outline-none";

  return (
    <section
      id="dasha-form-section"
      aria-labelledby="find-running-dasha-heading"
      className={`relative flex min-h-screen w-full scroll-mt-20 items-center overflow-hidden border-b border-(--tone-border) py-10 transition-colors duration-200 sm:py-20 ${isNight
        ? "bg-black text-white"
        : "bg-white text-ink-light"
        }`}
    >
      {/* Subtle Starfield & Twinkling Sparkles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {!isNight && (
          <>
            <div className="pointer-events-none absolute -top-20 left-[12%] h-96 w-96 rounded-full bg-radial from-[#F5C451]/25 via-[#FDE68A]/12 to-transparent blur-3xl" />
            <div className="pointer-events-none absolute right-[8%] -bottom-20 h-96 w-96 rounded-full bg-radial from-[#E3A82B]/20 via-[#FEF3C7]/14 to-transparent blur-3xl" />
          </>
        )}
        {STARS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              top: star.top,
              left: star.left,
              width: isNight ? star.size : star.size + 1.5,
              height: isNight ? star.size : star.size + 1.5,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: [0.35, 0.95, 0.35], y: [0, -3, 0] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                  duration: 3.6 + (idx % 3),
                  repeat: Infinity,
                  delay: star.delay,
                  ease: "easeInOut",
                }
            }
            className={`absolute rounded-full ${isNight
              ? "bg-[#FDE68A]"
              : "bg-[#B45309]/65 shadow-[0_0_8px_rgba(217,119,6,0.45)]"
              }`}
          />
        ))}

        {SPARKLE_STARS.map((sp, idx) => (
          <motion.span
            key={idx}
            style={{ top: sp.top, left: sp.left }}
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: [0.45, 1, 0.45], scale: [0.85, 1.25, 0.85] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                  duration: 3.2,
                  repeat: Infinity,
                  delay: sp.delay,
                  ease: "easeInOut",
                }
            }
            className={`absolute ${isNight
              ? "text-[10px] text-[#F5C451]"
              : "text-xs text-[#B45309]/85"
              }`}
          >
            ✦
          </motion.span>
        ))}
      </div>

      {/* Thin Curved Gold Arcs at Top-Left & Bottom-Right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 640"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          d="M -40 180 Q 45 20 260 -20"
          stroke={isNight ? "#E3A82B" : "#B8801A"}
          strokeOpacity={isNight ? "0.38" : "0.58"}
          strokeWidth={isNight ? "1.2" : "1.6"}
        />
        <path
          d="M 940 660 Q 1140 610 1230 440"
          stroke={isNight ? "#E3A82B" : "#B8801A"}
          strokeOpacity={isNight ? "0.35" : "0.55"}
          strokeWidth={isNight ? "1.2" : "1.6"}
        />
      </svg>

      {/* Small Planet in Top-Right Corner with Gold Rim Light */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full sm:-top-5 sm:-right-4 sm:h-28 sm:w-28 ${isNight
          ? "bg-radial from-[#1E1E1E] via-[#0B0B0B] to-black shadow-[inset_-4px_4px_14px_rgba(245,196,81,0.55),0_0_24px_rgba(227,168,43,0.18)]"
          : "bg-radial from-[#FEF3C7] via-[#E3A82B]/75 to-[#9A6710]/45 shadow-[inset_-5px_5px_14px_rgba(146,64,14,0.4),0_0_28px_rgba(217,119,6,0.3)]"
          }`}
      />

      {/* Large Faint Rotating Zodiac Wheel Behind Left Content */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 120, repeat: Infinity, ease: "linear" }
        }
        className={`pointer-events-none absolute top-8 left-[18%] h-85 w-85 sm:h-110 sm:w-110 ${isNight ? "text-[#F5C451]/14" : "text-[#9A6710]/30"
          }`}
        fill="none"
      >
        <circle cx="200" cy="200" r="188" stroke="currentColor" strokeWidth="1" />
        <circle
          cx="200"
          cy="200"
          r="152"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 4"
        />
        <circle cx="200" cy="200" r="102" stroke="currentColor" strokeWidth="0.8" />
        {BG_ZODIAC_SIGNS.map((sign, idx) => {
          const rad = (idx * 30 * Math.PI) / 180;
          return (
            <g key={sign}>
              <line
                x1={200 + Math.cos(rad) * 102}
                y1={200 + Math.sin(rad) * 102}
                x2={200 + Math.cos(rad) * 188}
                y2={200 + Math.sin(rad) * 188}
                stroke="currentColor"
                strokeWidth="0.7"
              />
              <text
                x={200 + Math.cos(rad + Math.PI / 12) * 170}
                y={200 + Math.sin(rad + Math.PI / 12) * 170}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="currentColor"
                fontSize="14"
                fontFamily="serif"
              >
                {sign}
              </text>
            </g>
          );
        })}
      </motion.svg>

      {/* Full-Screen Centered Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Content + Bottom Illustration */}
          <div className="relative lg:col-span-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
            >
              {/* Top Pill Badge */}
              <div
                className={`inline-flex items-center gap-2.5 rounded-full border px-3 py-1.5 backdrop-blur-md ${isNight
                  ? "border-[#E3A82B]/40 bg-black/75"
                  : "border-[#E3A82B]/50 bg-[#FAF7F2]/90"
                  }`}
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-[#F5C451] to-[#B8801A] text-xs font-bold text-[#1A1205] shadow-[0_0_12px_rgba(245,196,81,0.45)]">
                  ॐ
                </span>
                <span
                  className={`text-xs font-semibold tracking-wide ${isNight ? "text-[#F5C451]" : "text-[#9A6710]"
                    }`}
                >
                  Vedic Astrology Insights
                </span>
              </div>

              {/* Serif Two-Line Heading */}
              <h2
                id="find-running-dasha-heading"
                className={`mt-5 font-heading text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-[3.35rem] ${isNight ? "text-white" : "text-ink-light"
                  }`}
              >
                <span className="block">Find Your</span>
                <span className="block">
                  Running{" "}
                  <span className="bg-linear-to-r from-[#F5C451] via-[#E3A82B] to-[#B8801A] bg-clip-text text-transparent">
                    Dasha
                  </span>
                </span>
              </h2>
            </motion.div>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : 0.08,
              }}
              className={`mt-4 max-w-md text-sm leading-relaxed sm:text-base ${isNight ? "text-[#CBD5E1]" : "text-muted-light"
                }`}
            >
              Your moon&apos;s exact Nakshatra at birth sets your ongoing Dasha
              balance and reveals the map of your planetary journey.
            </motion.p>

            {/* Features + Illustration Side-by-Side */}
            <div className=" grid items-end gap-6 sm:grid-cols-12">
              <div className="space-y-4 sm:col-span-6">
                {FEATURE_ROWS.map((row, idx) => {
                  const Icon = row.icon;
                  return (
                    <motion.div
                      key={row.title}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.4,
                        delay: prefersReducedMotion ? 0 : 0.14 + idx * 0.08,
                      }}
                      className="flex items-center gap-3.5"
                    >
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-[0_0_14px_rgba(227,168,43,0.18)] ${isNight
                          ? "border-[#E3A82B]/55 bg-[#0A0A0A] text-[#F5C451]"
                          : "border-[#E3A82B]/60 bg-[#FAF7F2] text-[#B8801A]"
                          }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p
                          className={`text-sm font-bold ${isNight ? "text-white" : "text-ink-light"
                            }`}
                        >
                          {row.title}
                        </p>
                        <p
                          className={`text-xs ${isNight ? "text-[#A3A3A3]" : "text-muted-light"
                            }`}
                        >
                          {row.subtitle}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="sm:col-span-6 lg:-mr-6">
                <DashaScrollIllustration />
              </div>
            </div>
          </div>

          {/* Right Column: Glassmorphism Form Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.5,
              delay: prefersReducedMotion ? 0 : 0.1,
            }}
            className="relative mt-6 lg:col-span-6 lg:mt-4"
          >
            {/* Floating Gold Tab Header Overlapping Top Edge */}
            <div className="relative z-20 -mb-5 flex justify-center">
              <div className="relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-[#F5C451] via-[#E3A82B] to-[#B8801A] px-7 py-2.5 text-sm font-bold text-[#1A1205] shadow-[0_8px_24px_rgba(227,168,43,0.38)]">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Enter Birth Details</span>
                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ["-120%", "220%"] }}
                    transition={{
                      duration: 3.4,
                      repeat: Infinity,
                      repeatDelay: 2.5,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-12 -skew-x-12 bg-white/35 blur-[2px]"
                  />
                )}
              </div>
            </div>

            {/* Glass Card (White in Day, Black in Night) */}
            <div
              className={`relative rounded-xl border px-5 pt-10 pb-6 backdrop-blur-xl sm:px-7 sm:pb-7 ${isNight
                ? "border-[#E3A82B]/35 bg-[#0A0A0A]/85 shadow-[inset_0_1px_24px_rgba(245,196,81,0.08),0_20px_50px_rgba(0,0,0,0.75)]"
                : "border-border-light bg-white/90 shadow-[inset_0_1px_20px_rgba(245,196,81,0.08),0_20px_50px_rgba(28,21,16,0.08)]"
                }`}
            >
              <p
                className={`text-center text-xs sm:text-[13px] ${isNight ? "text-[#D4D4D4]" : "text-muted-light"
                  }`}
              >
                Fill in your birth information to calculate your running Dasha
              </p>

              {/* Thin Gold Divider with Diamond Sparkle */}
              <div
                aria-hidden="true"
                className="mt-3 flex items-center justify-center gap-2.5"
              >
                <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#E3A82B]/50" />
                <span className="text-xs text-[#E3A82B]">✦</span>
                <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#E3A82B]/50" />
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-5 space-y-4"
              >
                {/* Row 1: Full Name + Gender */}
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="dasha-name"
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${labelTone}`}
                    >
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Full Name</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User
                        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#E3A82B]"
                        aria-hidden="true"
                      />
                      <input
                        id="dasha-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, name: e.target.value }));
                          if (errors.name)
                            setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="e.g. Rahul Sharma"
                        className={inputClasses}
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500 dark:text-rose-300">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-6">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${labelTone}`}
                    >
                      <span aria-hidden="true">⚥</span>
                      <span>Gender</span>
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Gender"
                      className={`mt-1.5 grid grid-cols-2 rounded-full border p-1 ${isNight
                        ? "border-white/15 bg-[#050505]/90"
                        : "border-border-light bg-[#FAF7F2]"
                        }`}
                    >
                      {(["male", "female"] as DashaGender[]).map((g) => {
                        const active = form.gender === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                              setForm((p) => ({ ...p, gender: g }))
                            }
                            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-bold capitalize transition-all focus-visible:ring-2 focus-visible:ring-[#F5C451] focus-visible:outline-none ${active
                              ? "bg-linear-to-r from-[#F5C451] via-[#E3A82B] to-[#B8801A] text-[#1A1205] shadow-[0_2px_12px_rgba(245,196,81,0.35)]"
                              : isNight
                                ? "text-[#A3A3A3] hover:text-white"
                                : "text-muted-light hover:text-ink-light"
                              }`}
                          >
                            <span aria-hidden="true">
                              {g === "male" ? "♂" : "♀"}
                            </span>
                            <span>{g}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 2: Birth Date + Birth Time */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="dasha-dob"
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${labelTone}`}
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Birth Date</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Calendar
                        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#E3A82B]"
                        aria-hidden="true"
                      />
                      <input
                        ref={dateInputRef}
                        id="dasha-dob"
                        type="date"
                        value={form.birthDate}
                        max={TODAY_ISO}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, birthDate: e.target.value }));
                          if (errors.birthDate)
                            setErrors((p) => ({ ...p, birthDate: undefined }));
                        }}
                        className={`${inputClasses} pr-10 ${isNight ? "scheme-dark" : "scheme-light"
                          } [&::-webkit-calendar-picker-indicator]:opacity-0`}
                      />
                      <button
                        type="button"
                        aria-label="Open date picker"
                        onClick={() => openPicker(dateInputRef.current)}
                        className={`absolute top-1/2 right-3.5 -translate-y-1/2 hover:text-[#E3A82B] ${isNight ? "text-[#A3A3A3]" : "text-[#7C6D60]"
                          }`}
                      >
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {errors.birthDate && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500 dark:text-rose-300">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.birthDate}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="dasha-tob"
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${labelTone}`}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Birth Time</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Clock
                        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#E3A82B]"
                        aria-hidden="true"
                      />
                      <input
                        ref={timeInputRef}
                        id="dasha-tob"
                        type="time"
                        value={form.birthTime}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, birthTime: e.target.value }));
                          if (errors.birthTime)
                            setErrors((p) => ({ ...p, birthTime: undefined }));
                        }}
                        className={`${inputClasses} pr-10 ${isNight ? "scheme-dark" : "scheme-light"
                          } [&::-webkit-calendar-picker-indicator]:opacity-0`}
                      />
                      <button
                        type="button"
                        aria-label="Open time picker"
                        onClick={() => openPicker(timeInputRef.current)}
                        className={`absolute top-1/2 right-3.5 -translate-y-1/2 hover:text-[#E3A82B] ${isNight ? "text-[#A3A3A3]" : "text-[#7C6D60]"
                          }`}
                      >
                        <Clock className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {errors.birthTime && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500 dark:text-rose-300">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.birthTime}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 3: Birth Place Full Width */}
                <div className="relative">
                  <label
                    htmlFor="dasha-pob"
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${labelTone}`}
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Birth Place</span>
                  </label>
                  <div className="relative mt-1.5">
                    <MapPin
                      className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#E3A82B]"
                      aria-hidden="true"
                    />
                    <input
                      id="dasha-pob"
                      type="text"
                      autoComplete="off"
                      value={placeQuery}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => {
                        window.setTimeout(
                          () => setShowSuggestions(false),
                          160,
                        );
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlaceQuery(val);
                        setForm((p) => ({
                          ...p,
                          birthPlace: val,
                          lat: undefined,
                          lon: undefined,
                        }));
                        setShowSuggestions(true);
                        if (errors.birthPlace)
                          setErrors((p) => ({ ...p, birthPlace: undefined }));
                      }}
                      placeholder="Search city e.g. New Delhi, Mumbai, Jaipur"
                      className={inputClasses}
                    />
                  </div>

                  {showSuggestions && citySuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="City suggestions"
                      className={`absolute z-30 mt-1.5 max-h-52 w-full overflow-y-auto rounded-2xl border p-1.5 shadow-2xl ${isNight
                        ? "border-[#E3A82B]/35 bg-[#0A0A0A]"
                        : "border-border-light bg-white"
                        }`}
                    >
                      {citySuggestions.map((city) => (
                        <li key={`${city.name}-${city.state}`}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              const label = `${city.name}, ${city.state}`;
                              setPlaceQuery(label);
                              setForm((p) => ({
                                ...p,
                                birthPlace: label,
                                lat: city.lat,
                                lon: city.lon,
                              }));
                              setShowSuggestions(false);
                              setErrors((p) => ({
                                ...p,
                                birthPlace: undefined,
                              }));
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${isNight
                              ? "text-white hover:bg-[#F5C451]/15"
                              : "text-ink-light hover:bg-[#F5C451]/20"
                              }`}
                          >
                            <span className="font-medium">{city.name}</span>
                            <span
                              className={`text-xs ${isNight ? "text-[#A3A3A3]" : "text-muted-light"
                                }`}
                            >
                              {city.state}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {errors.birthPlace && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500 dark:text-rose-300">
                      <AlertCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errors.birthPlace}</span>
                    </p>
                  )}
                </div>

                {/* Full-Width Calculate Dasha CTA Button + Glowing Underline */}
                <div className="pt-2">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -1.5, scale: 1.01 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.99 }
                    }
                    className="group relative inline-flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-[#F5C451] via-[#E3A82B] to-[#B8801A] px-8 py-3 text-sm font-bold text-[#1A1205] shadow-[0_8px_26px_rgba(227,168,43,0.45)] transition-shadow hover:shadow-[0_10px_32px_rgba(245,196,81,0.6)] disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {!prefersReducedMotion && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-16 w-14 -skew-x-12 bg-white/35 blur-[2px] transition-transform duration-700 group-hover:translate-x-105"
                      />
                    )}
                    {isSubmitting ? (
                      <>
                        <Loader variant="button" size="md" label="Calculating Your Dasha..." />
                        <span>Calculating Your Dasha...</span>
                      </>
                    ) : (
                      <>
                        <Calculator className="h-4 w-4" aria-hidden="true" />
                        <span>Calculate Dasha</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </motion.button>

                  {/* Thin Glowing Gold Line Under Button */}
                  <div
                    aria-hidden="true"
                    className="mx-auto mt-3 h-px w-2/3 bg-linear-to-r from-transparent via-[#F5C451]/75 to-transparent shadow-[0_0_12px_rgba(245,196,81,0.6)]"
                  />
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
