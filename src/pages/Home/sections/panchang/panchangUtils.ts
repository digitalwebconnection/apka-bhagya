import {
  Body,
  Ecliptic,
  EclipticGeoMoon,
  Equator,
  GeoVector,
  Horizon,
  MoonPhase,
  Observer,
  SearchRiseSet,
} from "astronomy-engine";

export interface CityLocation {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export const PRESET_CITIES: CityLocation[] = [
  { id: "delhi", name: "New Delhi", region: "India", lat: 28.6139, lon: 77.209, timeZone: "Asia/Kolkata" },
  { id: "varanasi", name: "Varanasi", region: "India", lat: 25.3176, lon: 82.9739, timeZone: "Asia/Kolkata" },
  { id: "ujjain", name: "Ujjain", region: "India", lat: 23.1765, lon: 75.7885, timeZone: "Asia/Kolkata" },
  { id: "mumbai", name: "Mumbai", region: "India", lat: 19.076, lon: 72.8777, timeZone: "Asia/Kolkata" },
  { id: "bengaluru", name: "Bengaluru", region: "India", lat: 12.9716, lon: 77.5946, timeZone: "Asia/Kolkata" },
  { id: "london", name: "London", region: "UK", lat: 51.5072, lon: -0.1276, timeZone: "Europe/London" },
  { id: "new-york", name: "New York", region: "USA", lat: 40.7128, lon: -74.006, timeZone: "America/New_York" },
];

const TITHI_NAMES = [
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Purnima",
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Amavasya",
];

const NAKSHATRA_NAMES = [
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

const RASHI_NAMES = [
  "Mesha (Aries)",
  "Vrishabha (Taurus)",
  "Mithuna (Gemini)",
  "Karka (Cancer)",
  "Simha (Leo)",
  "Kanya (Virgo)",
  "Tula (Libra)",
  "Vrishchika (Scorpio)",
  "Dhanu (Sagittarius)",
  "Makara (Capricorn)",
  "Kumbha (Aquarius)",
  "Meena (Pisces)",
];

const YOGA_NAMES = [
  "Vishkambha",
  "Priti",
  "Ayushman",
  "Saubhagya",
  "Shobhana",
  "Atiganda",
  "Sukarma",
  "Dhriti",
  "Shula",
  "Ganda",
  "Vriddhi",
  "Dhruva",
  "Vyaghata",
  "Harshana",
  "Vajra",
  "Siddhi",
  "Vyatipata",
  "Variyana",
  "Parigha",
  "Shiva",
  "Siddha",
  "Sadhya",
  "Shubha",
  "Shukla",
  "Brahma",
  "Indra",
  "Vaidhriti",
];

const MOVABLE_KARANAS = [
  "Bava",
  "Balava",
  "Kaulava",
  "Taitila",
  "Garaja",
  "Vanija",
  "Vishti (Bhadra)",
];

const VARA_INFO = [
  { vedic: "Ravivara", ruler: "Surya (Sun)" },
  { vedic: "Somavara", ruler: "Chandra (Moon)" },
  { vedic: "Mangalavara", ruler: "Mangala (Mars)" },
  { vedic: "Budhavara", ruler: "Budha (Mercury)" },
  { vedic: "Guruvara", ruler: "Guru (Jupiter)" },
  { vedic: "Shukravara", ruler: "Shukra (Venus)" },
  { vedic: "Shanivara", ruler: "Shani (Saturn)" },
];

// Weekday index (0=Sun..6=Sat) -> 1/8th daylight segment (0..7)
const RAHU_KAAL_SEGMENT = [7, 1, 6, 4, 5, 3, 2];
const YAMAGANDA_SEGMENT = [4, 3, 2, 1, 0, 6, 5];
const GULIKA_SEGMENT = [6, 5, 4, 3, 2, 1, 0];

// Dynamic Lahiri Chitrapaksha Ayanamsa relative to J2000.0
function getLahiriAyanamsa(date: Date): number {
  const daysSinceJ2000 =
    (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
  return 23.853 + (daysSinceJ2000 / 365.25) * (50.290966 / 3600);
}

export type WindowStatus = "Active Now" | "Upcoming" | "Completed";

export interface UpcomingWindow {
  name: string;
  time: string;
  countdown: string;
  isTomorrow: boolean;
  arcWindow: { start: number; end: number } | null;
}

export interface GrahaPosition {
  id: string;
  glyph: string;
  vedicName: string;
  englishName: string;
  rashi: string;
  degreeInRashi: number;
  siderealLon: number;
}

export interface PanchangData {
  weekday: string;
  vara: { vedic: string; ruler: string };
  paksha: string;
  tithiName: string;
  tithiProgress: number;
  phaseAngle: number;
  illumination: number;
  nakshatra: string;
  nakshatraPada: number;
  nakshatraProgress: number;
  yoga: string;
  karana: string;
  sunRashi: string;
  moonRashi: string;
  sunAltitude: number;
  sunrise: string;
  sunset: string;
  solarNoon: string;
  daylightDuration: string;
  brahmaMuhurta: string;
  abhijit: string;
  abhijitStatus: WindowStatus;
  abhijitWindow: { start: number; end: number };
  rahuKaal: string;
  rahuStatus: WindowStatus;
  rahuWindow: { start: number; end: number };
  yamaganda: string;
  yamagandaStatus: WindowStatus;
  nextMuhurat: UpcomingWindow;
  nextKaal: UpcomingWindow;
  sunProgress: number;
  isDaytime: boolean;
  planets: GrahaPosition[];
}

export function formatTime(date: Date | null, timeZone?: string): string {
  if (!date) return "--:--";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(date);
}

function getKaranaName(halfTithiIndex: number): string {
  if (halfTithiIndex === 0) return "Kimstughna";
  if (halfTithiIndex === 57) return "Shakuni";
  if (halfTithiIndex === 58) return "Chatushpada";
  if (halfTithiIndex === 59) return "Naga";
  return MOVABLE_KARANAS[(halfTithiIndex - 1) % 7];
}

function getWindowStatus(nowMs: number, startMs: number, endMs: number): WindowStatus {
  if (nowMs >= startMs && nowMs <= endMs) return "Active Now";
  if (nowMs > endMs) return "Completed";
  return "Upcoming";
}

function formatCountdown(targetMs: number, nowMs: number): string {
  const diffMin = Math.max(1, Math.round((targetMs - nowMs) / 60000));
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  if (hrs > 0 && mins > 0) return `in ${hrs}h ${mins}m`;
  if (hrs > 0) return `in ${hrs}h`;
  return `in ${mins}m`;
}

function computeSiderealPosition(body: Body, date: Date, ayanamsa: number): number {
  if (body === Body.Moon) {
    const geoMoon = EclipticGeoMoon(date);
    return (geoMoon.lon - ayanamsa + 360) % 360;
  }
  const ecl = Ecliptic(GeoVector(body, date, true));
  return (ecl.elon - ayanamsa + 360) % 360;
}

export function computePanchang(
  now: Date,
  location: CityLocation,
  sunOverride?: { sunrise: Date; sunset: Date } | null,
): PanchangData {
  const observer = new Observer(location.lat, location.lon, 0);
  const ayanamsa = getLahiriAyanamsa(now);
  const tz = location.timeZone;

  // Approximate local midnight for the target longitude so SearchRiseSet finds today's sunrise/sunset
  const approxOffsetMs = Math.round(location.lon / 15) * 3600000;
  const shiftedNow = new Date(now.getTime() + approxOffsetMs);
  shiftedNow.setUTCHours(0, 0, 0, 0);
  const startOfDay = new Date(shiftedNow.getTime() - approxOffsetMs);

  const sunrise =
    sunOverride?.sunrise ??
    SearchRiseSet(Body.Sun, observer, +1, startOfDay, 1)?.date ??
    null;
  const sunset =
    sunOverride?.sunset ??
    SearchRiseSet(Body.Sun, observer, -1, sunrise ?? startOfDay, 1)?.date ??
    null;

  const phaseAngle = MoonPhase(now);
  const tithiExact = phaseAngle / 12;
  const tithiIndex = Math.floor(tithiExact) % 30;
  const tithiProgress = Math.round((tithiExact - Math.floor(tithiExact)) * 100);
  const paksha = tithiIndex < 15 ? "Shukla Paksha" : "Krishna Paksha";
  const tithiName = TITHI_NAMES[tithiIndex];
  const illumination = Math.round(
    ((1 - Math.cos((phaseAngle * Math.PI) / 180)) / 2) * 100,
  );

  const halfTithiIndex = Math.floor(phaseAngle / 6) % 60;
  const karana = getKaranaName(halfTithiIndex);

  const moonSiderealLon = computeSiderealPosition(Body.Moon, now, ayanamsa);
  const nakshatraSpan = 360 / 27;
  const nakshatraExact = moonSiderealLon / nakshatraSpan;
  const nakshatraIndex = Math.floor(nakshatraExact) % 27;
  const nakshatra = NAKSHATRA_NAMES[nakshatraIndex];
  const nakshatraFrac = nakshatraExact - Math.floor(nakshatraExact);
  const nakshatraPada = Math.min(4, Math.floor(nakshatraFrac * 4) + 1);
  const nakshatraProgress = Math.round(nakshatraFrac * 100);

  const sunSiderealLon = computeSiderealPosition(Body.Sun, now, ayanamsa);
  const sunRashi = RASHI_NAMES[Math.floor(sunSiderealLon / 30) % 12];
  const moonRashi = RASHI_NAMES[Math.floor(moonSiderealLon / 30) % 12];

  const yogaLon = (sunSiderealLon + moonSiderealLon) % 360;
  const yogaIndex = Math.floor(yogaLon / nakshatraSpan) % 27;
  const yoga = YOGA_NAMES[yogaIndex];

  const sunEqu = Equator(Body.Sun, now, observer, true, true);
  const sunHor = Horizon(now, observer, sunEqu.ra, sunEqu.dec, "normal");
  const sunAltitude = Math.round(sunHor.altitude);

  const dayOfWeek = now.getDay();
  const vara = VARA_INFO[dayOfWeek];

  let abhijit = "11:48 AM – 12:36 PM";
  let rahuKaal = "01:30 PM – 03:00 PM";
  let yamaganda = "09:00 AM – 10:30 AM";
  let solarNoon = "12:12 PM";
  let daylightDuration = "10h 24m";
  let rahuStatus: WindowStatus = "Upcoming";
  let abhijitStatus: WindowStatus = "Upcoming";
  let yamagandaStatus: WindowStatus = "Upcoming";
  let abhijitWindow = { start: 0.46, end: 0.54 };
  let rahuWindow = { start: 0.625, end: 0.75 };
  let sunProgress = 0.5;
  let isDaytime = false;
  let nextMuhurat: UpcomingWindow = {
    name: "Godhuli Muhurat",
    time: "05:15 PM – 06:03 PM",
    countdown: "Upcoming",
    isTomorrow: false,
    arcWindow: { start: 0.92, end: 1 },
  };
  let nextKaal: UpcomingWindow = {
    name: "Rahu Kaal",
    time: "01:30 PM – 03:00 PM",
    countdown: "Tomorrow",
    isTomorrow: true,
    arcWindow: null,
  };

  const brahmaMuhurta = sunrise
    ? `${formatTime(new Date(sunrise.getTime() - 96 * 60000), tz)} – ${formatTime(new Date(sunrise.getTime() - 48 * 60000), tz)}`
    : "05:22 AM – 06:10 AM";

  if (sunrise && sunset && sunset.getTime() > sunrise.getTime()) {
    const span = sunset.getTime() - sunrise.getTime();
    const nowMs = now.getTime();
    const totalMin = Math.round(span / 60000);
    daylightDuration = `${Math.floor(totalMin / 60)}h ${totalMin % 60}m`;

    const noonMs = sunrise.getTime() + span / 2;
    solarNoon = formatTime(new Date(noonMs), tz);

    const abhijitHalf = span / 30; // 1/15th of daylight duration centered on solar noon
    const aStart = noonMs - abhijitHalf;
    const aEnd = noonMs + abhijitHalf;
    abhijit = `${formatTime(new Date(aStart), tz)} – ${formatTime(new Date(aEnd), tz)}`;
    abhijitStatus = getWindowStatus(nowMs, aStart, aEnd);
    abhijitWindow = {
      start: (aStart - sunrise.getTime()) / span,
      end: (aEnd - sunrise.getTime()) / span,
    };

    const segLen = span / 8;
    const rSeg = RAHU_KAAL_SEGMENT[dayOfWeek];
    const rStart = sunrise.getTime() + rSeg * segLen;
    const rEnd = sunrise.getTime() + (rSeg + 1) * segLen;
    rahuKaal = `${formatTime(new Date(rStart), tz)} – ${formatTime(new Date(rEnd), tz)}`;
    rahuStatus = getWindowStatus(nowMs, rStart, rEnd);
    rahuWindow = {
      start: rSeg / 8,
      end: (rSeg + 1) / 8,
    };

    const ySeg = YAMAGANDA_SEGMENT[dayOfWeek];
    const yStart = sunrise.getTime() + ySeg * segLen;
    const yEnd = sunrise.getTime() + (ySeg + 1) * segLen;
    yamaganda = `${formatTime(new Date(yStart), tz)} – ${formatTime(new Date(yEnd), tz)}`;
    yamagandaStatus = getWindowStatus(nowMs, yStart, yEnd);

    const gSeg = GULIKA_SEGMENT[dayOfWeek];
    const gStart = sunrise.getTime() + gSeg * segLen;
    const gEnd = sunrise.getTime() + (gSeg + 1) * segLen;

    const brahmaStart = sunrise.getTime() - 96 * 60000;
    const brahmaEnd = sunrise.getTime() - 48 * 60000;
    const godhuliStart = sunset.getTime() - 12 * 60000;
    const godhuliEnd = sunset.getTime() + 12 * 60000;

    const muhuratCandidates = [
      { name: "Brahma Muhurta", start: brahmaStart, end: brahmaEnd },
      { name: "Abhijit Muhurat", start: aStart, end: aEnd },
      { name: "Godhuli Muhurat", start: godhuliStart, end: godhuliEnd },
    ].sort((a, b) => a.start - b.start);

    const upcomingM = muhuratCandidates.find((m) => m.start > nowMs);
    if (upcomingM) {
      const wStart = Math.max(0, (upcomingM.start - sunrise.getTime()) / span);
      const wEnd = Math.min(1, (upcomingM.end - sunrise.getTime()) / span);
      nextMuhurat = {
        name: upcomingM.name,
        time: `${formatTime(new Date(upcomingM.start), tz)} – ${formatTime(new Date(upcomingM.end), tz)}`,
        countdown: formatCountdown(upcomingM.start, nowMs),
        isTomorrow: false,
        arcWindow: wEnd > wStart ? { start: wStart, end: wEnd } : null,
      };
    } else {
      const tmrBrahmaStart = brahmaStart + 86400000;
      const tmrBrahmaEnd = brahmaEnd + 86400000;
      nextMuhurat = {
        name: "Brahma Muhurta",
        time: `${formatTime(new Date(tmrBrahmaStart), tz)} – ${formatTime(new Date(tmrBrahmaEnd), tz)}`,
        countdown: formatCountdown(tmrBrahmaStart, nowMs),
        isTomorrow: true,
        arcWindow: null,
      };
    }

    const kaalCandidates = [
      { name: "Rahu Kaal", start: rStart, end: rEnd },
      { name: "Yamaganda Kaal", start: yStart, end: yEnd },
      { name: "Gulika Kaal", start: gStart, end: gEnd },
    ].sort((a, b) => a.start - b.start);

    const upcomingK = kaalCandidates.find((k) => k.start > nowMs);
    if (upcomingK) {
      const kStart = Math.max(0, (upcomingK.start - sunrise.getTime()) / span);
      const kEnd = Math.min(1, (upcomingK.end - sunrise.getTime()) / span);
      nextKaal = {
        name: upcomingK.name,
        time: `${formatTime(new Date(upcomingK.start), tz)} – ${formatTime(new Date(upcomingK.end), tz)}`,
        countdown: formatCountdown(upcomingK.start, nowMs),
        isTomorrow: false,
        arcWindow: kEnd > kStart ? { start: kStart, end: kEnd } : null,
      };
    } else {
      const tmrRahuSeg = RAHU_KAAL_SEGMENT[(dayOfWeek + 1) % 7];
      const tmrRahuStart = sunrise.getTime() + 86400000 + tmrRahuSeg * segLen;
      const tmrRahuEnd = tmrRahuStart + segLen;
      nextKaal = {
        name: "Rahu Kaal",
        time: `${formatTime(new Date(tmrRahuStart), tz)} – ${formatTime(new Date(tmrRahuEnd), tz)}`,
        countdown: formatCountdown(tmrRahuStart, nowMs),
        isTomorrow: true,
        arcWindow: null,
      };
    }

    const rawP = (nowMs - sunrise.getTime()) / span;
    isDaytime = rawP >= 0 && rawP <= 1;
    sunProgress = Math.min(1, Math.max(0, rawP));
  }

  const weekday = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: tz,
  }).format(now);

  const planetDefs: Array<{
    id: string;
    body: Body;
    glyph: string;
    vedicName: string;
    englishName: string;
  }> = [
    { id: "surya", body: Body.Sun, glyph: "☉", vedicName: "Surya", englishName: "Sun" },
    { id: "chandra", body: Body.Moon, glyph: "☽", vedicName: "Chandra", englishName: "Moon" },
    { id: "mangala", body: Body.Mars, glyph: "♂", vedicName: "Mangala", englishName: "Mars" },
    { id: "budha", body: Body.Mercury, glyph: "☿", vedicName: "Budha", englishName: "Mercury" },
    { id: "guru", body: Body.Jupiter, glyph: "♃", vedicName: "Guru", englishName: "Jupiter" },
    { id: "shukra", body: Body.Venus, glyph: "♀", vedicName: "Shukra", englishName: "Venus" },
    { id: "shani", body: Body.Saturn, glyph: "♄", vedicName: "Shani", englishName: "Saturn" },
  ];

  const planets: GrahaPosition[] = planetDefs.map((p) => {
    const lon =
      p.body === Body.Sun
        ? sunSiderealLon
        : p.body === Body.Moon
          ? moonSiderealLon
          : computeSiderealPosition(p.body, now, ayanamsa);
    return {
      id: p.id,
      glyph: p.glyph,
      vedicName: p.vedicName,
      englishName: p.englishName,
      rashi: RASHI_NAMES[Math.floor(lon / 30) % 12],
      degreeInRashi: Number((lon % 30).toFixed(1)),
      siderealLon: Number(lon.toFixed(1)),
    };
  });

  return {
    weekday,
    vara,
    paksha,
    tithiName,
    tithiProgress,
    phaseAngle,
    illumination,
    nakshatra,
    nakshatraPada,
    nakshatraProgress,
    yoga,
    karana,
    sunRashi,
    moonRashi,
    sunAltitude,
    sunrise: formatTime(sunrise, tz),
    sunset: formatTime(sunset, tz),
    solarNoon,
    daylightDuration,
    brahmaMuhurta,
    abhijit,
    abhijitStatus,
    abhijitWindow,
    rahuKaal,
    rahuStatus,
    rahuWindow,
    yamaganda,
    yamagandaStatus,
    nextMuhurat,
    nextKaal,
    sunProgress,
    isDaytime,
    planets,
  };
}
