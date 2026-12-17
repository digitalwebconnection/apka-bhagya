import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import BorderBeam from "../../../../components/ui/BorderBeam";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { MATCHING_CITIES } from "../data/cities";
import {
  validateBirthDateParts,
  validateBirthTimeParts,
} from "../hooks/useMatchingForm";
import type {
  CityOption,
  PartnerDetails,
  PartnerFieldErrors,
  PartnerFieldKey,
  PartnerRole,
} from "../types/matching";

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

function formatTimeMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} : ${digits.slice(2)}`;
}

function formatTimeFromParts(hour: string, minute: string): string {
  if (!hour && !minute) return "";
  return `${(hour || "10").padStart(2, "0")} : ${(minute || "30").padStart(2, "0")}`;
}

interface PartnerDetailsCardProps {
  role: PartnerRole;
  details: PartnerDetails;
  errors: PartnerFieldErrors;
  isNight: boolean;
  onRegisterRef: (
    role: PartnerRole,
    field: PartnerFieldKey,
    el: HTMLInputElement | null,
  ) => void;
  onUpdateField: <K extends keyof PartnerDetails>(
    role: PartnerRole,
    key: K,
    value: PartnerDetails[K],
  ) => void;
  onMarkTouched: (role: PartnerRole, field: PartnerFieldKey) => void;
  onSetFieldError: (
    role: PartnerRole,
    field: PartnerFieldKey,
    message: string | undefined,
  ) => void;
  onBlurField: (
    role: PartnerRole,
    field: PartnerFieldKey,
    overridePartner?: PartnerDetails,
  ) => void;
}

export default function PartnerDetailsCard({
  role,
  details,
  errors,
  isNight,
  onRegisterRef,
  onUpdateField,
  onMarkTouched,
  onSetFieldError,
  onBlurField,
}: PartnerDetailsCardProps) {
  const uid = useId().replace(/:/g, "");
  const isBoy = role === "boy";
  const cardTitle = isBoy ? "Boy's Details" : "Girl's Details";
  const prefersReducedMotion = Boolean(useReducedMotion());
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);

  const handleCardPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLFieldSetElement>) => {
      if (prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY, prefersReducedMotion],
  );

  const handleCardPointerLeave = useCallback(() => {
    mouseX.set(-220);
    mouseY.set(-220);
  }, [mouseX, mouseY]);

  const spotlightGradient = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, ${
    isNight ? "rgba(250, 204, 21, 0.11)" : "rgba(250, 204, 21, 0.16)"
  }, transparent 75%)`;

  // Date picker state
  const [dateText, setDateText] = useState(() =>
    formatDateFromParts(details.day, details.month, details.year),
  );
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    if (details.year && details.month) {
      return new Date(Number(details.year), Number(details.month) - 1, 1);
    }
    return new Date(1996, 0, 1);
  });
  const dateContainerRef = useRef<HTMLDivElement | null>(null);
  const dateTriggerRef = useRef<HTMLDivElement | null>(null);
  const calendarPortalRef = useRef<HTMLDivElement | null>(null);
  const [calendarPos, setCalendarPos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  // Time picker state
  const [timeText, setTimeText] = useState(() =>
    formatTimeFromParts(details.hour, details.minute),
  );
  const [timeOpen, setTimeOpen] = useState(false);
  const timeContainerRef = useRef<HTMLDivElement | null>(null);
  const timeTriggerRef = useRef<HTMLDivElement | null>(null);
  const timePortalRef = useRef<HTMLDivElement | null>(null);
  const [timePos, setTimePos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  // Place autocomplete state
  const [placeQuery, setPlaceQuery] = useState(
    () => details.place?.displayName ?? "",
  );
  const [placeOpen, setPlaceOpen] = useState(false);
  const [activeCityIdx, setActiveCityIdx] = useState(-1);
  const placeInputRef = useRef<HTMLInputElement | null>(null);
  const [todayDate] = useState(() => new Date());
  const [minBirthDate] = useState(() => new Date(1900, 0));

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
          316,
          310,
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
          252,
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

  const selectedDate = useMemo(() => {
    if (!details.day || !details.month || !details.year) return undefined;
    const check = validateBirthDateParts(
      Number(details.day),
      Number(details.month),
      Number(details.year),
    );
    return check.valid ? check.date : undefined;
  }, [details.day, details.month, details.year]);

  const formattedDateBadge = useMemo(() => {
    if (!selectedDate) return null;
    const d = String(selectedDate.getDate()).padStart(2, "0");
    const m = SHORT_MONTHS[selectedDate.getMonth()];
    const y = selectedDate.getFullYear();
    return `${d} ${m} ${y}`;
  }, [selectedDate]);

  const filteredCities = useMemo(() => {
    const q = placeQuery.trim().toLowerCase();
    if (!q) return MATCHING_CITIES.slice(0, 8);
    return MATCHING_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.displayName.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [placeQuery]);

  const handleDateChange = (rawValue: string) => {
    const masked = formatDateMask(rawValue);
    setDateText(masked);
    onMarkTouched(role, "date");

    const digits = masked.replace(/\D/g, "");
    if (digits.length === 8) {
      const d = Number(digits.slice(0, 2));
      const m = Number(digits.slice(2, 4));
      const y = Number(digits.slice(4, 8));
      const check = validateBirthDateParts(d, m, y);
      if (check.valid) {
        onSetFieldError(role, "date", undefined);
        onUpdateField(role, "day", String(d));
        onUpdateField(role, "month", String(m));
        onUpdateField(role, "year", String(y));
        setCalendarMonth(new Date(y, m - 1, 1));
      } else if ("error" in check) {
        onSetFieldError(role, "date", check.error);
        onUpdateField(role, "day", "");
        onUpdateField(role, "month", "");
        onUpdateField(role, "year", "");
      }
    } else {
      if (errors.date) {
        onSetFieldError(role, "date", undefined);
      }
      if (details.day || details.month || details.year) {
        onUpdateField(role, "day", "");
        onUpdateField(role, "month", "");
        onUpdateField(role, "year", "");
      }
    }
  };

  const handleDateBlur = () => {
    const digits = dateText.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 8) {
      onMarkTouched(role, "date");
      onSetFieldError(role, "date", "Enter complete date as DD / MM / YYYY.");
      return;
    }
    onBlurField(role, "date");
  };

  const handleCalendarSelect = (picked: Date | undefined) => {
    if (!picked) return;
    const d = picked.getDate();
    const m = picked.getMonth() + 1;
    const y = picked.getFullYear();
    const check = validateBirthDateParts(d, m, y);
    onMarkTouched(role, "date");
    if ("error" in check) {
      onSetFieldError(role, "date", check.error);
      return;
    }
    onSetFieldError(role, "date", undefined);
    onUpdateField(role, "day", String(d));
    onUpdateField(role, "month", String(m));
    onUpdateField(role, "year", String(y));
    setDateText(formatDateFromParts(String(d), String(m), String(y)));
    setCalendarMonth(new Date(y, m - 1, 1));
    setCalendarOpen(false);
  };

  const handleTimeChange = (rawValue: string) => {
    const masked = formatTimeMask(rawValue);
    setTimeText(masked);
    onMarkTouched(role, "time");

    const digits = masked.replace(/\D/g, "");
    if (digits.length === 4) {
      const h = Number(digits.slice(0, 2));
      const m = Number(digits.slice(2, 4));
      const check = validateBirthTimeParts(h, m);
      if (check.valid) {
        onSetFieldError(role, "time", undefined);
        onUpdateField(role, "hour", String(h).padStart(2, "0"));
        onUpdateField(role, "minute", String(m).padStart(2, "0"));
      } else if ("error" in check) {
        onSetFieldError(role, "time", check.error);
      }
    } else if (errors.time) {
      onSetFieldError(role, "time", undefined);
    }
  };

  const handleTimeBlur = () => {
    if (details.unknownTime) return;
    const digits = timeText.replace(/\D/g, "");
    onMarkTouched(role, "time");
    if (digits.length === 0) {
      onSetFieldError(role, "time", "Enter birth time in hh : mm format.");
      return;
    }
    if (digits.length < 4) {
      onSetFieldError(role, "time", "Enter complete time as hh : mm.");
      return;
    }
    const h = Number(digits.slice(0, 2));
    const m = Number(digits.slice(2, 4));
    const check = validateBirthTimeParts(h, m);
    if ("error" in check) {
      onSetFieldError(role, "time", check.error);
    } else {
      onSetFieldError(role, "time", undefined);
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      setTimeText(`${hh} : ${mm}`);
      onUpdateField(role, "hour", hh);
      onUpdateField(role, "minute", mm);
    }
  };

  const handlePickTime = (nextHour: string, nextMinute: string) => {
    onMarkTouched(role, "time");
    onSetFieldError(role, "time", undefined);
    onUpdateField(role, "hour", nextHour);
    onUpdateField(role, "minute", nextMinute);
    setTimeText(`${nextHour} : ${nextMinute}`);
  };

  const selectCity = (city: CityOption) => {
    onMarkTouched(role, "place");
    onSetFieldError(role, "place", undefined);
    onUpdateField(role, "place", city);
    setPlaceQuery(city.displayName);
    setPlaceOpen(false);
    setActiveCityIdx(-1);
  };

  const isComplete =
    details.name.trim().length >= 2 &&
    Boolean(selectedDate) &&
    (details.unknownTime ||
      validateBirthTimeParts(Number(details.hour), Number(details.minute)).valid) &&
    Boolean(details.place);

  const controlShadowClass = isNight
    ? "shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
    : "shadow-[0_3px_12px_rgba(28,21,16,0.08)]";

  const getInputGroupClass = (hasError: boolean) =>
    `flex min-h-[48px] w-full items-center overflow-hidden rounded-xl border bg-(--tone-surface)/85 ${controlShadowClass} transition-colors ${
      hasError
        ? "border-red-500/80 ring-1 ring-red-500/25 focus-within:border-red-500 focus-within:ring-red-500/30"
        : "border-(--tone-border) focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/20"
    }`;

  const popupSurfaceClass = isNight
    ? "border-border-dark bg-card-dark text-[#FAF7F2]"
    : "border-[#E5DDD0] bg-white text-[#1C1510]";

  const nameId = `${uid}-${role}-name`;
  const nameErrId = `${uid}-${role}-name-error`;
  const dateId = `${uid}-${role}-date`;
  const dateErrId = `${uid}-${role}-date-error`;
  const timeId = `${uid}-${role}-time`;
  const timeErrId = `${uid}-${role}-time-error`;
  const unknownId = `${uid}-${role}-unknown-time`;
  const placeId = `${uid}-${role}-place`;
  const placeErrId = `${uid}-${role}-place-error`;
  const placeHintId = `${uid}-${role}-place-hint`;
  const listboxId = `${uid}-${role}-city-listbox`;

  return (
    <fieldset
      onPointerMove={handleCardPointerMove}
      onPointerLeave={handleCardPointerLeave}
      className={`group relative flex h-full flex-col rounded-2xl border p-5 backdrop-blur-md transition-colors sm:p-6 ${
        isNight
          ? "border-(--tone-border) bg-(--tone-card)/90 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]"
          : "border-[#E5DDD0] bg-white/95 shadow-[0_18px_40px_-16px_rgba(124,77,43,0.14)]"
      }`}
    >
      {/* Decorative clipped overlay: top gold rim, cursor spotlight, and BorderBeam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/60 to-transparent" />
        {!prefersReducedMotion && (
          <motion.div
            className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: spotlightGradient }}
          />
        )}
        <BorderBeam
          size={110}
          duration={isComplete ? 6 : 10}
          delay={isBoy ? 0 : 2}
          reverse={!isBoy}
          borderWidth={1.5}
          colorFrom={
            isComplete ? "#34D399" : isBoy ? "#FACC15" : "#F59E0B"
          }
          colorTo={isComplete ? "#FACC15" : isBoy ? "#D97706" : "#FACC15"}
        />
      </div>

      <legend className="sr-only">{cardTitle}</legend>

      {/* Card Header */}
      <div className="relative z-10 mb-5 flex items-center justify-between gap-3 border-b border-(--tone-border)/70 pb-4">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${
              isBoy
                ? isNight
                  ? "border-gold/40 bg-gold/10 text-gold"
                  : "border-brown/25 bg-[#FEF3C7]/70 text-brown"
                : isNight
                  ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
                  : "border-brown/25 bg-[#FFFBEB] text-brown"
            }`}
          >
            {isBoy ? (
              <User className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <div>
            <h3 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
              {cardTitle}
            </h3>
            <p className="text-xs text-(--tone-body)">
              {isBoy ? "Groom's birth chart details" : "Bride's birth chart details"}
            </p>
          </div>
        </div>

        <AnimatePresence>
          {isComplete && (
            <motion.span
              key="ready-pill"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.85, y: 4 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 24 }
              }
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isNight
                  ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border border-emerald-600/25 bg-emerald-50 text-emerald-700"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ready</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Form Fields */}
      <div className="relative z-10 flex-1 space-y-4">
        {/* 1. Full Name */}
        <div>
          <label
            htmlFor={nameId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
          >
            Full Name{" "}
            <span className={isNight ? "text-gold" : "text-brown"} aria-hidden="true">
              *
            </span>
          </label>
          <div className={getInputGroupClass(Boolean(errors.name))}>
            <span className="flex h-full items-center border-r border-(--tone-border)/60 px-3 text-(--tone-body)">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              ref={(el) => onRegisterRef(role, "name", el)}
              id={nameId}
              name={`${role}_name`}
              type="text"
              required
              autoComplete="name"
              enterKeyHint="next"
              value={details.name}
              placeholder={isBoy ? "e.g. Aarav Sharma" : "e.g. Ananya Verma"}
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={errors.name ? nameErrId : undefined}
              onChange={(e) => {
                onMarkTouched(role, "name");
                onUpdateField(role, "name", e.target.value);
              }}
              onBlur={() => {
                if (details.name.trim().length > 0) {
                  onMarkTouched(role, "name");
                }
                onBlurField(role, "name");
              }}
              className="h-full w-full bg-transparent px-3.5 py-2.5 text-base text-(--tone-text) placeholder:text-(--tone-body)/60 focus:outline-none sm:text-sm"
            />
          </div>
          {errors.name && (
            <p
              id={nameErrId}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        {/* 2. Date of Birth */}
        <div ref={dateContainerRef} className="relative">
          <div className="mb-1.5 flex min-h-5 items-center justify-between gap-2">
            <label
              htmlFor={dateId}
              className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
            >
              Date of Birth{" "}
              <span className={isNight ? "text-gold" : "text-brown"} aria-hidden="true">
                *
              </span>
            </label>
            {formattedDateBadge && (
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  isNight
                    ? "bg-gold/15 text-gold"
                    : "bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {formattedDateBadge}
              </span>
            )}
          </div>

          <div
            ref={dateTriggerRef}
            className={getInputGroupClass(Boolean(errors.date))}
          >
            <input
              ref={(el) => onRegisterRef(role, "date", el)}
              id={dateId}
              name={`${role}_dob`}
              type="text"
              required
              inputMode="numeric"
              autoComplete="bday"
              enterKeyHint="next"
              placeholder="DD / MM / YYYY"
              value={dateText}
              onChange={(e) => handleDateChange(e.target.value)}
              onBlur={handleDateBlur}
              aria-invalid={errors.date ? "true" : "false"}
              aria-describedby={errors.date ? dateErrId : undefined}
              className="h-full w-full bg-transparent px-3.5 py-2.5 text-base tracking-wide text-(--tone-text) tabular-nums placeholder:text-(--tone-body)/60 focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              aria-label={`Choose ${cardTitle.toLowerCase()} date from calendar`}
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              onClick={() => {
                setTimeOpen(false);
                setCalendarOpen((prev) => !prev);
              }}
              className="flex h-12 shrink-0 items-center justify-center border-l border-(--tone-border)/60 px-3.5 text-(--tone-body) transition-colors hover:bg-gold/15 hover:text-gold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {errors.date && (
            <p
              id={dateErrId}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.date}</span>
            </p>
          )}

          {calendarOpen &&
            calendarPos &&
            createPortal(
              <div
                ref={calendarPortalRef}
                role="dialog"
                aria-label={`Choose ${cardTitle.toLowerCase()} date`}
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
                className={`fixed z-9999 w-[316px] max-w-[calc(100vw-24px)] rounded-2xl border p-3.5 shadow-2xl ${popupSurfaceClass}`}
              >
                <DayPicker
                  mode="single"
                  required
                  captionLayout="dropdown"
                  startMonth={minBirthDate}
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
                    root: `rdp-root w-full select-none text-sm ${
                      isNight ? "text-[#FAF7F2]" : "text-[#1C1510]"
                    }`,
                    dropdown: isNight
                      ? "rdp-dropdown bg-[#1C1610] text-[#FAF7F2] border border-[#2E2419] rounded-lg px-2 py-1 text-xs"
                      : "rdp-dropdown bg-[#FAF7F2] text-[#1C1510] border border-[#E5DDD0] rounded-lg px-2 py-1 text-xs",
                    caption_label: isNight
                      ? "rdp-caption_label text-xs font-semibold text-[#FAF7F2] gap-1 px-2 py-1 rounded-lg border border-[#2E2419] bg-[#1C1610]"
                      : "rdp-caption_label text-xs font-semibold text-[#1C1510] gap-1 px-2 py-1 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]",
                    button_previous: isNight
                      ? "rdp-button_previous rounded-lg border border-[#2E2419] bg-[#1C1610] text-[#FAF7F2] hover:border-gold/50 hover:text-gold"
                      : "rdp-button_previous rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-[#1C1510] hover:border-brown/50",
                    button_next: isNight
                      ? "rdp-button_next rounded-lg border border-[#2E2419] bg-[#1C1610] text-[#FAF7F2] hover:border-gold/50 hover:text-gold"
                      : "rdp-button_next rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-[#1C1510] hover:border-brown/50",
                    weekday: isNight
                      ? "rdp-weekday text-[11px] font-medium text-[#B8ADA0]"
                      : "rdp-weekday text-[11px] font-medium text-[#5C5046]",
                    day_button: isNight
                      ? "rdp-day_button !rounded-lg text-xs font-medium text-[#FAF7F2] hover:!bg-gold/20 hover:!text-gold"
                      : "rdp-day_button !rounded-lg text-xs font-medium text-[#1C1510] hover:!bg-[#FEF3C7] hover:!text-[#7C4D2B]",
                    selected:
                      "[&>button]:!bg-gold [&>button]:!text-black [&>button]:!font-semibold [&>button]:!border-gold",
                    today: "[&>button]:!border [&>button]:!border-gold/70",
                    outside: "opacity-35",
                    disabled: "opacity-25 pointer-events-none",
                  }}
                />
              </div>,
              document.body,
            )}
        </div>

        {/* 3. Time of Birth + Unknown Time Option */}
        <div ref={timeContainerRef} className="relative space-y-2.5">
          <div className="flex min-h-5 items-center justify-between gap-2">
            <label
              htmlFor={timeId}
              className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
            >
              Time of Birth{" "}
              {!details.unknownTime && (
                <span className={isNight ? "text-gold" : "text-brown"} aria-hidden="true">
                  *
                </span>
              )}
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] text-(--tone-body)">
              <Clock className="h-3 w-3" aria-hidden="true" />
              12-hr format
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              ref={timeTriggerRef}
              className={`${getInputGroupClass(Boolean(errors.time))} flex-1 ${
                details.unknownTime ? "opacity-45" : ""
              }`}
            >
              <input
                ref={(el) => onRegisterRef(role, "time", el)}
                id={timeId}
                name={`${role}_tob`}
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                disabled={details.unknownTime}
                placeholder="hh : mm"
                value={timeText}
                onChange={(e) => handleTimeChange(e.target.value)}
                onBlur={handleTimeBlur}
                aria-invalid={errors.time ? "true" : "false"}
                aria-describedby={errors.time ? timeErrId : undefined}
                className="h-full w-full bg-transparent px-3.5 py-2.5 text-base tracking-wide text-(--tone-text) tabular-nums placeholder:text-(--tone-body)/60 focus:outline-none disabled:cursor-not-allowed sm:text-sm"
              />
              <button
                type="button"
                disabled={details.unknownTime}
                aria-label={`Choose ${cardTitle.toLowerCase()} birth time`}
                aria-expanded={timeOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  setCalendarOpen(false);
                  setTimeOpen((prev) => !prev);
                }}
                className="flex h-12 shrink-0 items-center justify-center border-l border-(--tone-border)/60 px-3.5 text-(--tone-body) transition-colors hover:bg-gold/15 hover:text-gold disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* AM / PM toggle */}
            <div
              role="group"
              aria-label={`${cardTitle} AM or PM`}
              className={`grid min-h-12 shrink-0 grid-cols-2 gap-1 rounded-xl border border-(--tone-border) bg-(--tone-surface)/85 p-1 ${controlShadowClass} ${
                details.unknownTime ? "pointer-events-none opacity-45" : ""
              }`}
            >
              {(["AM", "PM"] as const).map((period) => {
                const active = details.ampm === period;
                return (
                  <button
                    key={period}
                    type="button"
                    disabled={details.unknownTime}
                    aria-pressed={active}
                    onClick={() => onUpdateField(role, "ampm", period)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-(--tone-btn-bg) text-(--tone-btn-text) shadow-xs"
                        : "text-(--tone-body) hover:text-(--tone-text)"
                    }`}
                  >
                    {period}
                  </button>
                );
              })}
            </div>
          </div>

          {errors.time && (
            <p
              id={timeErrId}
              className="flex items-center gap-1.5 text-xs text-red-500"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.time}</span>
            </p>
          )}

          {/* Unknown exact time checkbox */}
          <label
            htmlFor={unknownId}
            className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
              details.unknownTime
                ? "border-gold/55 bg-gold/10"
                : "border-(--tone-border) bg-(--tone-surface)/45 hover:border-gold/40"
            }`}
          >
            <input
              id={unknownId}
              name={`${role}_unknown_time`}
              type="checkbox"
              checked={details.unknownTime}
              onChange={(e) => {
                const checked = e.target.checked;
                onMarkTouched(role, "time");
                onUpdateField(role, "unknownTime", checked);
                if (checked) {
                  setTimeOpen(false);
                  onSetFieldError(role, "time", undefined);
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-gold"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-(--tone-text) sm:text-sm">
                I don&apos;t know exact time
              </span>
              <span className="block text-[11px] leading-snug text-(--tone-body)">
                Uses 12:00 PM baseline; Moon sign &amp; Nakshatra remain accurate.
              </span>
            </span>
          </label>

          {timeOpen &&
            !details.unknownTime &&
            timePos &&
            createPortal(
              <div
                ref={timePortalRef}
                role="dialog"
                aria-label={`Select ${cardTitle.toLowerCase()} time`}
                style={{ top: timePos.top, left: timePos.left }}
                className={`fixed z-9999 w-[252px] max-w-[calc(100vw-24px)] rounded-2xl border p-2.5 shadow-2xl ${popupSurfaceClass}`}
              >
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <div className="mb-1.5 text-center text-[11px] font-medium text-(--tone-body)">
                      Hour
                    </div>
                    <div className="max-h-48 space-y-1 overflow-y-auto pr-0.5">
                      {HOURS.map((h) => {
                        const active = details.hour.padStart(2, "0") === h;
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() =>
                              handlePickTime(h, details.minute.padStart(2, "0"))
                            }
                            className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? "bg-gold font-semibold text-black"
                                : "hover:bg-gold/15 hover:text-gold"
                            }`}
                          >
                            {h}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-center text-[11px] font-medium text-(--tone-body)">
                      Min
                    </div>
                    <div className="max-h-48 space-y-1 overflow-y-auto pr-0.5">
                      {MINUTES.map((min) => {
                        const active = details.minute.padStart(2, "0") === min;
                        return (
                          <button
                            key={min}
                            type="button"
                            onClick={() =>
                              handlePickTime(details.hour.padStart(2, "0"), min)
                            }
                            className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? "bg-gold font-semibold text-black"
                                : "hover:bg-gold/15 hover:text-gold"
                            }`}
                          >
                            {min}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-center text-[11px] font-medium text-(--tone-body)">
                      Period
                    </div>
                    <div className="space-y-1">
                      {(["AM", "PM"] as const).map((period) => {
                        const active = details.ampm === period;
                        return (
                          <button
                            key={period}
                            type="button"
                            onClick={() => onUpdateField(role, "ampm", period)}
                            className={`w-full rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? "bg-gold text-black"
                                : "hover:bg-gold/15 hover:text-gold"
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

        {/* 4. Place of Birth (Search / Autocomplete) */}
        <div className="relative">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor={placeId}
              className="text-xs font-semibold tracking-wide text-(--tone-text) uppercase"
            >
              Place of Birth{" "}
              <span className={isNight ? "text-gold" : "text-brown"} aria-hidden="true">
                *
              </span>
            </label>
            {details.place && (
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                  isNight
                    ? "bg-gold/15 text-gold"
                    : "bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {details.place.lat.toFixed(2)}°N, {details.place.lon.toFixed(2)}°E
              </span>
            )}
          </div>

          <div className={getInputGroupClass(Boolean(errors.place))}>
            <span className="flex h-full items-center border-r border-(--tone-border)/60 px-3 text-(--tone-body)">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              ref={(el) => {
                placeInputRef.current = el;
                onRegisterRef(role, "place", el);
              }}
              id={placeId}
              name={`${role}_place`}
              type="text"
              required
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              role="combobox"
              aria-expanded={placeOpen}
              aria-autocomplete="list"
              aria-controls={listboxId}
              aria-activedescendant={
                activeCityIdx >= 0 && filteredCities[activeCityIdx]
                  ? `${uid}-${role}-city-${filteredCities[activeCityIdx].id}`
                  : undefined
              }
              aria-invalid={errors.place ? "true" : "false"}
              aria-describedby={errors.place ? placeErrId : placeHintId}
              value={placeQuery}
              placeholder="Search birth city (e.g. Delhi, Mumbai, Jaipur)"
              onFocus={() => setPlaceOpen(true)}
              onBlur={() => {
                window.setTimeout(() => {
                  setPlaceOpen(false);
                  if (placeQuery.trim().length > 0 || details.place) {
                    onMarkTouched(role, "place");
                  }
                  onBlurField(role, "place");
                }, 160);
              }}
              onChange={(e) => {
                onMarkTouched(role, "place");
                setPlaceQuery(e.target.value);
                onUpdateField(role, "place", null);
                setActiveCityIdx(-1);
                setPlaceOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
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
              className="h-full w-full bg-transparent px-3.5 py-2.5 text-base text-(--tone-text) placeholder:text-(--tone-body)/60 focus:outline-none sm:text-sm"
            />
            {placeQuery && (
              <button
                type="button"
                aria-label={`Clear ${cardTitle.toLowerCase()} birth city`}
                onClick={() => {
                  setPlaceQuery("");
                  onUpdateField(role, "place", null);
                  setPlaceOpen(true);
                  placeInputRef.current?.focus();
                }}
                className="flex h-12 shrink-0 items-center justify-center px-3 text-(--tone-body) transition-colors hover:text-gold"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <p id={placeHintId} className="mt-1 text-[11px] text-(--tone-body)">
            Choose a city from the dropdown suggestions
          </p>

          {errors.place && (
            <p
              id={placeErrId}
              className="mt-1 flex items-center gap-1.5 text-xs text-red-500"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.place}</span>
            </p>
          )}

          {placeOpen && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={`${cardTitle} city suggestions`}
              className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-(--tone-border) bg-(--tone-card) p-1.5 shadow-xl"
            >
              {filteredCities.length === 0 ? (
                <li className="px-3 py-2.5 text-xs text-(--tone-body)">
                  No matching city found. Try New Delhi, Mumbai, Jaipur, or
                  Kochi.
                </li>
              ) : (
                filteredCities.map((city, idx) => {
                  const isActive = idx === activeCityIdx;
                  return (
                    <li
                      key={city.id}
                      id={`${uid}-${role}-city-${city.id}`}
                      role="option"
                      aria-selected={details.place?.id === city.id}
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
                      <span className="text-xs text-(--tone-body) tabular-nums">
                        {city.lat.toFixed(2)}°N
                      </span>
                    </li>
                  );
                })
              )}
            </ul>
          )}
        </div>
      </div>
    </fieldset>
  );
}
