import { useCallback, useRef, useState } from "react";
import { INDIAN_CITIES } from "../data/indianCities";
import type { CityOption, Gender, KundliFormInput } from "../types/kundli";

export const SESSION_STORAGE_KEY = "astro:freeKundliInput";

export const DEFAULT_FORM_INPUT: KundliFormInput = {
  name: "",
  gender: "male",
  day: "",
  month: "",
  year: "",
  hour: "10",
  minute: "30",
  ampm: "AM",
  unknownTime: false,
  place: null,
};

export type FormFieldKey = "name" | "place" | "date" | "time";

export type FormErrors = Partial<Record<FormFieldKey, string>>;

export function serializeFormToSearchParams(input: KundliFormInput): URLSearchParams {
  const params = new URLSearchParams();
  params.set("name", input.name.trim());
  params.set("gender", input.gender);
  params.set(
    "dob",
    `${input.year}-${input.month.padStart(2, "0")}-${input.day.padStart(2, "0")}`
  );
  params.set(
    "tob",
    input.unknownTime
      ? "unknown"
      : `${input.hour.padStart(2, "0")}:${input.minute.padStart(2, "0")}:${input.ampm}`
  );
  if (input.place) {
    params.set("place", input.place.id);
  }
  return params;
}

export function parseFormFromSearchParams(
  params: URLSearchParams
): KundliFormInput | null {
  const name = params.get("name");
  const dob = params.get("dob");
  const placeId = params.get("place");
  if (!name || !dob) return null;

  const [year, month, day] = dob.split("-");
  if (!year || !month || !day) return null;

  const genderRaw = params.get("gender");
  const gender: Gender =
    genderRaw === "female" || genderRaw === "other" ? genderRaw : "male";

  const tob = params.get("tob") ?? "unknown";
  const unknownTime = tob === "unknown";
  let hour = "12";
  let minute = "00";
  let ampm: "AM" | "PM" = "PM";

  if (!unknownTime) {
    const [h, m, ap] = tob.split(":");
    hour = h || "12";
    minute = m || "00";
    ampm = ap === "PM" ? "PM" : "AM";
  }

  const place: CityOption | null =
    INDIAN_CITIES.find((c) => c.id === placeId) ?? INDIAN_CITIES[0];

  return {
    name,
    gender,
    year,
    month: String(Number(month)),
    day: String(Number(day)),
    hour,
    minute,
    ampm,
    unknownTime,
    place,
  };
}

export function saveFormToSession(input: KundliFormInput): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(input));
  } catch {
    // Ignore storage errors
  }
}

export function loadFormFromSession(): KundliFormInput | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as KundliFormInput;
    if (!parsed || !parsed.name || !parsed.year) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isValidCalendarDate(y: number, m: number, d: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
    return false;
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) {
    return false;
  }
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function useKundliForm(initialInput?: KundliFormInput | null) {
  const [form, setForm] = useState<KundliFormInput>(
    () => initialInput ?? DEFAULT_FORM_INPUT
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const placeRef = useRef<HTMLInputElement | null>(null);
  const dayRef = useRef<HTMLSelectElement | null>(null);
  const hourRef = useRef<HTMLSelectElement | null>(null);

  const updateField = useCallback(
    <K extends keyof KundliFormInput>(key: K, value: KundliFormInput[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        if (key === "name" && prev.name) return { ...prev, name: undefined };
        if (key === "place" && prev.place) return { ...prev, place: undefined };
        if ((key === "day" || key === "month" || key === "year") && prev.date) {
          return { ...prev, date: undefined };
        }
        if (
          (key === "hour" || key === "minute" || key === "ampm" || key === "unknownTime") &&
          prev.time
        ) {
          return { ...prev, time: undefined };
        }
        return prev;
      });
    },
    []
  );

  const validate = useCallback((): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Please enter a name (at least 2 characters).";
    }

    if (!form.place) {
      nextErrors.place = "Please select a birth city from the suggestions list.";
    }

    const d = Number(form.day);
    const m = Number(form.month);
    const y = Number(form.year);
    if (!form.day || !form.month || !form.year || !isValidCalendarDate(y, m, d)) {
      nextErrors.date = "Please select a valid birth date.";
    } else {
      const candidate = new Date(y, m - 1, d);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (candidate > today) {
        nextErrors.date = "Birth date cannot be in the future.";
      }
    }

    if (!form.unknownTime) {
      const h = Number(form.hour);
      const min = Number(form.minute);
      if (
        !form.hour ||
        !form.minute ||
        Number.isNaN(h) ||
        Number.isNaN(min) ||
        h < 1 ||
        h > 12 ||
        min < 0 ||
        min > 59
      ) {
        nextErrors.time = "Please choose a valid birth time or mark time as unknown.";
      }
    }

    return nextErrors;
  }, [form]);

  const focusFirstError = useCallback((errs: FormErrors) => {
    if (errs.name) {
      nameRef.current?.focus();
    } else if (errs.place) {
      placeRef.current?.focus();
    } else if (errs.date) {
      dayRef.current?.focus();
    } else if (errs.time) {
      hourRef.current?.focus();
    }
  }, []);

  return {
    form,
    setForm,
    updateField,
    errors,
    setErrors,
    validate,
    focusFirstError,
    isSubmitting,
    setIsSubmitting,
    refs: { nameRef, placeRef, dayRef, hourRef },
  };
}
