import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Heart,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import AnimatedBeam from "../../../../components/ui/AnimatedBeam";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";
import { serializeMatchingToSearchParams } from "../utils/urlParams";
import PartnerDetailsCard from "../components/PartnerDetailsCard";
import {
  saveMatchingToSession,
  useMatchingForm,
  validatePartnerDetails,
} from "../hooks/useMatchingForm";
import {
  parseLoveQuery,
  type LoveCalculatorInput,
} from "../../love-calculator/utils/loveScore";
import {
  loadLoveMatchingHandoff,
  mapLoveInputToMatchingState,
} from "../../love-calculator/utils/matchingData";

export default function PartnerDetailsFormSection() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const loveHandoff = useMemo(() => {
    const stateObj = location.state as {
      fromLoveCalculator?: boolean;
      loveInput?: LoveCalculatorInput;
    } | null;
    const queryInput = parseLoveQuery(searchParams);
    const hasLoveSignal =
      Boolean(stateObj?.fromLoveCalculator) || Boolean(queryInput);
    if (!hasLoveSignal) return null;

    const loveInput =
      stateObj?.loveInput ?? queryInput ?? loadLoveMatchingHandoff();
    if (!loveInput) return null;

    const mapped = mapLoveInputToMatchingState(loveInput);
    const boyErrs = validatePartnerDetails(mapped.boy, "Boy's");
    const girlErrs = validatePartnerDetails(mapped.girl, "Girl's");
    const hasMissing =
      Object.keys(boyErrs).length > 0 || Object.keys(girlErrs).length > 0;
    return { mapped, boyErrs, girlErrs, hasMissing };
  }, [location.state, searchParams]);

  const [preparingReport] = useState(() =>
    Boolean(loveHandoff && !loveHandoff.hasMissing),
  );
  const [loveMissingNote] = useState(() =>
    Boolean(loveHandoff && loveHandoff.hasMissing),
  );
  const handoffHandledRef = useRef(false);

  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const boyCardRef = useRef<HTMLDivElement | null>(null);
  const heartHubRef = useRef<HTMLDivElement | null>(null);
  const girlCardRef = useRef<HTMLDivElement | null>(null);

  const {
    form,
    errors,
    isSubmitting,
    setIsSubmitting,
    submittedOnce,
    setSubmittedOnce,
    updatePartnerField,
    markPartnerFieldTouched,
    setPartnerFieldError,
    validatePartnerFieldOnBlur,
    validateAll,
    focusFirstError,
    registerPartnerRef,
  } = useMatchingForm(loveHandoff?.mapped);

  const isBoyReady = useMemo(
    () => Object.keys(validatePartnerDetails(form.boy, "Boy's")).length === 0,
    [form.boy],
  );
  const isGirlReady = useMemo(
    () => Object.keys(validatePartnerDetails(form.girl, "Girl's")).length === 0,
    [form.girl],
  );
  const bothReady = isBoyReady && isGirlReady;

  const totalErrorCount =
    Object.values(errors.boy).filter(Boolean).length +
    Object.values(errors.girl).filter(Boolean).length;

  // Auto-submit or focus first missing field when arriving from Love Calculator
  useEffect(() => {
    if (handoffHandledRef.current || !loveHandoff) return;
    handoffHandledRef.current = true;

    if (!loveHandoff.hasMissing) {
      saveMatchingToSession(loveHandoff.mapped);
      const params = serializeMatchingToSearchParams(loveHandoff.mapped);
      const timer = window.setTimeout(() => {
        navigate(`${PATHS.services.kundliMatchResult}?${params.toString()}`, {
          state: { input: loveHandoff.mapped },
          replace: true,
        });
      }, 650);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      focusFirstError({
        boy: loveHandoff.boyErrs,
        girl: loveHandoff.girlErrs,
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusFirstError, loveHandoff, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);

    const { isValid, errors: nextErrors } = validateAll();
    if (!isValid) {
      focusFirstError(nextErrors);
      return;
    }

    setIsSubmitting(true);
    window.dispatchEvent(new CustomEvent("kundli-match-celebrate"));
    saveMatchingToSession(form);
    const params = serializeMatchingToSearchParams(form);

    window.setTimeout(() => {
      setIsSubmitting(false);
      navigate(`${PATHS.services.kundliMatchResult}?${params.toString()}`, {
        state: { input: form },
      });
    }, 550);
  };

  return (
    <Section
      surface="alt"
      id="partner-details-form"
      className="relative scroll-mt-24 overflow-hidden border-t border-(--tone-border)/70 py-12 sm:py-16 lg:py-20"
    >
      {/* Soft ambient radial aura behind partner form */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(ellipse 70% 45% at 50% 45%, rgba(250, 204, 21, 0.06) 0%, rgba(124, 77, 43, 0.08) 42%, transparent 75%)"
            : "radial-gradient(ellipse 70% 45% at 50% 45%, rgba(254, 243, 199, 0.65) 0%, rgba(255, 251, 235, 0.4) 45%, transparent 78%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading with staggered BlurFade */}
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade delay={0} offset={10} blur="4px">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                isNight
                  ? "border-gold/35 bg-gold/10 text-gold"
                  : "border-brown/25 bg-[#FEF3C7]/80 text-brown"
              }`}
            >
              <Heart className="h-3 w-3" aria-hidden="true" />
              <span>Partner Compatibility</span>
            </span>
          </BlurFade>

          <BlurFade delay={0.07} offset={12} blur="5px">
            <h2
              id="partner-form-heading"
              className="mt-3 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl lg:text-4xl"
            >
              Enter Partner Birth Details
            </h2>
          </BlurFade>

          <BlurFade delay={0.14} offset={10} blur="4px">
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Add accurate birth details for both partners to prepare your
              Ashtakoota Guna Milan analysis.
            </p>
          </BlurFade>
        </div>

        {/* Polite Screen Reader Announcement */}
        <div className="sr-only" aria-live="polite">
          {isSubmitting ? "Calculating Kundli compatibility report..." : ""}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-labelledby="partner-form-heading"
          className="mt-9 space-y-7"
        >
          {/* Auto-submit loader or missing-fields note from Love Calculator */}
          <AnimatePresence>
            {preparingReport && (
              <motion.div
                key="preparing-love-report"
                role="status"
                aria-live="polite"
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-2xl items-center justify-center gap-3 rounded-2xl border border-gold/45 bg-gold/15 px-5 py-4 text-sm font-semibold text-(--tone-text)"
              >
                <Loader
                  variant="button"
                  size="md"
                  label="Preparing your report..."
                  className="text-gold"
                />
                <span>Preparing your report...</span>
              </motion.div>
            )}
            {!preparingReport && loveMissingNote && (
              <motion.div
                key="love-missing-note"
                role="status"
                aria-live="polite"
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border border-gold/45 bg-(--tone-surface) px-4 py-3.5 text-sm font-medium text-(--tone-text)"
              >
                <Sparkles
                  className="h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>Just add your birth time &amp; place to continue.</span>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Animated Form Error Alert Banner */}
          <AnimatePresence>
            {submittedOnce && totalErrorCount > 0 && (
              <motion.div
                key="form-error-alert"
                role="alert"
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3.5 text-sm text-(--tone-text)"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-red-500">
                    Please review {totalErrorCount}{" "}
                    {totalErrorCount === 1 ? "field" : "fields"} highlighted below
                  </p>
                  <p className="mt-0.5 text-xs text-(--tone-body)">
                    Both Boy&apos;s and Girl&apos;s full name, birth date, birth
                    time (or unknown), and birth city are required.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Side-by-Side Partner Cards with Animated Beams & Pulsing Heart/Link Medallion */}
          <div
            ref={gridContainerRef}
            className="relative grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-7"
          >
            {/* Desktop Bidirectional Animated Energy Beams */}
            <AnimatedBeam
              className="z-0 hidden lg:block"
              containerRef={gridContainerRef}
              fromRef={boyCardRef}
              toRef={heartHubRef}
              curvature={-28}
              duration={bothReady ? 2.6 : 4.4}
              pathWidth={2}
              pathColor={isNight ? "#FACC15" : "#7C4D2B"}
              pathOpacity={0.22}
              gradientStartColor={bothReady ? "#34D399" : "#FACC15"}
              gradientStopColor="#D97706"
            />
            <AnimatedBeam
              className="z-0 hidden lg:block"
              containerRef={gridContainerRef}
              fromRef={girlCardRef}
              toRef={heartHubRef}
              curvature={28}
              reverse
              delay={0.6}
              duration={bothReady ? 2.6 : 4.4}
              pathWidth={2}
              pathColor={isNight ? "#FACC15" : "#7C4D2B"}
              pathOpacity={0.22}
              gradientStartColor={bothReady ? "#34D399" : "#FACC15"}
              gradientStopColor="#D97706"
            />

            <motion.div
              ref={boyCardRef}
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -20 }
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.5,
                ease: "easeOut",
              }}
              className="relative z-10 h-full"
            >
              <PartnerDetailsCard
                role="boy"
                details={form.boy}
                errors={errors.boy}
                isNight={isNight}
                onRegisterRef={registerPartnerRef}
                onUpdateField={updatePartnerField}
                onMarkTouched={markPartnerFieldTouched}
                onSetFieldError={setPartnerFieldError}
                onBlurField={validatePartnerFieldOnBlur}
              />
            </motion.div>

            {/* Center Heart / Link Medallion */}
            <div className="relative z-10 flex items-center justify-center py-1 lg:py-0">
              <div className="flex w-full items-center justify-center gap-3 lg:w-auto lg:flex-col">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-linear-to-r from-transparent via-gold/45 to-gold/25 lg:h-16 lg:w-px lg:bg-linear-to-b"
                />
                <motion.div
                  ref={heartHubRef}
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.8 }
                  }
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 280, damping: 20 }
                  }
                  className="relative flex items-center justify-center"
                >
                  {/* Soft breathing pulse aura */}
                  {!prefersReducedMotion && (
                    <motion.span
                      animate={{
                        scale: bothReady ? [1, 1.38, 1] : [1, 1.24, 1],
                        opacity: bothReady ? [0.35, 0.78, 0.35] : [0.22, 0.52, 0.22],
                      }}
                      transition={{
                        duration: bothReady ? 2.1 : 3.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className={`pointer-events-none absolute inset-0 rounded-full blur-xs ${
                        bothReady
                          ? "bg-emerald-400/35 ring-1 ring-emerald-400/45"
                          : "bg-gold/25 ring-1 ring-gold/40"
                      }`}
                    />
                  )}

                  <div
                    className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border shadow-lg transition-colors duration-300 ${
                      bothReady
                        ? isNight
                          ? "border-emerald-400/70 bg-(--tone-card) text-emerald-300 shadow-[0_0_28px_rgba(52,211,153,0.28)]"
                          : "border-emerald-500/50 bg-white text-emerald-700 shadow-[0_10px_28px_rgba(16,185,129,0.2)]"
                        : isNight
                          ? "border-gold/55 bg-(--tone-card) text-gold shadow-[0_0_24px_rgba(250,204,21,0.18)]"
                          : "border-brown/30 bg-white text-brown shadow-[0_10px_24px_rgba(124,77,43,0.14)]"
                    }`}
                  >
                    <motion.div
                      animate={
                        bothReady && !prefersReducedMotion
                          ? { scale: [1, 1.16, 1] }
                          : { scale: 1 }
                      }
                      transition={
                        bothReady && !prefersReducedMotion
                          ? {
                              duration: 1.4,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                          : { duration: 0.2 }
                      }
                    >
                      <Heart className="h-5 w-5 fill-current/15" />
                    </motion.div>
                    <span
                      className={`absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
                        isNight
                          ? "border-gold/50 bg-card-dark text-gold"
                          : "border-border-light bg-[#FEF3C7] text-brown"
                      }`}
                    >
                      <Link2 className="h-2.5 w-2.5" />
                    </span>
                  </div>
                </motion.div>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-linear-to-l from-transparent via-gold/45 to-gold/25 lg:h-16 lg:w-px lg:bg-linear-to-t"
                />
              </div>
            </div>

            <motion.div
              ref={girlCardRef}
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 20 }
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.08,
                ease: "easeOut",
              }}
              className="relative z-10 h-full"
            >
              <PartnerDetailsCard
                role="girl"
                details={form.girl}
                errors={errors.girl}
                isNight={isNight}
                onRegisterRef={registerPartnerRef}
                onUpdateField={updatePartnerField}
                onMarkTouched={markPartnerFieldTouched}
                onSetFieldError={setPartnerFieldError}
                onBlurField={validatePartnerFieldOnBlur}
              />
            </motion.div>
          </div>

          {/* Centered Shimmer + Glow Submit CTA */}
          <div className="flex flex-col items-center gap-3 pt-2">
            <div className="group/cta relative inline-flex w-full justify-center sm:w-auto">
              {/* Ambient Glow behind button */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-1 rounded-full bg-linear-to-r from-gold/60 via-amber-400/50 to-gold/60 blur-lg transition-opacity duration-300 ${
                  bothReady
                    ? "opacity-75 group-hover/cta:opacity-100"
                    : "opacity-35 group-hover/cta:opacity-75"
                }`}
              />

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={
                  prefersReducedMotion || isSubmitting
                    ? undefined
                    : { scale: 1.025 }
                }
                whileTap={
                  prefersReducedMotion || isSubmitting
                    ? undefined
                    : { scale: 0.98 }
                }
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                className={`relative inline-flex min-h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gold px-10 py-3.5 text-sm font-semibold text-black disabled:cursor-wait disabled:opacity-75 sm:w-auto ${
                  isNight
                    ? "shadow-[0_10px_30px_-6px_rgba(250,204,21,0.45)]"
                    : "shadow-[0_10px_30px_-6px_rgba(250,204,21,0.75)]"
                }`}
              >
                {/* Animated shimmer sheen sweep */}
                {!prefersReducedMotion && !isSubmitting && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: "-140%" }}
                    animate={{ x: ["-140%", "240%"] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      repeatDelay: 2.6,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-18 bg-linear-to-r from-transparent via-white/55 to-transparent"
                  />
                )}

                <span className="relative z-10 inline-flex items-center gap-2.5">
                  {isSubmitting ? (
                    <>
                      <Loader variant="button" size="md" label="Matching Kundlis..." />
                      <span>Matching Kundlis...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Match Kundli</span>
                    </>
                  )}
                </span>
              </motion.button>
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs text-(--tone-body)">
              <ShieldCheck
                className={`h-3.5 w-3.5 ${isNight ? "text-gold" : "text-brown"}`}
                aria-hidden="true"
              />
              <span>Private &amp; instant · No signup required</span>
            </p>
          </div>
        </form>
      </div>
    </Section>
  );
}
