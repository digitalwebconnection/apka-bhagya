import { useId } from "react";
import { User, Users } from "lucide-react";
import BorderBeam from "../../../../components/ui/BorderBeam";
import DateTimePlaceFields, {
  FieldError,
  groupClass,
  inputClass,
  labelClass,
} from "./DateTimePlaceFields";
import type {
  PartnerErrors,
  PartnerFieldKey,
  PartnerGender,
  PartnerInput,
} from "../types/partner";

interface Props {
  index: 1 | 2;
  value: PartnerInput;
  errors: PartnerErrors;
  onChange: <K extends keyof PartnerInput>(key: K, v: PartnerInput[K]) => void;
  onBlurField: (f: PartnerFieldKey) => void;
  registerRef: (f: PartnerFieldKey, el: HTMLElement | null) => void;
}

const GENDERS: { value: PartnerGender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export default function PartnerCard({
  index,
  value,
  errors,
  onChange,
  onBlurField,
  registerRef,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const nameId = `${uid}-name`;
  const genderErrId = `${uid}-gender-err`;
  const Icon = index === 1 ? User : Users;

  return (
    <fieldset className="relative flex h-full flex-col rounded-2xl border border-(--tone-border) bg-(--tone-card)/90 p-5 shadow-[0_18px_40px_-16px_rgba(124,77,43,0.18)] backdrop-blur-md sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/60 to-transparent" />
        <BorderBeam size={110} duration={10} delay={index === 1 ? 0 : 2} borderWidth={1.5} colorFrom="#FACC15" colorTo="#D97706" />
      </div>
      <legend className="sr-only">Partner {index} details</legend>

      <div className="relative z-10 mb-5 flex items-center gap-3 border-b border-(--tone-border)/70 pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
            Partner {index}
          </h3>
          <p className="text-xs text-(--tone-body)">
            {index === 1 ? "Primary co-founder" : "Second co-founder"} birth details
          </p>
        </div>
      </div>

      <div className="relative z-10 flex-1 space-y-4">
        <div>
          <label htmlFor={nameId} className={labelClass}>
            Name <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <div className={groupClass(Boolean(errors.name))}>
            <span className="flex h-full items-center border-r border-(--tone-border)/60 px-3 text-(--tone-body)">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              ref={(el) => registerRef("name", el)}
              id={nameId}
              type="text"
              autoComplete="off"
              placeholder={index === 1 ? "e.g. Aarav Sharma" : "e.g. Rohan Mehta"}
              value={value.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${nameId}-err` : undefined}
              onChange={(e) => onChange("name", e.target.value)}
              onBlur={() => onBlurField("name")}
              className={inputClass}
            />
          </div>
          <FieldError id={`${nameId}-err`} msg={errors.name} />
        </div>

        <DateTimePlaceFields
          idPrefix={`p${index}`}
          value={value}
          errors={errors}
          onChange={onChange}
          onBlurField={onBlurField}
          registerRef={registerRef}
        />

        <div role="radiogroup" aria-label={`Partner ${index} gender`} aria-describedby={errors.gender ? genderErrId : undefined}>
          <span className={labelClass}>
            Gender <span className="text-gold" aria-hidden="true">*</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {GENDERS.map((g, i) => {
              const checked = value.gender === g.value;
              return (
                <label
                  key={g.value}
                  className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-gold/30 ${
                    checked
                      ? "border-gold bg-gold/15 text-(--tone-text)"
                      : errors.gender
                        ? "border-red-500/70 text-(--tone-body)"
                        : "border-(--tone-border) text-(--tone-body) hover:border-gold/60"
                  }`}
                >
                  <input
                    ref={i === 0 ? (el) => registerRef("gender", el) : undefined}
                    type="radio"
                    name={`${uid}-gender`}
                    value={g.value}
                    checked={checked}
                    onChange={() => {
                      onChange("gender", g.value);
                      onBlurField("gender");
                    }}
                    className="sr-only"
                  />
                  {g.label}
                </label>
              );
            })}
          </div>
          <FieldError id={genderErrId} msg={errors.gender} />
        </div>
      </div>
    </fieldset>
  );
}
