import { MATCHING_CITIES } from "../data/cities";
import type {
  AmPm,
  CityOption,
  MatchingFormState,
  PartnerDetails,
} from "../types/matching";

function encodePartnerTime(p: PartnerDetails): string {
  if (p.unknownTime) return "unknown";
  return `${p.hour.padStart(2, "0")}:${p.minute.padStart(2, "0")}:${p.ampm}`;
}

function encodePartnerDob(p: PartnerDetails): string {
  return `${p.year.padStart(4, "0")}-${p.month.padStart(2, "0")}-${p.day.padStart(2, "0")}`;
}

export function serializeMatchingToSearchParams(
  input: MatchingFormState,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("bn", input.boy.name.trim());
  params.set("bd", encodePartnerDob(input.boy));
  params.set("bt", encodePartnerTime(input.boy));
  if (input.boy.place) {
    params.set("bp", input.boy.place.id);
  }

  params.set("gn", input.girl.name.trim());
  params.set("gd", encodePartnerDob(input.girl));
  params.set("gt", encodePartnerTime(input.girl));
  if (input.girl.place) {
    params.set("gp", input.girl.place.id);
  }
  return params;
}

function parsePartnerParams(
  name: string | null,
  dob: string | null,
  tob: string | null,
  placeId: string | null,
): PartnerDetails | null {
  if (!name || name.trim().length < 2 || !dob || !placeId) return null;

  const dobParts = dob.split("-");
  if (dobParts.length !== 3) return null;
  const [yearRaw, monthRaw, dayRaw] = dobParts;
  const y = Number(yearRaw);
  const m = Number(monthRaw);
  const d = Number(dayRaw);
  if (
    !Number.isInteger(y) ||
    !Number.isInteger(m) ||
    !Number.isInteger(d) ||
    y < 1900 ||
    m < 1 ||
    m > 12 ||
    d < 1 ||
    d > 31
  ) {
    return null;
  }

  const city: CityOption | undefined = MATCHING_CITIES.find(
    (c) => c.id === placeId,
  );
  if (!city) return null;

  const unknownTime = !tob || tob === "unknown";
  let hour = "12";
  let minute = "00";
  let ampm: AmPm = "PM";

  if (!unknownTime && tob) {
    const [h, min, ap] = tob.split(":");
    hour = (h || "10").padStart(2, "0");
    minute = (min || "30").padStart(2, "0");
    ampm = ap === "PM" ? "PM" : "AM";
  }

  return {
    name: name.trim(),
    day: String(d),
    month: String(m),
    year: String(y),
    hour,
    minute,
    ampm,
    unknownTime,
    place: city,
  };
}

export function parseMatchingFromSearchParams(
  params: URLSearchParams,
): MatchingFormState | null {
  const boy = parsePartnerParams(
    params.get("bn"),
    params.get("bd"),
    params.get("bt"),
    params.get("bp"),
  );
  const girl = parsePartnerParams(
    params.get("gn"),
    params.get("gd"),
    params.get("gt"),
    params.get("gp"),
  );

  if (!boy || !girl) return null;
  return { boy, girl };
}
