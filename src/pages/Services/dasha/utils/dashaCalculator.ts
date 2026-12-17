import { PLANET_DASHA_DATA } from "../data/dashaContent";
import type {
  AntardashaPeriod,
  DashaCalculationResult,
  DashaFormInput,
  DashaGender,
  DashaPlanetId,
  MahadashaPeriod,
  PratyantarPeriod,
} from "../types/dasha.types";

/**
 * Classical Vimshottari Dasha sequence (120-year cycle).
 * Structured as a standalone module so a full astronomical ephemeris engine
 * can replace `calculateVimshottariDasha` later without touching UI components.
 */

const VIMSHOTTARI_SEQUENCE: DashaPlanetId[] = [
  "Ketu",
  "Venus",
  "Sun",
  "Moon",
  "Mars",
  "Rahu",
  "Jupiter",
  "Saturn",
  "Mercury",
];

const NAKSHATRAS_LIST = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
];

const MOON_SIGNS = [
  "Aries (Mesha)",
  "Taurus (Vrishabha)",
  "Gemini (Mithuna)",
  "Cancer (Karka)",
  "Leo (Simha)",
  "Virgo (Kanya)",
  "Libra (Tula)",
  "Scorpio (Vrishchika)",
  "Sagittarius (Dhanu)",
  "Capricorn (Makara)",
  "Aquarius (Kumbha)",
  "Pisces (Meena)",
];

const DAY_MS = 86_400_000;
const SOLAR_YEAR_DAYS = 365.2425;
const STORAGE_KEY = "astro:dashaFormInput";

function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

function hashBirthSeed(input: DashaFormInput): number {
  const seedStr = `${input.birthDate}|${input.birthTime}|${input.birthPlace.toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildPratyantars(
  mahaPlanet: DashaPlanetId,
  antarPlanet: DashaPlanetId,
  antarStart: Date,
  antarEnd: Date,
  now: Date,
): PratyantarPeriod[] {
  const totalMs = Math.max(DAY_MS, antarEnd.getTime() - antarStart.getTime());
  const startIdx = VIMSHOTTARI_SEQUENCE.indexOf(antarPlanet);
  let cursor = antarStart;
  const items: PratyantarPeriod[] = [];

  for (let i = 0; i < VIMSHOTTARI_SEQUENCE.length; i += 1) {
    const planet = VIMSHOTTARI_SEQUENCE[(startIdx + i) % 9];
    const ratio = PLANET_DASHA_DATA[planet].years / 120;
    const nextCursor =
      i === 8 ? antarEnd : new Date(cursor.getTime() + totalMs * ratio);
    const isCurrent = now >= cursor && now < nextCursor;
    const durationDays = Math.max(
      1,
      Math.round((nextCursor.getTime() - cursor.getTime()) / DAY_MS),
    );

    items.push({
      id: `${mahaPlanet}-${antarPlanet}-${planet}`,
      planet,
      startDate: formatShortDate(cursor),
      endDate: formatShortDate(nextCursor),
      durationDays,
      isCurrent,
    });
    cursor = nextCursor;
  }
  return items;
}

function buildAntardashas(
  mahaPlanet: DashaPlanetId,
  mahaStart: Date,
  mahaEnd: Date,
  now: Date,
): AntardashaPeriod[] {
  const totalMs = Math.max(DAY_MS, mahaEnd.getTime() - mahaStart.getTime());
  const startIdx = VIMSHOTTARI_SEQUENCE.indexOf(mahaPlanet);
  let cursor = mahaStart;
  const items: AntardashaPeriod[] = [];

  for (let i = 0; i < VIMSHOTTARI_SEQUENCE.length; i += 1) {
    const planet = VIMSHOTTARI_SEQUENCE[(startIdx + i) % 9];
    const ratio = PLANET_DASHA_DATA[planet].years / 120;
    const nextCursor =
      i === 8 ? mahaEnd : new Date(cursor.getTime() + totalMs * ratio);
    const isCurrent = now >= cursor && now < nextCursor;
    const spanMs = Math.max(1, nextCursor.getTime() - cursor.getTime());
    const progressPercent = isCurrent
      ? Math.max(
          1,
          Math.min(
            99,
            Math.round(((now.getTime() - cursor.getTime()) / spanMs) * 100),
          ),
        )
      : now >= nextCursor
        ? 100
        : 0;

    const durationMonths = Math.max(
      1,
      Math.round((nextCursor.getTime() - cursor.getTime()) / (DAY_MS * 30.437)),
    );

    items.push({
      id: `${mahaPlanet}-${planet}`,
      planet,
      startDate: formatShortDate(cursor),
      endDate: formatShortDate(nextCursor),
      durationMonths,
      isCurrent,
      progressPercent,
      pratyantars: buildPratyantars(mahaPlanet, planet, cursor, nextCursor, now),
    });

    cursor = nextCursor;
  }

  return items;
}

export function calculateVimshottariDasha(
  input: DashaFormInput,
  referenceNow: Date = new Date(),
): DashaCalculationResult {
  const [yStr, mStr, dStr] = input.birthDate.split("-");
  const [hhStr, mmStr] = (input.birthTime || "12:00").split(":");
  const birthDateObj = new Date(
    Number(yStr) || 1995,
    (Number(mStr) || 1) - 1,
    Number(dStr) || 1,
    Number(hhStr) || 12,
    Number(mmStr) || 0,
  );

  const seed = hashBirthSeed(input);
  const nakshatraIdx = seed % 27;
  const birthNakshatra = NAKSHATRAS_LIST[nakshatraIdx];
  const moonSign = MOON_SIGNS[Math.floor((nakshatraIdx * 12) / 27) % 12];

  const startPlanetIdx = nakshatraIdx % 9;
  const firstPlanet = VIMSHOTTARI_SEQUENCE[startPlanetIdx];
  const firstFullYears = PLANET_DASHA_DATA[firstPlanet].years;
  const balanceFraction = 0.28 + ((seed % 65) / 100);
  const firstRemainingYears = Number((firstFullYears * balanceFraction).toFixed(2));
  const balanceYearsFloor = Math.floor(firstRemainingYears);
  const balanceMonths = Math.round((firstRemainingYears - balanceYearsFloor) * 12);

  // Build 9 Mahadashas spanning 120 years from birth
  const mahadashas: MahadashaPeriod[] = [];
  let cursor = birthDateObj;
  let ageCursor = 0;

  for (let i = 0; i < 9; i += 1) {
    const planet = VIMSHOTTARI_SEQUENCE[(startPlanetIdx + i) % 9];
    const info = PLANET_DASHA_DATA[planet];
    const spanYears = i === 0 ? firstRemainingYears : info.years;
    const periodEnd = addDays(cursor, spanYears * SOLAR_YEAR_DAYS);
    const isCurrent = referenceNow >= cursor && referenceNow < periodEnd;
    const isCompleted = referenceNow >= periodEnd;
    const spanMs = Math.max(1, periodEnd.getTime() - cursor.getTime());
    const progressPercent = isCurrent
      ? Math.max(
          1,
          Math.min(
            99,
            Math.round(((referenceNow.getTime() - cursor.getTime()) / spanMs) * 100),
          ),
        )
      : isCompleted
        ? 100
        : 0;

    const startAge = Math.round(ageCursor);
    const endAge = Math.round(ageCursor + spanYears);
    const antardashas = buildAntardashas(planet, cursor, periodEnd, referenceNow);

    mahadashas.push({
      id: `maha-${planet}-${i}`,
      planet,
      years: info.years,
      startDate: formatShortDate(cursor),
      endDate: formatShortDate(periodEnd),
      startAge,
      endAge,
      isCurrent,
      isCompleted,
      progressPercent,
      reading: info.summary,
      antardashas,
    });

    cursor = periodEnd;
    ageCursor += spanYears;
  }

  // Fallback if referenceNow is before birth or past 120 years
  const currentMahadasha =
    mahadashas.find((m) => m.isCurrent) ??
    (referenceNow < birthDateObj ? mahadashas[0] : mahadashas[mahadashas.length - 1]);

  if (!mahadashas.some((m) => m.isCurrent)) {
    currentMahadasha.isCurrent = true;
    currentMahadasha.progressPercent = 12;
  }

  const currentAntardasha =
    currentMahadasha.antardashas.find((a) => a.isCurrent) ??
    currentMahadasha.antardashas[0];
  currentAntardasha.isCurrent = true;

  const currentPratyantar =
    currentAntardasha.pratyantars.find((p) => p.isCurrent) ??
    currentAntardasha.pratyantars[0];
  currentPratyantar.isCurrent = true;

  const currentPhaseSummary = `You are currently in ${currentMahadasha.planet} Mahadasha with ${currentAntardasha.planet} Antardasha and ${currentPratyantar.planet} Pratyantardasha (${currentMahadasha.progressPercent}% through this major period).`;

  return {
    input,
    birthNakshatra,
    moonSign,
    balanceAtBirthText: `${firstPlanet} (${balanceYearsFloor}y ${balanceMonths}m remaining at birth)`,
    currentMahadasha,
    currentAntardasha,
    currentPratyantar,
    currentPhaseSummary,
    mahadashas,
  };
}

export function saveDashaInputToSession(input: DashaFormInput): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(input));
  } catch {
    // Ignore storage errors in private mode
  }
}

export function loadDashaInputFromSession(): DashaFormInput | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DashaFormInput>;
    if (!parsed.name || !parsed.birthDate || !parsed.birthPlace) return null;
    return {
      name: parsed.name,
      gender: parsed.gender ?? "male",
      birthDate: parsed.birthDate,
      birthTime: parsed.birthTime || "12:00",
      birthPlace: parsed.birthPlace,
      lat: parsed.lat,
      lon: parsed.lon,
    };
  } catch {
    return null;
  }
}

export function serializeDashaInputToQuery(input: DashaFormInput): string {
  const params = new URLSearchParams({
    name: input.name,
    gender: input.gender,
    dob: input.birthDate,
    tob: input.birthTime,
    pob: input.birthPlace,
  });
  if (typeof input.lat === "number") params.set("lat", String(input.lat));
  if (typeof input.lon === "number") params.set("lon", String(input.lon));
  return params.toString();
}

export function parseDashaInputFromQuery(
  params: URLSearchParams,
): DashaFormInput | null {
  const name = params.get("name")?.trim();
  const birthDate = params.get("dob")?.trim();
  const birthPlace = params.get("pob")?.trim();
  if (!name || !birthDate || !birthPlace) return null;
  const rawGender = params.get("gender");
  const gender: DashaGender =
    rawGender === "female" || rawGender === "other" ? rawGender : "male";
  const birthTime = params.get("tob")?.trim() || "12:00";
  const lat = Number(params.get("lat"));
  const lon = Number(params.get("lon"));

  return {
    name,
    gender,
    birthDate,
    birthTime,
    birthPlace,
    lat: Number.isFinite(lat) ? lat : undefined,
    lon: Number.isFinite(lon) ? lon : undefined,
  };
}
