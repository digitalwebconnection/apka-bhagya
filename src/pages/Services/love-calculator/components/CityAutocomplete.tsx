import { useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { INDIAN_CITIES } from "../../kundli/data/indianCities";

interface CityAutocompleteProps {
  id: string;
  name: string;
  value: string;
  onChange: (val: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  accent?: "gold" | "rose";
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
}

export default function CityAutocomplete({
  id,
  name,
  value,
  onChange,
  inputRef,
  placeholder,
  accent = "gold",
  ariaInvalid,
  ariaDescribedBy,
}: CityAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listRef = useRef<HTMLUListElement | null>(null);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return INDIAN_CITIES.slice(0, 12);
    return INDIAN_CITIES.filter((c) =>
      c.displayName.toLowerCase().includes(q),
    ).slice(0, 12);
  }, [value]);

  const focusClass =
    accent === "rose"
      ? "focus:border-rose-500 focus:ring-2 focus:ring-rose-500/25"
      : "focus:border-gold focus:ring-2 focus:ring-gold/25";

  const activeItemClass =
    accent === "rose"
      ? "bg-rose-500/12 text-rose-600 dark:text-rose-300"
      : "bg-gold/15 text-(--tone-text)";

  const handleSelect = (displayName: string) => {
    onChange(displayName);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      setActiveIndex(0);
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? Math.max(0, filtered.length - 1) : prev - 1,
      );
    } else if (e.key === "Enter" && activeIndex >= 0 && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex].displayName);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative mt-2">
      <MapPin
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--tone-body)"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls={`${id}-listbox`}
        required
        autoComplete="off"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        placeholder={placeholder}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={`w-full rounded-xl border border-(--tone-border) bg-(--tone-surface) py-2.5 pr-9 pl-10 text-xs text-(--tone-text) transition-all placeholder:text-(--tone-body)/55 focus:outline-none ${focusClass}`}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Toggle city suggestions"
        onMouseDown={(e) => {
          e.preventDefault();
          setOpen((prev) => !prev);
          inputRef.current?.focus();
        }}
        className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-(--tone-body) transition-colors hover:text-(--tone-text)"
      >
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && filtered.length > 0 && (
        <ul
          ref={listRef}
          id={`${id}-listbox`}
          role="listbox"
          className="absolute right-0 bottom-full left-0 z-50 mb-1.5 max-h-52 overflow-y-auto rounded-2xl border border-(--tone-border) bg-(--tone-card) p-1.5 shadow-xl shadow-black/15 backdrop-blur-md"
        >
          {filtered.map((city, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={city.id}
                role="option"
                aria-selected={isHighlighted}
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(city.displayName);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isHighlighted
                      ? activeItemClass
                      : "text-(--tone-text) hover:bg-(--tone-surface)"
                  }`}
                >
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-(--tone-body)"
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium">{city.displayName}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
