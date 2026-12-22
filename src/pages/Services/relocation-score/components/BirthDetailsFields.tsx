import { useId, useMemo, useState } from "react";
import { AlertCircle, Calendar, Clock, MapPin } from "lucide-react";
import { MATCHING_CITIES } from "../../kundli-match/data/cities";
import type {
  CityOption,
  PersonErrors,
  PersonFieldKey,
  PersonInput,
} from "../types/relocation";

interface Props {
  idPrefix: string;
  value: PersonInput;
  errors: PersonErrors;
  onChange: <K extends keyof PersonInput>(key: K, v: PersonInput[K]) => void;
  onBlurField: (f: PersonFieldKey) => void;
  registerRef: (f: PersonFieldKey, el: HTMLElement | null) => void;
}

export const groupClass = (err: boolean) =>
  `flex min-h-12 w-full items-center overflow-hidden rounded-xl border bg-white/95 shadow-2xs transition-colors dark:bg-(--tone-card)/90 ${
    err
      ? "border-red-500/80 ring-1 ring-red-500/25 focus-within:border-red-500"
      : "border-[#E5DDD0] focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 dark:border-(--tone-border) dark:focus-within:border-gold dark:focus-within:ring-gold/20"
  }`;

export const inputClass =
  "h-full w-full bg-transparent pr-3.5 pl-2.5 py-2.5 text-base text-(--tone-text) placeholder:text-(--tone-body)/65 focus:outline-none sm:text-sm scheme-light dark:scheme-dark";

export const labelClass =
  "mb-1.5 block text-[11px] font-bold tracking-wider text-(--tone-text) uppercase";

export function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{msg}</span>
    </p>
  );
}

export default function BirthDetailsFields({
  idPrefix,
  value,
  errors,
  onChange,
  onBlurField,
  registerRef,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const id = (s: string) => `${uid}-${idPrefix}-${s}`;
  const [query, setQuery] = useState(value.place?.displayName ?? "");
  const [prevDisplayName, setPrevDisplayName] = useState(value.place?.displayName);
  if (value.place?.displayName !== prevDisplayName) {
    setPrevDisplayName(value.place?.displayName);
    if (value.place?.displayName) {
      setQuery(value.place.displayName);
    }
  }
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? MATCHING_CITIES.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.state.toLowerCase().includes(q) ||
            c.displayName.toLowerCase().includes(q),
        )
      : MATCHING_CITIES;
    return list.slice(0, 8);
  }, [query]);

  const pick = (c: CityOption) => {
    onChange("place", c);
    setQuery(c.displayName);
    setOpen(false);
    setActive(-1);
  };

  const onPlaceKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && active >= 0 && matches[active]) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Birth Date */}
        <div>
          <label htmlFor={id("date")} className={labelClass}>
            Birth Date <span className="text-[#EA580C] dark:text-gold" aria-hidden="true">*</span>
          </label>
          <div className={groupClass(Boolean(errors.date))}>
            <span className="flex h-full items-center pl-3.5 text-(--tone-body)">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              ref={(el) => registerRef("date", el)}
              id={id("date")}
              type="date"
              min="1900-01-01"
              max={today}
              value={value.birthDate}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? id("date-err") : undefined}
              onChange={(e) => onChange("birthDate", e.target.value)}
              onBlur={() => onBlurField("date")}
              className={inputClass}
            />
          </div>
          <FieldError id={id("date-err")} msg={errors.date} />
        </div>

        {/* Birth Time */}
        <div>
          <label htmlFor={id("time")} className={labelClass}>
            Birth Time <span className="text-[#EA580C] dark:text-gold" aria-hidden="true">*</span>
          </label>
          <div className={groupClass(Boolean(errors.time))}>
            <span className="flex h-full items-center pl-3.5 text-(--tone-body)">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              ref={(el) => registerRef("time", el)}
              id={id("time")}
              type="time"
              value={value.birthTime}
              aria-invalid={Boolean(errors.time)}
              aria-describedby={errors.time ? id("time-err") : undefined}
              onChange={(e) => onChange("birthTime", e.target.value)}
              onBlur={() => onBlurField("time")}
              className={inputClass}
            />
          </div>
          <FieldError id={id("time-err")} msg={errors.time} />
        </div>
      </div>

      {/* Birth Place autocomplete */}
      <div className="relative">
        <label htmlFor={id("place")} className={labelClass}>
          Birth Place <span className="text-[#EA580C] dark:text-gold" aria-hidden="true">*</span>
        </label>
        <div className={groupClass(Boolean(errors.place))}>
          <span className="flex h-full items-center pl-3.5 text-(--tone-body)">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <input
            ref={(el) => registerRef("place", el)}
            id={id("place")}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={open}
            aria-controls={id("list")}
            aria-autocomplete="list"
            aria-invalid={Boolean(errors.place)}
            aria-describedby={errors.place ? id("place-err") : undefined}
            placeholder="Start typing a city…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
              if (value.place) onChange("place", null);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              window.setTimeout(() => setOpen(false), 120);
              onBlurField("place");
            }}
            onKeyDown={onPlaceKey}
            className={inputClass}
          />
        </div>
        {open && (
          <ul
            id={id("list")}
            role="listbox"
            className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-(--tone-border) bg-(--tone-card) p-1 shadow-2xl"
          >
            {matches.length === 0 ? (
              <li className="px-3 py-2.5 text-sm text-(--tone-body)">No matching city found.</li>
            ) : (
              matches.map((c, i) => (
                <li
                  key={c.id}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(c);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-sm text-(--tone-text) ${
                    i === active ? "bg-gold/20" : "hover:bg-gold/10"
                  }`}
                >
                  {c.displayName}
                </li>
              ))
            )}
          </ul>
        )}
        <FieldError id={id("place-err")} msg={errors.place} />
      </div>
    </div>
  );
}
