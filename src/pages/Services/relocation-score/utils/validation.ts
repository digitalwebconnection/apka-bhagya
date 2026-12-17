import type {
  PersonErrors,
  PersonFieldKey,
  PersonInput,
  RelocationInput,
} from "../types/relocation";

export const RELOCATION_SESSION_KEY = "astro:relocationScoreSingleInput";

export function createEmptyPerson(): PersonInput {
  return { name: "", birthDate: "", birthTime: "", place: null, gender: "" };
}

export function createEmptyInput(): RelocationInput {
  return {
    person: createEmptyPerson(),
    destination: "",
  };
}

export function validateField(
  p: PersonInput,
  field: PersonFieldKey,
): string | undefined {
  switch (field) {
    case "name": {
      const n = p.name.trim();
      if (n.length < 2) return "Enter your full name (min 2 characters).";
      if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(n)) {
        return "Name can only contain letters, spaces and . ' -";
      }
      return undefined;
    }
    case "date": {
      if (!p.birthDate) return "Select your birth date.";
      const d = new Date(`${p.birthDate}T00:00:00`);
      if (Number.isNaN(d.getTime())) return "Enter a valid birth date.";
      if (d.getFullYear() < 1900) return "Year must be 1900 or later.";
      if (d > new Date()) return "Birth date cannot be in the future.";
      return undefined;
    }
    case "time":
      if (!p.birthTime) return "Select your birth time.";
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.birthTime)) {
        return "Enter a valid time (HH:MM).";
      }
      return undefined;
    case "place":
      return p.place ? undefined : "Pick your birth place from suggestions.";
    case "gender":
      return p.gender ? undefined : "Select your gender.";
  }
}

export const FIELD_ORDER: PersonFieldKey[] = [
  "name",
  "date",
  "time",
  "place",
  "gender",
];

export function validateAll(input: RelocationInput): {
  isValid: boolean;
  errors: PersonErrors;
} {
  const errors: PersonErrors = {};
  for (const f of FIELD_ORDER) {
    const e = validateField(input.person, f);
    if (e) errors[f] = e;
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function saveInput(input: RelocationInput): void {
  try {
    sessionStorage.setItem(RELOCATION_SESSION_KEY, JSON.stringify(input));
  } catch {
    /* ignore */
  }
}

export function loadInput(): RelocationInput | null {
  try {
    const raw = sessionStorage.getItem(RELOCATION_SESSION_KEY);
    return raw ? (JSON.parse(raw) as RelocationInput) : null;
  } catch {
    return null;
  }
}

export function serializeInputToParams(input: RelocationInput): URLSearchParams {
  const p = new URLSearchParams();
  p.set("n", input.person.name);
  p.set("d", input.person.birthDate);
  p.set("t", input.person.birthTime);
  p.set("g", input.person.gender);
  if (input.person.place) p.set("p", JSON.stringify(input.person.place));
  if (input.destination.trim()) p.set("dest", input.destination.trim());
  return p;
}

export function parseInputFromParams(params: URLSearchParams): RelocationInput | null {
  try {
    const name = params.get("n");
    if (!name) return null;
    const placeRaw = params.get("p");
    return {
      person: {
        name,
        birthDate: params.get("d") ?? "",
        birthTime: params.get("t") ?? "",
        gender: (params.get("g") ?? "") as PersonInput["gender"],
        place: placeRaw ? JSON.parse(placeRaw) : null,
      },
      destination: params.get("dest") ?? "",
    };
  } catch {
    return null;
  }
}
