import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Briefcase, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import Loader from "../../../../components/common/Loader";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import PartnerCard from "../components/PartnerCard";
import {
  FIELD_ORDER,
  createEmptyInput,
  saveInput,
  serializeInputToParams,
  validateAll,
  validateField,
} from "../utils/validation";
import type {
  BusinessMatchErrors,
  BusinessMatchInput,
  PartnerFieldKey,
  PartnerInput,
  PartnerKey,
} from "../types/partner";

const LABELS: Record<PartnerKey, string> = { partner1: "Partner 1's", partner2: "Partner 2's" };

export const RESULT_PATH = PATHS.services.businessPartnerMatchResult;

// Temporary sample data for quick testing
const TEST_SAMPLE: BusinessMatchInput = {
  partner1: {
    name: "Aarav Mehta",
    birthDate: "1992-08-14",
    birthTime: "09:30",
    gender: "male",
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
  partner2: {
    name: "Priya Sharma",
    birthDate: "1994-11-22",
    birthTime: "14:45",
    gender: "female",
    place: {
      id: "bengaluru-in",
      name: "Bengaluru",
      state: "Karnataka",
      country: "India",
      displayName: "Bengaluru, Karnataka, India",
      lat: 12.9716,
      lon: 77.5946,
      timeZone: "Asia/Kolkata",
    },
  },
};

export default function PartnerFormSection() {
  const navigate = useNavigate();
  const reduced = Boolean(useReducedMotion());
  const [form, setForm] = useState<BusinessMatchInput>(createEmptyInput);
  const [errors, setErrors] = useState<BusinessMatchErrors>({ partner1: {}, partner2: {} });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const refs = useRef<Record<PartnerKey, Partial<Record<PartnerFieldKey, HTMLElement | null>>>>({
    partner1: {},
    partner2: {},
  });

  const update = useCallback(
    <K extends keyof PartnerInput>(who: PartnerKey, key: K, v: PartnerInput[K]) => {
      setForm((prev) => {
        const next = { ...prev, [who]: { ...prev[who], [key]: v } };
        const fieldMap: Record<keyof PartnerInput, PartnerFieldKey> = {
          name: "name", birthDate: "date", birthTime: "time", place: "place", gender: "gender",
        };
        const f = fieldMap[key];
        // Clear an error as soon as the field becomes valid
        setErrors((e) =>
          e[who][f] && !validateField(next[who], f, LABELS[who])
            ? { ...e, [who]: { ...e[who], [f]: undefined } }
            : e,
        );
        return next;
      });
    },
    [],
  );

  const blur = useCallback(
    (who: PartnerKey, f: PartnerFieldKey) => {
      setForm((cur) => {
        const msg = validateField(cur[who], f, LABELS[who]);
        // Only surface errors once the user interacted with / submitted the field
        const touched =
          submitted ||
          (f === "name" && cur[who].name !== "") ||
          (f === "date" && cur[who].birthDate !== "") ||
          (f === "time" && cur[who].birthTime !== "");
        if (touched) setErrors((e) => ({ ...e, [who]: { ...e[who], [f]: msg } }));
        return cur;
      });
    },
    [submitted],
  );

  const totalErrors =
    Object.values(errors.partner1).filter(Boolean).length +
    Object.values(errors.partner2).filter(Boolean).length;

  const handleAutoFill = () => {
    setForm(TEST_SAMPLE);
    setErrors({ partner1: {}, partner2: {} });
    setSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const { isValid, errors: next } = validateAll(form);
    setErrors(next);
    if (!isValid) {
      for (const who of ["partner1", "partner2"] as PartnerKey[]) {
        for (const f of FIELD_ORDER) {
          if (next[who][f]) {
            refs.current[who][f]?.focus();
            return;
          }
        }
      }
      return;
    }
    setLoading(true);
    saveInput(form);
    const query = serializeInputToParams(form).toString();
    window.setTimeout(() => navigate(`${RESULT_PATH}?${query}`, { state: { input: form } }), 600);
  };

  return (
    <Section
      surface="alt"
      id="partner-form"
      className="relative scroll-mt-24 border-t border-(--tone-border)/70 py-12 sm:py-16 lg:py-20"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade delay={0} offset={10} blur="4px">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-brown uppercase dark:text-gold">
              <Briefcase className="h-3 w-3" aria-hidden="true" />
              Partner Details
            </span>
          </BlurFade>
          <BlurFade delay={0.07} offset={12} blur="5px">
            <h2 id="partner-form-heading" className="mt-3 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl lg:text-4xl">
              Enter Both Partners' Birth Details
            </h2>
          </BlurFade>
          <BlurFade delay={0.14} offset={10} blur="4px">
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Accurate birth details give a more reliable co-founder compatibility report.
            </p>
          </BlurFade>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-labelledby="partner-form-heading" className="mt-9 space-y-7">
          <div className="sr-only" aria-live="polite">{loading ? "Preparing your business match report…" : ""}</div>

          <AnimatePresence>
            {submitted && totalErrors > 0 && (
              <motion.div
                role="alert"
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3.5 text-sm"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                <p className="font-semibold text-red-500">
                  Please review {totalErrors} {totalErrors === 1 ? "field" : "fields"} highlighted below.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-7">
            {(["partner1", "partner2"] as PartnerKey[]).map((who, i) => (
              <motion.div
                key={who}
                initial={reduced ? { opacity: 1 } : { opacity: 0, x: i === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduced ? 0 : 0.5, ease: "easeOut" }}
                className="h-full"
              >
                <PartnerCard
                  index={(i + 1) as 1 | 2}
                  value={form[who]}
                  errors={errors[who]}
                  onChange={(k, v) => update(who, k, v)}
                  onBlurField={(f) => blur(who, f)}
                  registerRef={(f, el) => {
                    refs.current[who][f] = el;
                  }}
                />
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3 pt-2">
            <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={loading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-6 py-3.5 text-xs font-semibold text-brown transition-colors hover:bg-gold/20 disabled:opacity-60 dark:text-gold sm:w-auto"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                Auto-Fill Test Data
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-10 py-3.5 text-sm font-semibold text-black shadow-[0_10px_30px_-6px_rgba(250,204,21,0.6)] transition-transform hover:scale-[1.025] active:scale-[0.98] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader variant="button" size="md" label="Analysing Partners…" />
                    Analysing Partners…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Check Business Match
                  </>
                )}
              </button>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-(--tone-body)">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Private &amp; instant · No signup required
            </p>
          </div>
        </form>
      </div>
    </Section>
  );
}
