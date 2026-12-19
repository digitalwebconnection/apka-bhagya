import { MATCHING_CITIES } from "../../kundli-match/data/cities";
import type {
  AmPm,
  CityOption,
  MatchingFormState,
  PartnerDetails,
} from "../../kundli-match/types/matching";
import type { LoveCalculatorInput } from "./loveScore";

const LOVE_TO_MATCHING_KEY = "astro:loveToMatchingHandoff";

export function saveLoveMatchingHandoff(input: LoveCalculatorInput): void {
  try {
    window.sessionStorage.setItem(LOVE_TO_MATCHING_KEY, JSON.stringify(input));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadLoveMatchingHandoff(): LoveCalculatorInput | null {
  try {
    const raw = window.sessionStorage.getItem(LOVE_TO_MATCHING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LoveCalculatorInput>;
    if (!parsed?.yourName?.trim() || !parsed?.partnerName?.trim()) {
      return null;
    }
    return parsed as LoveCalculatorInput;
  } catch {
    return null;
  }
}

export function clearLoveMatchingHandoff(): void {
  try {
    window.sessionStorage.removeItem(LOVE_TO_MATCHING_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isValidIsoDob(dob: string): {
  valid: boolean;
  error?: string;
} {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return { valid: false, error: "Use a valid YYYY-MM-DD birth date." };
  }
  const [y, m, d] = dob.split("-").map(Number);
  if (y < 1900) {
    return { valid: false, error: "Birth year must be 1900 or later." };
  }
  const dt = new Date(y, m - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return { valid: false, error: "Please enter a valid calendar date." };
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (dt > today) {
    return { valid: false, error: "Birth date cannot be in the future." };
  }
  return { valid: true };
}

export function findMatchingCity(query?: string): CityOption | null {
  const q = query?.trim().toLowerCase();
  if (!q) return null;
  return (
    MATCHING_CITIES.find(
      (c) =>
        c.displayName.toLowerCase() === q ||
        c.name.toLowerCase() === q ||
        c.id.toLowerCase() === q,
    ) ??
    MATCHING_CITIES.find((c) => q.includes(c.name.toLowerCase())) ??
    null
  );
}

function parse24hTimeTo12h(timeStr?: string): {
  hour: string;
  minute: string;
  ampm: AmPm;
  hasTime: boolean;
} {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) {
    return { hour: "", minute: "", ampm: "AM", hasTime: false };
  }
  const [h24, m] = timeStr.split(":").map(Number);
  const ampm: AmPm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour: String(h12).padStart(2, "0"),
    minute: String(m).padStart(2, "0"),
    ampm,
    hasTime: true,
  };
}

function toPartnerDetails(
  name: string,
  dob?: string,
  birthTime?: string,
  location?: string,
): PartnerDetails {
  let day = "";
  let month = "";
  let year = "";
  if (dob && isValidIsoDob(dob).valid) {
    const [y, m, d] = dob.split("-");
    year = y;
    month = m;
    day = d;
  }

  const parsedTime = parse24hTimeTo12h(birthTime);

  return {
    name: name.trim(),
    day,
    month,
    year,
    hour: parsedTime.hour,
    minute: parsedTime.minute,
    ampm: parsedTime.ampm,
    unknownTime: false,
    place: findMatchingCity(location),
  };
}

export function mapLoveInputToMatchingState(
  input: LoveCalculatorInput,
): MatchingFormState {
  // Assign male -> boy and female -> girl when genders differ; otherwise keep order
  const swap =
    input.yourGender === "female" && input.partnerGender === "male";

  const boySource = swap
    ? {
        name: input.partnerName,
        dob: input.partnerDob,
        time: input.partnerBirthTime,
        loc: input.partnerLocation,
      }
    : {
        name: input.yourName,
        dob: input.yourDob,
        time: input.yourBirthTime,
        loc: input.yourLocation,
      };

  const girlSource = swap
    ? {
        name: input.yourName,
        dob: input.yourDob,
        time: input.yourBirthTime,
        loc: input.yourLocation,
      }
    : {
        name: input.partnerName,
        dob: input.partnerDob,
        time: input.partnerBirthTime,
        loc: input.partnerLocation,
      };

  return {
    boy: toPartnerDetails(
      boySource.name,
      boySource.dob,
      boySource.time,
      boySource.loc,
    ),
    girl: toPartnerDetails(
      girlSource.name,
      girlSource.dob,
      girlSource.time,
      girlSource.loc,
    ),
  };
}
