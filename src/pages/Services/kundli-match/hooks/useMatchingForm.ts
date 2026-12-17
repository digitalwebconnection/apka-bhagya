import { useCallback, useRef, useState } from "react";
import type {
  MatchingFormErrors,
  MatchingFormState,
  MatchingTouchedState,
  PartnerDetails,
  PartnerFieldErrors,
  PartnerFieldKey,
  PartnerRole,
} from "../types/matching";

export const MATCHING_SESSION_KEY = "astro:kundliMatchingInput";

function createDefaultPartner(): PartnerDetails {
  return {
    name: "",
    day: "",
    month: "",
    year: "",
    hour: "10",
    minute: "30",
    ampm: "AM",
    unknownTime: false,
    place: null,
  };
}

export function createDefaultMatchingState(): MatchingFormState {
  return {
    boy: createDefaultPartner(),
    girl: createDefaultPartner(),
  };
}

function createDefaultTouched(): MatchingTouchedState {
  return {
    boy: { name: false, date: false, time: false, place: false },
    girl: { name: false, date: false, time: false, place: false },
  };
}

export function validateBirthDateParts(
  dayNum: number,
  monthNum: number,
  yearNum: number,
): { valid: true; date: Date } | { valid: false; error: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!Number.isInteger(yearNum) || yearNum < 1900) {
    return { valid: false, error: "Year must be 1900 or later." };
  }
  if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
    return { valid: false, error: "Month must be between 01 and 12." };
  }
  if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
    return { valid: false, error: "Enter a valid day (01–31)." };
  }
  const dt = new Date(yearNum, monthNum - 1, dayNum);
  if (
    dt.getFullYear() !== yearNum ||
    dt.getMonth() !== monthNum - 1 ||
    dt.getDate() !== dayNum
  ) {
    return { valid: false, error: "Please enter a valid calendar date." };
  }
  if (dt > today) {
    return { valid: false, error: "Birth date cannot be in the future." };
  }
  return { valid: true, date: dt };
}

export function validateBirthTimeParts(
  hourNum: number,
  minuteNum: number,
): { valid: true } | { valid: false; error: string } {
  if (!Number.isInteger(hourNum) || hourNum < 1 || hourNum > 12) {
    return { valid: false, error: "Hour must be between 01 and 12." };
  }
  if (!Number.isInteger(minuteNum) || minuteNum < 0 || minuteNum > 59) {
    return { valid: false, error: "Minutes must be between 00 and 59." };
  }
  return { valid: true };
}

export function validatePartnerField(
  details: PartnerDetails,
  field: PartnerFieldKey,
  label: "Boy's" | "Girl's",
): string | undefined {
  if (field === "name") {
    if (!details.name.trim() || details.name.trim().length < 2) {
      return `Enter ${label.toLowerCase()} full name (at least 2 characters).`;
    }
    return undefined;
  }

  if (field === "date") {
    if (!details.day || !details.month || !details.year) {
      return `Enter a valid ${label.toLowerCase()} birth date (DD / MM / YYYY).`;
    }
    const check = validateBirthDateParts(
      Number(details.day),
      Number(details.month),
      Number(details.year),
    );
    return check.valid ? undefined : check.error;
  }

  if (field === "time") {
    if (details.unknownTime) return undefined;
    if (!details.hour || !details.minute) {
      return `Enter ${label.toLowerCase()} birth time or check unknown time.`;
    }
    const check = validateBirthTimeParts(
      Number(details.hour),
      Number(details.minute),
    );
    return check.valid ? undefined : check.error;
  }

  if (field === "place") {
    if (!details.place) {
      return `Select ${label.toLowerCase()} birth city from the suggestions.`;
    }
    return undefined;
  }

  return undefined;
}

export function validatePartnerDetails(
  details: PartnerDetails,
  label: "Boy's" | "Girl's",
): PartnerFieldErrors {
  const next: PartnerFieldErrors = {};
  const fields: PartnerFieldKey[] = ["name", "date", "time", "place"];
  for (const field of fields) {
    const err = validatePartnerField(details, field, label);
    if (err) {
      next[field] = err;
    }
  }
  return next;
}

export function saveMatchingToSession(form: MatchingFormState): void {
  try {
    window.sessionStorage.setItem(MATCHING_SESSION_KEY, JSON.stringify(form));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function isValidStoredPartner(raw: unknown): raw is PartnerDetails {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Partial<PartnerDetails>;
  return (
    typeof candidate.name === "string" &&
    typeof candidate.day === "string" &&
    typeof candidate.month === "string" &&
    typeof candidate.year === "string" &&
    typeof candidate.hour === "string" &&
    typeof candidate.minute === "string" &&
    (candidate.ampm === "AM" || candidate.ampm === "PM") &&
    typeof candidate.unknownTime === "boolean"
  );
}

export function loadMatchingFromSession(): MatchingFormState | null {
  try {
    const raw = window.sessionStorage.getItem(MATCHING_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MatchingFormState>;
    if (
      !parsed ||
      !isValidStoredPartner(parsed.boy) ||
      !isValidStoredPartner(parsed.girl)
    ) {
      return null;
    }
    return {
      boy: parsed.boy,
      girl: parsed.girl,
    };
  } catch {
    return null;
  }
}

export type PartnerFieldRefs = Record<PartnerFieldKey, HTMLInputElement | null>;

export function useMatchingForm(initialState?: MatchingFormState | null) {
  const [form, setForm] = useState<MatchingFormState>(
    () => initialState ?? createDefaultMatchingState(),
  );
  const [errors, setErrors] = useState<MatchingFormErrors>({
    boy: {},
    girl: {},
  });
  const [touched, setTouched] = useState<MatchingTouchedState>(
    createDefaultTouched,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submissionReady, setSubmissionReady] =
    useState<MatchingFormState | null>(null);

  const boyRefs = useRef<PartnerFieldRefs>({
    name: null,
    date: null,
    time: null,
    place: null,
  });
  const girlRefs = useRef<PartnerFieldRefs>({
    name: null,
    date: null,
    time: null,
    place: null,
  });

  const markPartnerFieldTouched = useCallback(
    (role: PartnerRole, field: PartnerFieldKey) => {
      setTouched((prev) => {
        if (prev[role][field]) return prev;
        return {
          ...prev,
          [role]: { ...prev[role], [field]: true },
        };
      });
    },
    [],
  );

  const updatePartnerField = useCallback(
    <K extends keyof PartnerDetails>(
      role: PartnerRole,
      key: K,
      value: PartnerDetails[K],
    ) => {
      setSubmissionReady(null);
      setForm((prev) => {
        const nextPartner = { ...prev[role], [key]: value };
        const nextState = { ...prev, [role]: nextPartner };

        setErrors((errPrev) => {
          const partnerErrs = { ...errPrev[role] };
          const label = role === "boy" ? "Boy's" : "Girl's";

          if (key === "name" && partnerErrs.name) {
            const check = validatePartnerField(nextPartner, "name", label);
            if (!check) delete partnerErrs.name;
          } else if (
            (key === "day" || key === "month" || key === "year") &&
            partnerErrs.date
          ) {
            const check = validatePartnerField(nextPartner, "date", label);
            if (!check) delete partnerErrs.date;
          } else if (
            (key === "hour" ||
              key === "minute" ||
              key === "ampm" ||
              key === "unknownTime") &&
            partnerErrs.time
          ) {
            const check = validatePartnerField(nextPartner, "time", label);
            if (!check) delete partnerErrs.time;
          } else if (key === "place" && partnerErrs.place) {
            const check = validatePartnerField(nextPartner, "place", label);
            if (!check) delete partnerErrs.place;
          }

          return { ...errPrev, [role]: partnerErrs };
        });

        return nextState;
      });
    },
    [],
  );

  const setPartnerFieldError = useCallback(
    (
      role: PartnerRole,
      field: PartnerFieldKey,
      message: string | undefined,
    ) => {
      setErrors((prev) => {
        const nextRole = { ...prev[role] };
        if (message) {
          nextRole[field] = message;
        } else {
          delete nextRole[field];
        }
        return { ...prev, [role]: nextRole };
      });
    },
    [],
  );

  const validatePartnerFieldOnBlur = useCallback(
    (role: PartnerRole, field: PartnerFieldKey, overridePartner?: PartnerDetails) => {
      const details = overridePartner ?? form[role];
      const wasTouched = touched[role][field] || submittedOnce;
      if (!wasTouched) return;
      const label = role === "boy" ? "Boy's" : "Girl's";
      const err = validatePartnerField(details, field, label);
      setPartnerFieldError(role, field, err);
    },
    [form, touched, submittedOnce, setPartnerFieldError],
  );

  const validateAll = useCallback((): {
    isValid: boolean;
    errors: MatchingFormErrors;
  } => {
    const boyErrors = validatePartnerDetails(form.boy, "Boy's");
    const girlErrors = validatePartnerDetails(form.girl, "Girl's");
    const nextErrors: MatchingFormErrors = {
      boy: boyErrors,
      girl: girlErrors,
    };
    setErrors(nextErrors);
    setTouched({
      boy: { name: true, date: true, time: true, place: true },
      girl: { name: true, date: true, time: true, place: true },
    });
    const isValid =
      Object.keys(boyErrors).length === 0 &&
      Object.keys(girlErrors).length === 0;
    return { isValid, errors: nextErrors };
  }, [form]);

  const focusFirstError = useCallback((errs: MatchingFormErrors) => {
    const order: PartnerFieldKey[] = ["name", "date", "time", "place"];
    for (const key of order) {
      if (errs.boy[key]) {
        boyRefs.current[key]?.focus();
        return;
      }
    }
    for (const key of order) {
      if (errs.girl[key]) {
        girlRefs.current[key]?.focus();
        return;
      }
    }
  }, []);

  const registerPartnerRef = useCallback(
    (
      role: PartnerRole,
      field: PartnerFieldKey,
      el: HTMLInputElement | null,
    ) => {
      if (role === "boy") {
        boyRefs.current[field] = el;
      } else {
        girlRefs.current[field] = el;
      }
    },
    [],
  );

  return {
    form,
    setForm,
    errors,
    setErrors,
    touched,
    isSubmitting,
    setIsSubmitting,
    submittedOnce,
    setSubmittedOnce,
    submissionReady,
    setSubmissionReady,
    updatePartnerField,
    markPartnerFieldTouched,
    setPartnerFieldError,
    validatePartnerFieldOnBlur,
    validateAll,
    focusFirstError,
    registerPartnerRef,
  };
}
