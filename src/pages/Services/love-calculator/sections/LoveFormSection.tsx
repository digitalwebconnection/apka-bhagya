import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  User,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { TiltGlowCard } from "../../../../components/ui/TiltGlowCard";
import { useTheme } from "../../../../hooks/useTheme";
import CityAutocomplete from "../components/CityAutocomplete";
import LoveHeartLoader from "../components/LoveHeartLoader";
import {
  serializeLoveQuery,
  type LoveCalculatorInput,
  type LoveGender,
} from "../utils/loveScore";
import {
  clearLoveMatchingHandoff,
  isValidIsoDob,
  saveLoveMatchingHandoff,
} from "../utils/matchingData";

function PartnerMiniAvatar({ gender }: { gender: LoveGender }) {
  const src =
    gender === "male"
      ? "/images/love-calculator/boy-love.jpg"
      : "/images/love-calculator/girl-love.jpg";

  return (
    <img
      src={src}
      alt={gender === "male" ? "Male avatar" : "Female avatar"}
      className="h-11 w-11 shrink-0 rounded-full border-2 border-gold/60 bg-white object-cover object-top shadow-sm"
    />
  );
}

interface FormErrors {
  yourName?: string;
  yourDob?: string;
  yourBirthTime?: string;
  yourLocation?: string;
  partnerName?: string;
  partnerDob?: string;
  partnerBirthTime?: string;
  partnerLocation?: string;
}

export default function LoveFormSection() {
  const navigate = useNavigate();
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const baseId = useId();

  const yourNameRef = useRef<HTMLInputElement>(null);
  const yourDobRef = useRef<HTMLInputElement>(null);
  const yourTimeRef = useRef<HTMLInputElement>(null);
  const yourLocRef = useRef<HTMLInputElement>(null);
  const partnerNameRef = useRef<HTMLInputElement>(null);
  const partnerDobRef = useRef<HTMLInputElement>(null);
  const partnerTimeRef = useRef<HTMLInputElement>(null);
  const partnerLocRef = useRef<HTMLInputElement>(null);

  const [yourName, setYourName] = useState("");
  const [yourGender, setYourGender] = useState<LoveGender>("male");
  const [yourDob, setYourDob] = useState("");
  const [yourBirthTime, setYourBirthTime] = useState("");
  const [yourLocation, setYourLocation] = useState("");

  const [partnerName, setPartnerName] = useState("");
  const [partnerGender, setPartnerGender] = useState<LoveGender>("female");
  const [partnerDob, setPartnerDob] = useState("");
  const [partnerBirthTime, setPartnerBirthTime] = useState("");
  const [partnerLocation, setPartnerLocation] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const yourReady =
    yourName.trim().length >= 2 &&
    isValidIsoDob(yourDob).valid &&
    Boolean(yourBirthTime) &&
    yourLocation.trim().length >= 2;

  const partnerReady =
    partnerName.trim().length >= 2 &&
    isValidIsoDob(partnerDob).valid &&
    Boolean(partnerBirthTime) &&
    partnerLocation.trim().length >= 2;

  const bothReady = yourReady && partnerReady;

  const swapPartners = () => {
    setYourName(partnerName);
    setPartnerName(yourName);
    setYourGender(partnerGender);
    setPartnerGender(yourGender);
    setYourDob(partnerDob);
    setPartnerDob(yourDob);
    setYourBirthTime(partnerBirthTime);
    setPartnerBirthTime(yourBirthTime);
    setYourLocation(partnerLocation);
    setPartnerLocation(yourLocation);
    setErrors({});
  };

  const clearError = (key: keyof FormErrors) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: FormErrors = {};
    if (yourName.trim().length < 2) {
      nextErrors.yourName = "Enter your name (at least 2 characters).";
    }
    const yourDobCheck = yourDob
      ? isValidIsoDob(yourDob)
      : { valid: false, error: "Select your birth date." };
    if (!yourDobCheck.valid) {
      nextErrors.yourDob = yourDobCheck.error;
    }
    if (!yourBirthTime) {
      nextErrors.yourBirthTime = "Enter your birth time.";
    }
    if (yourLocation.trim().length < 2) {
      nextErrors.yourLocation = "Enter your birth place.";
    }

    if (partnerName.trim().length < 2) {
      nextErrors.partnerName = "Enter partner's name (at least 2 characters).";
    }
    const partnerDobCheck = partnerDob
      ? isValidIsoDob(partnerDob)
      : { valid: false, error: "Select partner's birth date." };
    if (!partnerDobCheck.valid) {
      nextErrors.partnerDob = partnerDobCheck.error;
    }
    if (!partnerBirthTime) {
      nextErrors.partnerBirthTime = "Enter partner's birth time.";
    }
    if (partnerLocation.trim().length < 2) {
      nextErrors.partnerLocation = "Enter partner's birth place.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstRef = (
        [
          [nextErrors.yourName, yourNameRef],
          [nextErrors.yourDob, yourDobRef],
          [nextErrors.yourBirthTime, yourTimeRef],
          [nextErrors.yourLocation, yourLocRef],
          [nextErrors.partnerName, partnerNameRef],
          [nextErrors.partnerDob, partnerDobRef],
          [nextErrors.partnerBirthTime, partnerTimeRef],
          [nextErrors.partnerLocation, partnerLocRef],
        ] as const
      ).find(([err]) => Boolean(err))?.[1];
      firstRef?.current?.focus();
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload: LoveCalculatorInput = {
      yourName: yourName.trim(),
      yourGender,
      yourDob,
      yourBirthTime,
      yourLocation: yourLocation.trim(),
      partnerName: partnerName.trim(),
      partnerGender,
      partnerDob,
      partnerBirthTime,
      partnerLocation: partnerLocation.trim(),
    };

    clearLoveMatchingHandoff();
    saveLoveMatchingHandoff(payload);
    const query = serializeLoveQuery(payload);

    window.setTimeout(() => {
      setIsSubmitting(false);
      navigate(`${PATHS.services.loveCalculatorResult}?${query}`, {
        state: { input: payload },
      });
    }, 1450);
  };

  return (
    <Section
      surface="alt"
      id="love-calculator-form"
      className="relative scroll-mt-24 overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(ellipse 70% 45% at 50% 45%, rgba(250, 204, 21, 0.06) 0%, rgba(236, 72, 153, 0.07) 42%, transparent 75%)"
            : "radial-gradient(ellipse 70% 45% at 50% 45%, rgba(254, 243, 199, 0.65) 0%, rgba(255, 241, 242, 0.45) 45%, transparent 78%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade delay={0} offset={10} blur="4px">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                isNight
                  ? "border-gold/35 bg-gold/10 text-gold"
                  : "border-brown/25 bg-[#FEF3C7]/80 text-brown"
              }`}
            >
              <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>Compatibility Check</span>
            </span>
          </BlurFade>

          <BlurFade delay={0.06} offset={12} blur="5px">
            <h2
              id={`${baseId}-form-heading`}
              className="mt-3 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl lg:text-4xl"
            >
              Enter Partner Birth Details
            </h2>
          </BlurFade>

          <BlurFade delay={0.12} offset={10} blur="4px">
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Enter name, birth date, born time, and birth location for both
              partners for accurate Love Score &amp; 36 Gun Matching.
            </p>
          </BlurFade>
        </div>

        {/* Live Couple Connection Bar + Quick Sample */}
        <BlurFade delay={0.14}>
          <div className="mx-auto mt-7 flex max-w-xl flex-wrap items-center justify-center gap-3">
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.94, y: 8 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className={`relative flex flex-1 items-center justify-between gap-3 overflow-hidden rounded-full border bg-(--tone-surface)/90 px-4 py-2 shadow-sm backdrop-blur-md transition-all duration-500 ${
                bothReady
                  ? "border-rose-400/60 shadow-lg shadow-rose-500/15"
                  : "border-(--tone-border)"
              }`}
            >
              {/* Soft shimmer sweep across the bar */}
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: "-120%" }}
                  animate={{ x: "320%" }}
                  transition={{
                    repeat: Infinity,
                    duration: 3.6,
                    ease: "easeInOut",
                    repeatDelay: 2.2,
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/4 skew-x-[-20deg] bg-linear-to-r from-transparent via-rose-400/15 to-transparent"
                />
              )}

              <motion.div
                animate={
                  prefersReducedMotion ? undefined : { y: [0, -2.5, 0] }
                }
                transition={{
                  repeat: Infinity,
                  duration: 3.2,
                  ease: "easeInOut",
                }}
                className="relative z-10 flex min-w-0 items-center gap-2"
              >
                <PartnerMiniAvatar gender={yourGender} />
                <span className="truncate text-xs font-bold text-(--tone-text)">
                  {yourName.trim() || "You"}
                </span>
              </motion.div>

              {/* Connecting dashed line: left */}
              <span
                aria-hidden="true"
                className="relative z-0 hidden h-px flex-1 overflow-hidden sm:block"
              >
                <span className="absolute inset-0 border-t border-dashed border-rose-400/40" />
                {!prefersReducedMotion && (
                  <motion.span
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{
                      repeat: Infinity,
                      duration: bothReady ? 1.2 : 2.4,
                      ease: "linear",
                    }}
                    className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-rose-500 to-transparent"
                  />
                )}
              </span>

              <div className="relative z-10 flex shrink-0 items-center justify-center">
                {/* Expanding love pulse rings */}
                {!prefersReducedMotion && (
                  <>
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 2.1], opacity: [0.45, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: bothReady ? 1.4 : 2.4,
                        ease: "easeOut",
                      }}
                      className="absolute h-8 w-8 rounded-full bg-rose-500/40"
                    />
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 2.1], opacity: [0.35, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: bothReady ? 1.4 : 2.4,
                        ease: "easeOut",
                        delay: 0.7,
                      }}
                      className="absolute h-8 w-8 rounded-full bg-gold/40"
                    />
                  </>
                )}

                <motion.span
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : bothReady
                        ? { scale: [1, 1.25, 1, 1.15, 1] }
                        : { scale: [1, 1.08, 1] }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: bothReady ? 1.1 : 2.2,
                    ease: "easeInOut",
                  }}
                  className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${
                    bothReady
                      ? "bg-rose-500 text-white shadow-md shadow-rose-500/40"
                      : "bg-rose-500/15 text-rose-500"
                  }`}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </motion.span>
              </div>

              {/* Connecting dashed line: right */}
              <span
                aria-hidden="true"
                className="relative z-0 hidden h-px flex-1 overflow-hidden sm:block"
              >
                <span className="absolute inset-0 border-t border-dashed border-gold/50" />
                {!prefersReducedMotion && (
                  <motion.span
                    initial={{ x: "100%" }}
                    animate={{ x: "-100%" }}
                    transition={{
                      repeat: Infinity,
                      duration: bothReady ? 1.2 : 2.4,
                      ease: "linear",
                    }}
                    className="absolute inset-y-0 right-0 w-1/3 bg-linear-to-l from-transparent via-gold to-transparent"
                  />
                )}
              </span>

              <motion.div
                animate={
                  prefersReducedMotion ? undefined : { y: [0, -2.5, 0] }
                }
                transition={{
                  repeat: Infinity,
                  duration: 3.2,
                  ease: "easeInOut",
                  delay: 0.6,
                }}
                className="relative z-10 flex min-w-0 items-center gap-2"
              >
                <span className="truncate text-xs font-bold text-(--tone-text)">
                  {partnerName.trim() || "Partner"}
                </span>
                <PartnerMiniAvatar gender={partnerGender} />
              </motion.div>
            </motion.div>

          
          </div>
        </BlurFade>

        <div className="sr-only" aria-live="polite">
          {isSubmitting ? "Calculating your love compatibility score..." : ""}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-labelledby={`${baseId}-form-heading`}
          className="mt-8 space-y-6"
        >
          {/* 3D Tilt Partner Cards + Swap Button */}
          <div className="grid items-stretch gap-5 lg:grid-cols-11">
            {/* Partner 01 Card */}
            <BlurFade delay={0.08} className="h-full lg:col-span-5">
              <TiltGlowCard
                as="div"
                maxTilt={5}
                perspective={1100}
                scale={1.01}
                glowSize={320}
                glowColor="#FACC15"
                accentColor="#FACC15"
                padding="md"
                className="h-full rounded-3xl border border-(--tone-border) bg-(--tone-card)/95 shadow-sm"
                contentClassName="space-y-7"
                icon={<PartnerMiniAvatar gender={yourGender} />}
                subtitle={
                  <span className="text-[10px] font-bold tracking-[0.18em] text-gold uppercase">
                    Partner 01
                  </span>
                }
                title={
                  <span className="font-heading text-lg font-bold text-(--tone-text)">
                    Your Details
                  </span>
                }
                badge={
                  yourReady ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ready</span>
                    </span>
                  ) : null
                }
              >
                <div>
                  <label
                    htmlFor={`${baseId}-your-name`}
                    className="block text-xs font-semibold text-(--tone-text)"
                  >
                    Your Name{" "}
                    <span aria-hidden="true" className="text-rose-500">
                      *
                    </span>
                  </label>
                  <div className="relative mt-2">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                      aria-hidden="true"
                    />
                    <input
                      ref={yourNameRef}
                      id={`${baseId}-your-name`}
                      name="yourName"
                      type="text"
                      required
                      autoComplete="given-name"
                      value={yourName}
                      onChange={(e) => {
                        setYourName(e.target.value);
                        if (e.target.value.trim().length >= 2) {
                          clearError("yourName");
                        }
                      }}
                      placeholder="e.g. Aarav"
                      aria-invalid={Boolean(errors.yourName)}
                      aria-describedby={
                        errors.yourName ? `${baseId}-your-name-err` : undefined
                      }
                      className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2.5 pr-3.5 pl-10 text-sm text-(--tone-text) transition-all placeholder:text-(--tone-body)/55 focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                    />
                  </div>
                  {errors.yourName && (
                    <p
                      id={`${baseId}-your-name-err`}
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {errors.yourName}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="block text-xs font-semibold text-(--tone-text)">
                    Gender
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-(--tone-border) bg-(--tone-surface) p-1">
                    {(["male", "female"] as const).map((g) => {
                      const active = yourGender === g;
                      return (
                        <label
                          key={g}
                          className={`relative flex cursor-pointer items-center justify-center rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${
                            active
                              ? "text-black"
                              : "text-(--tone-body) hover:text-(--tone-text)"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${baseId}-your-gender-pill`}
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : {
                                      type: "spring",
                                      stiffness: 400,
                                      damping: 30,
                                    }
                              }
                              className="absolute inset-0 rounded-lg bg-gold"
                            />
                          )}
                          <input
                            type="radio"
                            name="yourGender"
                            value={g}
                            checked={active}
                            onChange={() => setYourGender(g)}
                            className="sr-only"
                          />
                          <span className="relative z-10">{g}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${baseId}-your-dob`}
                      className="block text-xs font-semibold text-(--tone-text)"
                    >
                      Birth Date{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <div className="relative mt-2">
                      <Calendar
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                        aria-hidden="true"
                      />
                      <input
                        ref={yourDobRef}
                        id={`${baseId}-your-dob`}
                        name="yourDob"
                        type="date"
                        required
                        value={yourDob}
                        onChange={(e) => {
                          setYourDob(e.target.value);
                          if (isValidIsoDob(e.target.value).valid) {
                            clearError("yourDob");
                          }
                        }}
                        aria-invalid={Boolean(errors.yourDob)}
                        aria-describedby={
                          errors.yourDob ? `${baseId}-your-dob-err` : undefined
                        }
                        className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2 pr-3 pl-9 text-xs text-(--tone-text) transition-all focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                      />
                    </div>
                    {errors.yourDob && (
                      <p
                        id={`${baseId}-your-dob-err`}
                        role="alert"
                        className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {errors.yourDob}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${baseId}-your-time`}
                      className="block text-xs font-semibold text-(--tone-text)"
                    >
                      Born Time{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <div className="relative mt-2">
                      <Clock
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                        aria-hidden="true"
                      />
                      <input
                        ref={yourTimeRef}
                        id={`${baseId}-your-time`}
                        name="yourBirthTime"
                        type="time"
                        required
                        value={yourBirthTime}
                        onChange={(e) => {
                          setYourBirthTime(e.target.value);
                          if (e.target.value) clearError("yourBirthTime");
                        }}
                        aria-invalid={Boolean(errors.yourBirthTime)}
                        aria-describedby={
                          errors.yourBirthTime
                            ? `${baseId}-your-time-err`
                            : undefined
                        }
                        className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2 pr-3 pl-9 text-xs text-(--tone-text) transition-all focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                      />
                    </div>
                    {errors.yourBirthTime && (
                      <p
                        id={`${baseId}-your-time-err`}
                        role="alert"
                        className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {errors.yourBirthTime}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-your-location`}
                    className="block text-xs font-semibold text-(--tone-text)"
                  >
                    Birth Location{" "}
                    <span aria-hidden="true" className="text-rose-500">
                      *
                    </span>
                  </label>
                  <CityAutocomplete
                    id={`${baseId}-your-location`}
                    name="yourLocation"
                    value={yourLocation}
                    onChange={(val) => {
                      setYourLocation(val);
                      if (val.trim().length >= 2) {
                        clearError("yourLocation");
                      }
                    }}
                    inputRef={yourLocRef}
                    placeholder="e.g. New Delhi, Delhi, India"
                    accent="gold"
                    ariaInvalid={Boolean(errors.yourLocation)}
                    ariaDescribedBy={
                      errors.yourLocation
                        ? `${baseId}-your-loc-err`
                        : undefined
                    }
                  />
                  {errors.yourLocation && (
                    <p
                      id={`${baseId}-your-loc-err`}
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {errors.yourLocation}
                    </p>
                  )}
                </div>
              </TiltGlowCard>
            </BlurFade>

            {/* Center Swap Partners Button */}
            <div className="flex items-center justify-center lg:col-span-1">
              <button
                type="button"
                onClick={swapPartners}
                aria-label="Swap partner details"
                title="Swap Partner 01 and Partner 02"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-(--tone-border) bg-(--tone-surface) text-(--tone-text) shadow-sm transition-all hover:scale-105 hover:border-gold hover:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Partner 02 Card */}
            <BlurFade delay={0.12} className="h-full lg:col-span-5">
              <TiltGlowCard
                as="div"
                maxTilt={5}
                perspective={1100}
                scale={1.01}
                glowSize={320}
                glowColor="#EC4899"
                accentColor="#EC4899"
                padding="md"
                className="h-full rounded-3xl border border-(--tone-border) bg-(--tone-card)/95 shadow-sm"
                contentClassName="space-y-7"
                icon={<PartnerMiniAvatar gender={partnerGender} />}
                subtitle={
                  <span className="text-[10px] font-bold tracking-[0.18em] text-rose-500 uppercase">
                    Partner 02
                  </span>
                }
                title={
                  <span className="font-heading text-lg font-bold text-(--tone-text)">
                    Partner&apos;s Details
                  </span>
                }
                badge={
                  partnerReady ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ready</span>
                    </span>
                  ) : null
                }
              >
                <div>
                  <label
                    htmlFor={`${baseId}-partner-name`}
                    className="block text-xs font-semibold text-(--tone-text)"
                  >
                    Partner&apos;s Name{" "}
                    <span aria-hidden="true" className="text-rose-500">
                      *
                    </span>
                  </label>
                  <div className="relative mt-2">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                      aria-hidden="true"
                    />
                    <input
                      ref={partnerNameRef}
                      id={`${baseId}-partner-name`}
                      name="partnerName"
                      type="text"
                      required
                      value={partnerName}
                      onChange={(e) => {
                        setPartnerName(e.target.value);
                        if (e.target.value.trim().length >= 2) {
                          clearError("partnerName");
                        }
                      }}
                      placeholder="e.g. Ananya"
                      aria-invalid={Boolean(errors.partnerName)}
                      aria-describedby={
                        errors.partnerName
                          ? `${baseId}-partner-name-err`
                          : undefined
                      }
                      className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2.5 pr-3.5 pl-10 text-sm text-(--tone-text) transition-all placeholder:text-(--tone-body)/55 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/25 focus:outline-none"
                    />
                  </div>
                  {errors.partnerName && (
                    <p
                      id={`${baseId}-partner-name-err`}
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {errors.partnerName}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="block text-xs font-semibold text-(--tone-text)">
                    Gender
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-(--tone-border) bg-(--tone-surface) p-1">
                    {(["male", "female"] as const).map((g) => {
                      const active = partnerGender === g;
                      return (
                        <label
                          key={g}
                          className={`relative flex cursor-pointer items-center justify-center rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${
                            active
                              ? "text-white"
                              : "text-(--tone-body) hover:text-(--tone-text)"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${baseId}-partner-gender-pill`}
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : {
                                      type: "spring",
                                      stiffness: 400,
                                      damping: 30,
                                    }
                              }
                              className="absolute inset-0 rounded-lg bg-linear-to-r from-rose-500 to-pink-500"
                            />
                          )}
                          <input
                            type="radio"
                            name="partnerGender"
                            value={g}
                            checked={active}
                            onChange={() => setPartnerGender(g)}
                            className="sr-only"
                          />
                          <span className="relative z-10">{g}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${baseId}-partner-dob`}
                      className="block text-xs font-semibold text-(--tone-text)"
                    >
                      Birth Date{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <div className="relative mt-2">
                      <Calendar
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                        aria-hidden="true"
                      />
                      <input
                        ref={partnerDobRef}
                        id={`${baseId}-partner-dob`}
                        name="partnerDob"
                        type="date"
                        required
                        value={partnerDob}
                        onChange={(e) => {
                          setPartnerDob(e.target.value);
                          if (isValidIsoDob(e.target.value).valid) {
                            clearError("partnerDob");
                          }
                        }}
                        aria-invalid={Boolean(errors.partnerDob)}
                        aria-describedby={
                          errors.partnerDob
                            ? `${baseId}-partner-dob-err`
                            : undefined
                        }
                        className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2 pr-3 pl-9 text-xs text-(--tone-text) transition-all focus:border-rose-500 focus:ring-2 focus:ring-rose-500/25 focus:outline-none"
                      />
                    </div>
                    {errors.partnerDob && (
                      <p
                        id={`${baseId}-partner-dob-err`}
                        role="alert"
                        className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {errors.partnerDob}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${baseId}-partner-time`}
                      className="block text-xs font-semibold text-(--tone-text)"
                    >
                      Born Time{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <div className="relative mt-2">
                      <Clock
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
                        aria-hidden="true"
                      />
                      <input
                        ref={partnerTimeRef}
                        id={`${baseId}-partner-time`}
                        name="partnerBirthTime"
                        type="time"
                        required
                        value={partnerBirthTime}
                        onChange={(e) => {
                          setPartnerBirthTime(e.target.value);
                          if (e.target.value) clearError("partnerBirthTime");
                        }}
                        aria-invalid={Boolean(errors.partnerBirthTime)}
                        aria-describedby={
                          errors.partnerBirthTime
                            ? `${baseId}-partner-time-err`
                            : undefined
                        }
                        className="w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2 pr-3 pl-9 text-xs text-(--tone-text) transition-all focus:border-rose-500 focus:ring-2 focus:ring-rose-500/25 focus:outline-none"
                      />
                    </div>
                    {errors.partnerBirthTime && (
                      <p
                        id={`${baseId}-partner-time-err`}
                        role="alert"
                        className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {errors.partnerBirthTime}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-partner-location`}
                    className="block text-xs font-semibold text-(--tone-text)"
                  >
                    Birth Location{" "}
                    <span aria-hidden="true" className="text-rose-500">
                      *
                    </span>
                  </label>
                  <CityAutocomplete
                    id={`${baseId}-partner-location`}
                    name="partnerLocation"
                    value={partnerLocation}
                    onChange={(val) => {
                      setPartnerLocation(val);
                      if (val.trim().length >= 2) {
                        clearError("partnerLocation");
                      }
                    }}
                    inputRef={partnerLocRef}
                    placeholder="e.g. Mumbai, Maharashtra, India"
                    accent="rose"
                    ariaInvalid={Boolean(errors.partnerLocation)}
                    ariaDescribedBy={
                      errors.partnerLocation
                        ? `${baseId}-partner-loc-err`
                        : undefined
                    }
                  />
                  {errors.partnerLocation && (
                    <p
                      id={`${baseId}-partner-loc-err`}
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {errors.partnerLocation}
                    </p>
                  )}
                </div>
              </TiltGlowCard>
            </BlurFade>
          </div>

          {/* Submit CTA */}
          <BlurFade delay={0.16}>
            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-13 w-full max-w-md cursor-pointer items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-amber-500 via-rose-500 to-pink-600 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isSubmitting ? (
                  <>
                    <Loader variant="button" size="lg" label="Calculating Love Score..." />
                    <span>Calculating Love Score...</span>
                  </>
                ) : (
                  <>
                    <Heart className="h-5 w-5 fill-white" aria-hidden="true" />
                    <span>Check Love Compatibility</span>
                  </>
                )}
              </button>
              <p className="text-xs text-(--tone-body)">
                Instant Love Score · Elemental Resonance · 36 Gun Ready
              </p>
            </div>
          </BlurFade>
        </form>
      </div>

      {/* Full-Page Love Calculation Loader */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            key="love-calculating-fullpage"
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-(--tone-bg) px-6 text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isNight
                  ? "radial-gradient(circle at 50% 45%, rgba(244, 63, 94, 0.16) 0%, rgba(250, 204, 21, 0.08) 38%, transparent 70%)"
                  : "radial-gradient(circle at 50% 45%, rgba(254, 226, 226, 0.75) 0%, rgba(254, 243, 199, 0.45) 40%, transparent 72%)",
              }}
            />

            <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
              <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
                {!prefersReducedMotion && (
                  <>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 8,
                        ease: "linear",
                      }}
                      className="absolute inset-0 rounded-full border border-dashed border-gold/45"
                    />
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: -360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 5,
                        ease: "linear",
                      }}
                      className="absolute inset-5 rounded-full border-2 border-rose-500/20 border-t-rose-500 border-r-gold"
                    />
                  </>
                )}

                <div className="relative z-10 flex items-center gap-4">
                  <img
                    src={
                      yourGender === "male"
                        ? "/images/love-calculator/boy-love.jpg"
                        : "/images/love-calculator/girl-love.jpg"
                    }
                    alt={yourName.trim()}
                    className="h-16 w-16 rounded-full border-2 border-gold bg-white object-cover object-top shadow-lg sm:h-20 sm:w-20"
                  />

                  <motion.span
                    aria-hidden="true"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scale: [1, 1.22, 1] }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 0.9,
                      ease: "easeInOut",
                    }}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/35"
                  >
                    <Heart className="h-6 w-6 fill-current" />
                  </motion.span>

                  <img
                    src={
                      partnerGender === "male"
                        ? "/images/love-calculator/boy-love.jpg"
                        : "/images/love-calculator/girl-love.jpg"
                    }
                    alt={partnerName.trim()}
                    className="h-16 w-16 rounded-full border-2 border-rose-500 bg-white object-cover object-top shadow-lg sm:h-20 sm:w-20"
                  />
                </div>
              </div>

              <span className="mt-2 text-xs font-bold tracking-[0.22em] text-gold uppercase">
                Calculating Love Compatibility
              </span>

              <h3 className="mt-2 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl">
                {yourName.trim()} &amp; {partnerName.trim()}
              </h3>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-(--tone-body)">
                Aligning name vibrations, elemental chemistry &amp; Vedic
                compatibility...
              </p>

              <div className="mt-6 flex justify-center">
                <LoveHeartLoader />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
