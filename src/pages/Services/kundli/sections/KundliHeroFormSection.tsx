import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  ShieldCheck,
  User,
} from "lucide-react";
import Loader from "../../../../components/common/Loader";
import Section from "../../../../components/ui/Section";
import { useTheme } from "../../../../hooks/useTheme";
import HeroGlassy3DScene from "../components/HeroGlassy3DScene";
import RefractiveGlassCard from "../components/RefractiveGlassCard";
import { INDIAN_CITIES } from "../data/indianCities";
import {
  loadFormFromSession,
  saveFormToSession,
  serializeFormToSearchParams,
  useKundliForm,
} from "../hooks/useKundliForm";
import type { CityOption, Gender, KundliFormInput } from "../types/kundli";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const HOURS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
const MINUTES = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0"),
);

function formatDateMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  return `${digits.slice(0, 2)} / ${digits.slice(2, 4)} / ${digits.slice(4)}`;
}

function formatDateFromParts(day: string, month: string, year: string): string {
  if (!day || !month || !year) return "";
  return `${day.padStart(2, "0")} / ${month.padStart(2, "0")} / ${year.padStart(4, "0")}`;
}

function validateBirthDateParts(
  dayNum: number,
  monthNum: number,
  yearNum: number,
): { valid: true; date: Date } | { valid: false; error: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (yearNum < 1900) {
    return { valid: false, error: "Year must be 1900 or later." };
  }
  if (monthNum < 1 || monthNum > 12) {
    return { valid: false, error: "Month must be between 01 and 12." };
  }
  if (dayNum < 1 || dayNum > 31) {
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

function formatTimeMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} : ${digits.slice(2)}`;
}

function formatTimeFromParts(hour: string, minute: string): string {
  if (!hour && !minute) return "";
  return `${(hour || "12").padStart(2, "0")} : ${(minute || "00").padStart(2, "0")}`;
}

function validateBirthTimeParts(
  hourNum: number,
  minuteNum: number,
): { valid: true } | { valid: false; error: string } {
  if (hourNum < 1 || hourNum > 12) {
    return { valid: false, error: "Hour must be between 01 and 12." };
  }
  if (minuteNum < 0 || minuteNum > 59) {
    return { valid: false, error: "Minutes must be between 00 and 59." };
  }
  return { valid: true };
}

export default function KundliHeroFormSection() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isNight } = useTheme();

  const stateInput = (location.state as { editInput?: KundliFormInput } | null)
    ?.editInput;

  const {
    form,
    updateField,
    errors,
    setErrors,
    validate,
    focusFirstError,
    isSubmitting,
    setIsSubmitting,
    refs,
  } = useKundliForm(stateInput ?? loadFormFromSession());

  const [placeQuery, setPlaceQuery] = useState(
    () => (stateInput ?? loadFormFromSession())?.place?.displayName ?? "",
  );
  const [placeOpen, setPlaceOpen] = useState(false);
  const [activeCityIdx, setActiveCityIdx] = useState(-1);
  const [submittedOnce, setSubmittedOnce] = useState(false);

  // Birth Date input + calendar popup state
  const [dateText, setDateText] = useState(() =>
    formatDateFromParts(form.day, form.month, form.year),
  );
  const [dateError, setDateError] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    if (form.year && form.month) {
      return new Date(Number(form.year), Number(form.month) - 1, 1);
    }
    return new Date(1995, 0, 1);
  });
  const dateContainerRef = useRef<HTMLDivElement | null>(null);
  const dateTriggerRef = useRef<HTMLDivElement | null>(null);
  const calendarPortalRef = useRef<HTMLDivElement | null>(null);
  const [calendarPos, setCalendarPos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  // Birth Time input + time picker popup state
  const [timeText, setTimeText] = useState(() =>
    formatTimeFromParts(form.hour, form.minute),
  );
  const [timeError, setTimeError] = useState<string | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  const timeContainerRef = useRef<HTMLDivElement | null>(null);
  const timeTriggerRef = useRef<HTMLDivElement | null>(null);
  const timePortalRef = useRef<HTMLDivElement | null>(null);
  const [timePos, setTimePos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const computePopupPos = useCallback(
    (
      anchorEl: HTMLElement | null,
      popupEl: HTMLElement | null,
      fallbackWidth: number,
      fallbackHeight: number,
    ) => {
      if (!anchorEl) return null;
      const rect = anchorEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const popupWidth = popupEl?.offsetWidth || fallbackWidth;
      const popupHeight = popupEl?.offsetHeight || fallbackHeight;
      const left = Math.max(12, Math.min(rect.left, vw - popupWidth - 12));
      const spaceBelow = vh - rect.bottom;
      const spaceAbove = rect.top;
      const openAbove = spaceBelow < popupHeight + 8 && spaceAbove > spaceBelow;
      const top = openAbove
        ? Math.max(12, rect.top - popupHeight - 8)
        : rect.bottom + 8;
      return { top, left };
    },
    [],
  );

  useLayoutEffect(() => {
    if (!calendarOpen) return;
    const sync = () =>
      setCalendarPos(
        computePopupPos(
          dateTriggerRef.current,
          calendarPortalRef.current,
          320,
          300,
        ),
      );
    sync();
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [calendarOpen, calendarMonth, computePopupPos]);

  useLayoutEffect(() => {
    if (!timeOpen) return;
    const sync = () =>
      setTimePos(
        computePopupPos(
          timeTriggerRef.current,
          timePortalRef.current,
          252,
          250,
        ),
      );
    sync();
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [timeOpen, computePopupPos]);

  const selectedDate = useMemo(() => {
    if (!form.day || !form.month || !form.year) return undefined;
    const res = validateBirthDateParts(
      Number(form.day),
      Number(form.month),
      Number(form.year),
    );
    return res.valid ? res.date : undefined;
  }, [form.day, form.month, form.year]);

  // Close date/time popups on outside click or Escape key
  useEffect(() => {
    if (!calendarOpen && !timeOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        calendarOpen &&
        dateContainerRef.current &&
        !dateContainerRef.current.contains(target) &&
        !(
          calendarPortalRef.current &&
          calendarPortalRef.current.contains(target)
        )
      ) {
        setCalendarOpen(false);
      }
      if (
        timeOpen &&
        timeContainerRef.current &&
        !timeContainerRef.current.contains(target) &&
        !(timePortalRef.current && timePortalRef.current.contains(target))
      ) {
        setTimeOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCalendarOpen(false);
        setTimeOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [calendarOpen, timeOpen]);

  const handleDateInputChange = (rawValue: string) => {
    const masked = formatDateMask(rawValue);
    setDateText(masked);

    const digits = masked.replace(/\D/g, "");
    if (digits.length === 8) {
      const d = Number(digits.slice(0, 2));
      const m = Number(digits.slice(2, 4));
      const y = Number(digits.slice(4, 8));
      const check = validateBirthDateParts(d, m, y);
      if (check.valid) {
        setDateError(null);
        updateField("day", String(d));
        updateField("month", String(m));
        updateField("year", String(y));
        setCalendarMonth(new Date(y, m - 1, 1));
      } else if ("error" in check) {
        setDateError(check.error);
        updateField("day", "");
        updateField("month", "");
        updateField("year", "");
      }
    } else {
      setDateError(null);
      if (form.day || form.month || form.year) {
        updateField("day", "");
        updateField("month", "");
        updateField("year", "");
      }
    }
  };

  const handleDateInputBlur = () => {
    const digits = dateText.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 8) {
      setDateError("Enter complete date as DD / MM / YYYY.");
    }
  };

  const handleCalendarSelect = (picked: Date | undefined) => {
    if (!picked) return;
    const d = picked.getDate();
    const m = picked.getMonth() + 1;
    const y = picked.getFullYear();
    const check = validateBirthDateParts(d, m, y);
    if ("error" in check) {
      setDateError(check.error);
      return;
    }
    setDateError(null);
    updateField("day", String(d));
    updateField("month", String(m));
    updateField("year", String(y));
    setDateText(formatDateFromParts(String(d), String(m), String(y)));
    setCalendarMonth(new Date(y, m - 1, 1));
    setCalendarOpen(false);
  };

  const handleTimeInputChange = (rawValue: string) => {
    const masked = formatTimeMask(rawValue);
    setTimeText(masked);

    const digits = masked.replace(/\D/g, "");
    if (digits.length === 4) {
      const h = Number(digits.slice(0, 2));
      const m = Number(digits.slice(2, 4));
      const check = validateBirthTimeParts(h, m);
      if (check.valid) {
        setTimeError(null);
        updateField("hour", String(h).padStart(2, "0"));
        updateField("minute", String(m).padStart(2, "0"));
      } else if ("error" in check) {
        setTimeError(check.error);
      }
    } else {
      setTimeError(null);
    }
  };

  const handleTimeInputBlur = () => {
    if (form.unknownTime) return;
    const digits = timeText.replace(/\D/g, "");
    if (digits.length === 0) {
      setTimeError("Enter birth time in hh : mm format.");
      return;
    }
    if (digits.length < 4) {
      setTimeError("Enter complete time as hh : mm.");
      return;
    }
    const h = Number(digits.slice(0, 2));
    const m = Number(digits.slice(2, 4));
    const check = validateBirthTimeParts(h, m);
    if ("error" in check) {
      setTimeError(check.error);
    } else {
      setTimeError(null);
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      setTimeText(`${hh} : ${mm}`);
      updateField("hour", hh);
      updateField("minute", mm);
    }
  };

  const handlePickTime = (nextHour: string, nextMinute: string) => {
    setTimeError(null);
    updateField("hour", nextHour);
    updateField("minute", nextMinute);
    setTimeText(`${nextHour} : ${nextMinute}`);
  };

  const filteredCities = useMemo(() => {
    const q = placeQuery.trim().toLowerCase();
    if (!q) return INDIAN_CITIES.slice(0, 8);
    return INDIAN_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.displayName.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [placeQuery]);

  const [todayDate] = useState(() => new Date());
  const [prevPlaceQuery, setPrevPlaceQuery] = useState(placeQuery);
  if (prevPlaceQuery !== placeQuery) {
    setPrevPlaceQuery(placeQuery);
    setActiveCityIdx(-1);
  }

  const selectCity = (city: CityOption) => {
    updateField("place", city);
    setPlaceQuery(city.displayName);
    setPlaceOpen(false);
    setActiveCityIdx(-1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setIsSubmitting(true);
    saveFormToSession(form);
    const params = serializeFormToSearchParams(form);

    window.setTimeout(() => {
      setIsSubmitting(false);
      navigate(`${PATHS.services.kundliResult}?${params.toString()}`, {
        state: { input: form },
      });
    }, 550);
  };

  const errorList = Object.entries(errors).filter(
    (pair): pair is [string, string] => Boolean(pair[1]),
  );

  const controlShadowClass = isNight
    ? "shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
    : "shadow-[0_3px_12px_rgba(28,21,16,0.1)]";

  const inputGroupClass =
    `flex min-h-[46px] w-full items-center overflow-hidden rounded-xl border border-(--tone-border) bg-(--tone-surface)/85 ${controlShadowClass} transition-all focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/15`;

  const formattedDateBadge = useMemo(() => {
    if (!selectedDate) return null;
    const d = String(selectedDate.getDate()).padStart(2, "0");
    const m = SHORT_MONTHS[selectedDate.getMonth()];
    const y = selectedDate.getFullYear();
    return `${d} ${m} ${y}`;
  }, [selectedDate]);

  return (
    <Section
      surface="base"
      id="kundli-form-section"
      className="relative overflow-hidden py-10 sm:py-14 lg:py-16"
    >
      {/* Subtle background orbital rings behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-130 w-130 rounded-full border border-gold/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 right-[-2%] h-97.5 w-97.5 rounded-full border border-dashed border-gold/20"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* TOP HERO ROW: Left Title & Details, Right 3D Earth + Kundli + Orbital Circles */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Title & Details */}
          <div className="lg:col-span-6">
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex items-center gap-1.5 text-xs text-(--tone-body)"
            >
              <Link to="/" className="transition-colors hover:text-gold">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-medium text-(--tone-text)">
                Free Kundli
              </span>
            </nav>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              Free Kundli Online By Date of Birth
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-(--tone-body) sm:text-lg">
              Get your Janma Kundli, planetary positions, dashas, and divisional
              charts explained in plain words.
            </p>

            {/* Editorial trust bar (no pills or sparkles) */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-(--tone-border)/70 py-2.5 text-xs font-medium text-(--tone-text)">
              <span className="inline-flex items-center gap-1.5">
                <Check
                  className={`h-3.5 w-3.5 ${isNight ? "text-gold" : "text-brown"}`}
                  aria-hidden="true"
                />
                <span>100% Free</span>
              </span>
              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px bg-(--tone-border) sm:inline-block"
              />
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className={`h-3.5 w-3.5 ${isNight ? "text-gold" : "text-brown"}`}
                  aria-hidden="true"
                />
                <span>No Signup Required</span>
              </span>
              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px bg-(--tone-border) sm:inline-block"
              />
              <span className="inline-flex items-center gap-1.5">
                <Lock
                  className={`h-3.5 w-3.5 ${isNight ? "text-gold" : "text-brown"}`}
                  aria-hidden="true"
                />
                <span>Private &amp; Local</span>
              </span>
            </div>

            {/* Quick action link to form */}
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                href="#kundli-birth-form"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-black shadow-md transition-transform hover:scale-[1.02]"
              >
                <span>Enter Birth Details</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <span className="text-xs text-(--tone-body)">
                Lagna • Navamsa • KP • Ashtakvarga • 16+ Charts • Dasha
              </span>
            </div>
          </div>

          {/* Right: 3D Celestial Earth + Background Circles + Glassy Kundli */}
          <div className="relative flex items-center justify-center lg:col-span-6">
            {/* Soft cosmic halo + background circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full bg-radial from-gold/15 via-brown/5 to-transparent blur-2xl"
            />
            <div className="w-full">
              <HeroGlassy3DScene isNight={isNight} />
            </div>
          </div>
        </div>

        {/* BOTTOM FULL-WIDTH FORM STUDIO */}
        <div id="kundli-birth-form" className="mt-10 scroll-mt-24 lg:mt-12">
          <RefractiveGlassCard isNight={isNight} className="p-5 sm:p-7 lg:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-(--tone-border)/70 pb-4">
              <div>
                <h2 className="font-heading text-xl font-semibold text-(--tone-text) sm:text-2xl">
                  Enter Birth Details
                </h2>
                <p className="mt-0.5 text-xs text-(--tone-body)">
                  Fields marked with <span className="text-gold">*</span> are
                  required
                </p>
              </div>
            </div>

            {submittedOnce && errorList.length > 0 && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-(--tone-text)"
              >
                <div className="flex items-center gap-2 font-semibold text-red-500">
                  <AlertCircle
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Please check the following fields:</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs text-(--tone-body)">
                  {errorList.map(([key, msg]) => (
                    <li key={key}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.5fr)] lg:gap-7">
                {/* LEFT COLUMN: ABOUT YOU */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-gold/80 uppercase">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>About You</span>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="kundli-name"
                      className="mb-1.5 block text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
                    >
                      Full Name <span className="text-gold">*</span>
                    </label>
                    <div className={inputGroupClass}>
                      <span className="flex h-full items-center border-r border-(--tone-border)/60 px-3 text-(--tone-body)">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <input
                        ref={refs.nameRef}
                        id="kundli-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "kundli-name-error" : undefined
                        }
                        className="h-full w-full bg-transparent px-3.5 py-2.5 text-sm text-(--tone-text) placeholder:text-(--tone-body)/65 focus:outline-none"
                      />
                    </div>
                    {errors.name && (
                      <p
                        id="kundli-name-error"
                        className="mt-1.5 text-xs text-red-500"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Gender */}
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold tracking-wide text-(--tone-text) uppercase">
                      Gender <span className="text-gold">*</span>
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Gender"
                      className={`grid min-h-11.5 grid-cols-3 gap-1 rounded-xl border border-(--tone-border) bg-(--tone-surface)/85 p-1 ${controlShadowClass}`}
                    >
                      {(
                        [
                          { id: "male", label: "Male" },
                          { id: "female", label: "Female" },
                          { id: "other", label: "Other" },
                        ] as Array<{ id: Gender; label: string }>
                      ).map((opt) => {
                        const active = form.gender === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateField("gender", opt.id)}
                            className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                              active
                                ? "bg-(--tone-btn-bg) text-(--tone-btn-text) shadow-sm"
                                : "text-(--tone-body) hover:text-(--tone-text)"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* VERTICAL / MOBILE HORIZONTAL DIVIDER */}
                <div
                  aria-hidden="true"
                  className="h-px bg-gold/15 lg:h-auto lg:w-px"
                />

                {/* RIGHT COLUMN: BIRTH DETAILS */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-gold/80 uppercase">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Birth Details</span>
                  </div>

                  {/* Birth Place (Full Width) */}
                  <div className="relative">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="kundli-place"
                        className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
                      >
                        Birth Place <span className="text-gold">*</span>
                      </label>
                      {form.place && (
                        <span className="rounded-md bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold tabular-nums">
                          {form.place.lat.toFixed(2)}°N,{" "}
                          {form.place.lon.toFixed(2)}°E
                        </span>
                      )}
                    </div>
                    <div className={inputGroupClass}>
                      <span className="flex h-full items-center border-r border-(--tone-border)/60 px-3 text-(--tone-body)">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <input
                        ref={refs.placeRef}
                        id="kundli-place"
                        type="text"
                        role="combobox"
                        aria-expanded={placeOpen}
                        aria-autocomplete="list"
                        aria-controls="kundli-city-listbox"
                        aria-activedescendant={
                          activeCityIdx >= 0 && filteredCities[activeCityIdx]
                            ? `city-opt-${filteredCities[activeCityIdx].id}`
                            : undefined
                        }
                        aria-invalid={Boolean(errors.place)}
                        aria-describedby={
                          errors.place
                            ? "kundli-place-error"
                            : "kundli-place-hint"
                        }
                        value={placeQuery}
                        placeholder="Start typing an Indian city (e.g. New Delhi, Keshod)"
                        onFocus={() => setPlaceOpen(true)}
                        onBlur={() => {
                          window.setTimeout(() => setPlaceOpen(false), 160);
                        }}
                        onChange={(e) => {
                          setPlaceQuery(e.target.value);
                          updateField("place", null);
                          setPlaceOpen(true);
                        }}
                        onKeyDown={(e) => {
                          if (
                            !placeOpen &&
                            (e.key === "ArrowDown" || e.key === "ArrowUp")
                          ) {
                            setPlaceOpen(true);
                            return;
                          }
                          if (e.key === "ArrowDown") {
                            e.preventDefault();
                            setActiveCityIdx((i) =>
                              Math.min(filteredCities.length - 1, i + 1),
                            );
                          } else if (e.key === "ArrowUp") {
                            e.preventDefault();
                            setActiveCityIdx((i) => Math.max(0, i - 1));
                          } else if (
                            e.key === "Enter" &&
                            placeOpen &&
                            activeCityIdx >= 0
                          ) {
                            e.preventDefault();
                            const chosen = filteredCities[activeCityIdx];
                            if (chosen) selectCity(chosen);
                          } else if (e.key === "Escape") {
                            setPlaceOpen(false);
                          }
                        }}
                        className="h-full w-full bg-transparent px-3.5 py-2.5 text-sm text-(--tone-text) placeholder:text-(--tone-body)/65 focus:outline-none"
                      />
                    </div>
                    <p
                      id="kundli-place-hint"
                      className="mt-1 text-[11px] text-(--tone-body)"
                    >
                      Choose a city from the dropdown list
                    </p>
                    {errors.place && (
                      <p
                        id="kundli-place-error"
                        className="mt-1 text-xs text-red-500"
                      >
                        {errors.place}
                      </p>
                    )}

                    {placeOpen && (
                      <ul
                        id="kundli-city-listbox"
                        role="listbox"
                        aria-label="City suggestions"
                        className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-(--tone-border) bg-(--tone-card) p-1.5 shadow-xl"
                      >
                        {filteredCities.length === 0 ? (
                          <li className="px-3 py-2.5 text-xs text-(--tone-body)">
                            No matching cities in sample list. Try Delhi,
                            Mumbai, Keshod, or Jaipur.
                          </li>
                        ) : (
                          filteredCities.map((city, idx) => {
                            const isActive = idx === activeCityIdx;
                            return (
                              <li
                                key={city.id}
                                id={`city-opt-${city.id}`}
                                role="option"
                                aria-selected={form.place?.id === city.id}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  selectCity(city);
                                }}
                                className={`flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                                  isActive
                                    ? "bg-gold/15 text-(--tone-text)"
                                    : "text-(--tone-text) hover:bg-(--tone-surface)"
                                }`}
                              >
                                <span>{city.displayName}</span>
                                <span className="text-xs text-(--tone-body)">
                                  {city.lat.toFixed(2)}°N
                                </span>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    )}
                  </div>

                  {/* Birth Date + Birth Time Side by Side */}
                  <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
                    {/* Birth Date */}
                    <div ref={dateContainerRef} className="relative sm:col-span-5">
                      <div className="mb-1.5 flex min-h-6 items-center justify-between gap-2">
                        <label
                          htmlFor="kundli-birth-date"
                          className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
                        >
                          Birth Date <span className="text-gold">*</span>
                        </label>
                        {formattedDateBadge && (
                          <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[10px] font-medium text-gold">
                            {formattedDateBadge}
                          </span>
                        )}
                      </div>

                      <div ref={dateTriggerRef} className={inputGroupClass}>
                        <input
                          ref={(el) => {
                            refs.dayRef.current =
                              el as unknown as HTMLSelectElement | null;
                          }}
                          id="kundli-birth-date"
                          type="text"
                          inputMode="numeric"
                          autoComplete="bday"
                          placeholder="DD / MM / YYYY"
                          value={dateText}
                          onChange={(e) =>
                            handleDateInputChange(e.target.value)
                          }
                          onBlur={handleDateInputBlur}
                          aria-invalid={Boolean(dateError || errors.date)}
                          aria-describedby={
                            dateError || errors.date
                              ? "kundli-date-error"
                              : undefined
                          }
                          className="h-full w-full bg-transparent px-3.5 py-2.5 text-sm tracking-wide text-(--tone-text) tabular-nums placeholder:text-(--tone-body)/65 focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Open calendar"
                          aria-expanded={calendarOpen}
                          aria-haspopup="dialog"
                          onClick={() => {
                            setTimeOpen(false);
                            setCalendarOpen((prev) => !prev);
                          }}
                          className="flex h-11 shrink-0 items-center justify-center border-l border-(--tone-border)/60 px-3 text-(--tone-body) transition-colors hover:bg-gold/15 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
                        >
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      {(dateError || errors.date) && (
                        <p
                          id="kundli-date-error"
                          className="mt-1.5 text-xs text-red-500"
                        >
                          {dateError ?? errors.date}
                        </p>
                      )}

                      {calendarOpen &&
                        calendarPos &&
                        createPortal(
                          <div
                            ref={calendarPortalRef}
                            role="dialog"
                            aria-label="Choose birth date"
                            style={{
                              top: calendarPos.top,
                              left: calendarPos.left,
                              ["--rdp-accent-color" as string]: "#FACC15",
                              ["--rdp-accent-background-color" as string]:
                                "rgba(250, 204, 21, 0.16)",
                              ["--rdp-day_button-width" as string]: "36px",
                              ["--rdp-day_button-height" as string]: "36px",
                              ["--rdp-day-width" as string]: "38px",
                              ["--rdp-day-height" as string]: "38px",
                              ["--rdp-nav_button-width" as string]: "30px",
                              ["--rdp-nav_button-height" as string]: "30px",
                            }}
                            className="fixed z-9999 w-[320px] max-w-[calc(100vw-24px)] rounded-2xl border border-border-dark bg-card-dark p-3.5 text-[#FAF7F2] shadow-2xl"
                          >
                            <DayPicker
                              mode="single"
                              required
                              captionLayout="dropdown"
                              startMonth={new Date(1900, 0)}
                              endMonth={todayDate}
                              month={calendarMonth}
                              onMonthChange={setCalendarMonth}
                              selected={selectedDate}
                              onSelect={handleCalendarSelect}
                              onDayClick={(day, modifiers) => {
                                if (!modifiers.disabled) {
                                  handleCalendarSelect(day);
                                }
                              }}
                              disabled={{ after: todayDate }}
                              classNames={{
                                root: "rdp-root w-full select-none text-sm text-[#FAF7F2]",
                                dropdown:
                                  "rdp-dropdown bg-[#1C1610] text-[#FAF7F2] border border-[#2E2419] rounded-lg px-2 py-1 text-xs",
                                caption_label:
                                  "rdp-caption_label text-xs font-semibold text-[#FAF7F2] gap-1 px-2 py-1 rounded-lg border border-[#2E2419] bg-[#1C1610] hover:border-gold/50",
                                button_previous:
                                  "rdp-button_previous rounded-lg border border-[#2E2419] bg-[#1C1610] text-[#FAF7F2] hover:border-gold/50 hover:text-gold",
                                button_next:
                                  "rdp-button_next rounded-lg border border-[#2E2419] bg-[#1C1610] text-[#FAF7F2] hover:border-gold/50 hover:text-gold",
                                weekday:
                                  "rdp-weekday text-[11px] font-medium text-[#B8ADA0]",
                                day_button:
                                  "rdp-day_button !rounded-lg text-xs font-medium text-[#FAF7F2] hover:!bg-gold/20 hover:!text-gold",
                                selected:
                                  "[&>button]:!bg-gold [&>button]:!text-black [&>button]:!font-semibold [&>button]:!border-gold",
                                today:
                                  "[&>button]:!border [&>button]:!border-gold/60",
                                outside: "opacity-35",
                                disabled: "opacity-25 pointer-events-none",
                              }}
                            />
                          </div>,
                          document.body,
                        )}
                    </div>

                    {/* Birth Time */}
                    <div ref={timeContainerRef} className="relative sm:col-span-7">
                      <div className="mb-1.5 flex min-h-6 items-center justify-between gap-2">
                        <label
                          htmlFor="kundli-birth-time"
                          className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
                        >
                          Birth Time <span className="text-gold">*</span>
                        </label>
                        <span className="inline-flex items-center gap-1 text-xs text-(--tone-body)">
                          <Clock
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          12-hour format
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Time input + clock button */}
                        <div
                          ref={timeTriggerRef}
                          className={`${inputGroupClass} flex-1 ${
                            form.unknownTime ? "opacity-45" : ""
                          }`}
                        >
                          <input
                            ref={(el) => {
                              refs.hourRef.current =
                                el as unknown as HTMLSelectElement | null;
                            }}
                            id="kundli-birth-time"
                            type="text"
                            inputMode="numeric"
                            disabled={form.unknownTime}
                            placeholder="hh : mm"
                            value={timeText}
                            onChange={(e) =>
                              handleTimeInputChange(e.target.value)
                            }
                            onBlur={handleTimeInputBlur}
                            aria-invalid={Boolean(timeError || errors.time)}
                            aria-describedby={
                              timeError || errors.time
                                ? "kundli-time-error"
                                : undefined
                            }
                            className="h-full w-full bg-transparent px-3.5 py-2.5 text-sm tracking-wide text-(--tone-text) tabular-nums placeholder:text-(--tone-body)/65 focus:outline-none disabled:cursor-not-allowed"
                          />
                          <button
                            type="button"
                            disabled={form.unknownTime}
                            aria-label="Open time picker"
                            aria-expanded={timeOpen}
                            aria-haspopup="dialog"
                            onClick={() => {
                              setCalendarOpen(false);
                              setTimeOpen((prev) => !prev);
                            }}
                            className="flex h-11 shrink-0 items-center justify-center border-l border-(--tone-border)/60 px-3 text-(--tone-body) transition-colors hover:bg-gold/15 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-(--tone-body)"
                          >
                            <Clock className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        {/* AM / PM Toggle */}
                        <div
                          role="group"
                          aria-label="AM or PM"
                          className={`grid min-h-11.5 shrink-0 grid-cols-2 gap-1 rounded-xl border border-(--tone-border) bg-(--tone-surface)/85 p-1 ${controlShadowClass} ${
                            form.unknownTime
                              ? "pointer-events-none opacity-45"
                              : ""
                          }`}
                        >
                          {(["AM", "PM"] as const).map((period) => {
                            const active = form.ampm === period;
                            return (
                              <button
                                key={period}
                                type="button"
                                disabled={form.unknownTime}
                                aria-pressed={active}
                                onClick={() => updateField("ampm", period)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all sm:text-sm ${
                                  active
                                    ? "bg-(--tone-btn-bg) text-(--tone-btn-text) shadow-sm"
                                    : "text-(--tone-body) hover:text-(--tone-text)"
                                }`}
                              >
                                {period}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {(timeError || errors.time) && (
                        <p
                          id="kundli-time-error"
                          className="mt-1.5 text-xs text-red-500"
                        >
                          {timeError ?? errors.time}
                        </p>
                      )}

                      {/* Time Picker Popup (3-column: Hour | Minute | AM/PM) */}
                      {timeOpen &&
                        !form.unknownTime &&
                        timePos &&
                        createPortal(
                          <div
                            ref={timePortalRef}
                            role="dialog"
                            aria-label="Choose birth time"
                            style={{ top: timePos.top, left: timePos.left }}
                            className="fixed z-9999 w-63 max-w-[calc(100vw-24px)] rounded-2xl border border-border-dark bg-card-dark p-2.5 text-[#FAF7F2] shadow-2xl"
                          >
                            <div className="grid grid-cols-3 gap-1.5">
                              {/* Hour Column */}
                              <div>
                                <div className="mb-1.5 text-center text-[11px] font-medium text-[#B8ADA0]">
                                  Hour
                                </div>
                                <div className="max-h-52 space-y-1 overflow-y-auto pr-0.5 [scrollbar-color:#2E2419_transparent] scrollbar-thin">
                                  {HOURS.map((h) => { 
                                    const active =
                                      form.hour.padStart(2, "0") === h;
                                    return (
                                      <button
                                        key={h}
                                        type="button"
                                        onClick={() =>
                                          handlePickTime(
                                            h,
                                            form.minute.padStart(2, "0"),
                                          )
                                        }
                                        className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                                          active
                                            ? "bg-gold font-semibold text-black"
                                            : "text-[#FAF7F2] hover:bg-gold/15 hover:text-gold"
                                        }`}
                                      >
                                        {h}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Minute Column */}
                              <div>
                                <div className="mb-1.5 text-center text-[11px] font-medium text-[#B8ADA0]">
                                  Min
                                </div>
                                <div className="max-h-52 space-y-1 overflow-y-auto pr-0.5 [scrollbar-color:#2E2419_transparent] scrollbar-thin">
                                  {MINUTES.map((min) => {
                                    const active =
                                      form.minute.padStart(2, "0") === min;
                                    return (
                                      <button
                                        key={min}
                                        type="button"
                                        onClick={() =>
                                          handlePickTime(
                                            form.hour.padStart(2, "0"),
                                            min,
                                          )
                                        }
                                        className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                                          active
                                            ? "bg-gold font-semibold text-black"
                                            : "text-[#FAF7F2] hover:bg-gold/15 hover:text-gold"
                                        }`}
                                      >
                                        {min}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* AM / PM Column */}
                              <div>
                                <div className="mb-1.5 text-center text-[11px] font-medium text-[#B8ADA0]">
                                  Period
                                </div>
                                <div className="space-y-1">
                                  {(["AM", "PM"] as const).map((period) => {
                                    const active = form.ampm === period;
                                    return (
                                      <button
                                        key={period}
                                        type="button"
                                        onClick={() =>
                                          updateField("ampm", period)
                                        }
                                        className={`w-full rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                                          active
                                            ? "bg-gold text-black"
                                            : "text-[#FAF7F2] hover:bg-gold/15 hover:text-gold"
                                        }`}
                                      >
                                        {period}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>,
                          document.body,
                        )}
                    </div>
                  </div>

                  {/* Bordered Unknown Time Toggle Row */}
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${controlShadowClass} ${
                      form.unknownTime
                        ? "border-gold/50 bg-gold/10"
                        : "border-(--tone-border) bg-(--tone-surface)/50 hover:border-gold/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.unknownTime}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        updateField("unknownTime", checked);
                        if (checked) {
                          setTimeOpen(false);
                          setTimeError(null);
                        }
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-gold"
                    />
                    <div className="space-y-0.5">
                      <span className="block text-xs font-medium text-(--tone-text) sm:text-sm">
                        I don&apos;t know my exact birth time
                      </span>
                      <span className="block text-[11px] leading-snug text-(--tone-body)">
                        Uses 12:00 noon as a baseline; Lagna (Ascendant), house
                        cusps, KP, and divisional charts may be less precise.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Row 3: Privacy & Disclaimer + Primary CTA */}
              <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-(--tone-border)/70 pt-5 sm:flex-row">
                <div className="space-y-1 text-center text-xs text-(--tone-body) sm:text-left">
                  <p className="inline-flex items-center gap-1.5">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-gold"
                      aria-hidden="true"
                    />
                    <span>
                      Free • No signup • Sample preview stays in your browser
                      session
                    </span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-8 py-3 text-sm font-semibold text-black shadow-md transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-70 sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader variant="button" size="md" label="Preparing your Kundli..." />
                      <span>Preparing your Kundli...</span>
                    </>
                  ) : (
                    <>
                      <span>Calculate My Kundli</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </RefractiveGlassCard>
        </div>
      </div>
    </Section>
  );
}
