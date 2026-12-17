import type {
  BusinessMatchErrors,
  BusinessMatchInput,
  PartnerErrors,
  PartnerFieldKey,
  PartnerInput,
} from "../types/partner";

export const BUSINESS_MATCH_SESSION_KEY = "astro:businessPartnerMatchInput";

export function createEmptyPartner(): PartnerInput {
  return { name: "", birthDate: "", birthTime: "", place: null, gender: "" };
}

export function createEmptyInput(): BusinessMatchInput {
  return { partner1: createEmptyPartner(), partner2: createEmptyPartner() };
}

export function validateField(
  p: PartnerInput,
  field: PartnerFieldKey,
  label: string,
): string | undefined {
  switch (field) {
    case "name": {
      const n = p.name.trim();
      if (n.length < 2) return `Enter ${label} full name (min 2 characters).`;
      if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(n))
        return "Name can only contain letters, spaces and . ' -";
      return undefined;
    }
    case "date": {
      if (!p.birthDate) return `Select ${label} birth date.`;
      const d = new Date(`${p.birthDate}T00:00:00`);
      if (Number.isNaN(d.getTime())) return "Enter a valid birth date.";
      if (d.getFullYear() < 1900) return "Year must be 1900 or later.";
      if (d > new Date()) return "Birth date cannot be in the future.";
      return undefined;
    }
    case "time":
      if (!p.birthTime) return `Select ${label} birth time.`;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.birthTime))
        return "Enter a valid time (HH:MM).";
      return undefined;
    case "place":
      return p.place ? undefined : `Pick ${label} birth place from suggestions.`;
    case "gender":
      return p.gender ? undefined : `Select ${label} gender.`;
  }
}

export const FIELD_ORDER: PartnerFieldKey[] = [
  "name",
  "date",
  "time",
  "place",
  "gender",
];

export function validatePartner(p: PartnerInput, label: string): PartnerErrors {
  const out: PartnerErrors = {};
  for (const f of FIELD_ORDER) {
    const e = validateField(p, f, label);
    if (e) out[f] = e;
  }
  return out;
}

export function validateAll(input: BusinessMatchInput): {
  isValid: boolean;
  errors: BusinessMatchErrors;
} {
  const errors: BusinessMatchErrors = {
    partner1: validatePartner(input.partner1, "Partner 1's"),
    partner2: validatePartner(input.partner2, "Partner 2's"),
  };
  return {
    isValid:
      Object.keys(errors.partner1).length === 0 &&
      Object.keys(errors.partner2).length === 0,
    errors,
  };
}

export function saveInput(input: BusinessMatchInput): void {
  try {
    sessionStorage.setItem(BUSINESS_MATCH_SESSION_KEY, JSON.stringify(input));
  } catch {
    /* ignore */
  }
}

export function loadInput(): BusinessMatchInput | null {
  try {
    const raw = sessionStorage.getItem(BUSINESS_MATCH_SESSION_KEY);
    return raw ? (JSON.parse(raw) as BusinessMatchInput) : null;
  } catch {
    return null;
  }
}

export function serializeInputToParams(input: BusinessMatchInput): URLSearchParams {
  const p = new URLSearchParams();
  p.set("p1n", input.partner1.name);
  p.set("p1d", input.partner1.birthDate);
  p.set("p1t", input.partner1.birthTime);
  p.set("p1g", input.partner1.gender);
  if (input.partner1.place) p.set("p1p", JSON.stringify(input.partner1.place));
  p.set("p2n", input.partner2.name);
  p.set("p2d", input.partner2.birthDate);
  p.set("p2t", input.partner2.birthTime);
  p.set("p2g", input.partner2.gender);
  if (input.partner2.place) p.set("p2p", JSON.stringify(input.partner2.place));
  return p;
}

export function parseInputFromParams(params: URLSearchParams): BusinessMatchInput | null {
  try {
    const p1n = params.get("p1n");
    const p2n = params.get("p2n");
    if (!p1n || !p2n) return null;
    const p1p = params.get("p1p");
    const p2p = params.get("p2p");
    return {
      partner1: {
        name: p1n,
        birthDate: params.get("p1d") ?? "",
        birthTime: params.get("p1t") ?? "",
        gender: (params.get("p1g") ?? "") as PartnerInput["gender"],
        place: p1p ? JSON.parse(p1p) : null,
      },
      partner2: {
        name: p2n,
        birthDate: params.get("p2d") ?? "",
        birthTime: params.get("p2t") ?? "",
        gender: (params.get("p2g") ?? "") as PartnerInput["gender"],
        place: p2p ? JSON.parse(p2p) : null,
      },
    };
  } catch {
    return null;
  }
}
