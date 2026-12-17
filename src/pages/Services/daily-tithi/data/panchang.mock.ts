import type {
  DoGhatiMuhurtaItem,
  PanchangCity,
  PanchangData,
} from "../types/panchang.types";

export const PANCHANG_CITIES: PanchangCity[] = [
  { id: "new-delhi", name: "New Delhi", state: "Delhi", country: "India", displayName: "New Delhi, Delhi, India", lat: 28.6139, lon: 77.209, timeZone: "Asia/Kolkata" },
  { id: "mumbai", name: "Mumbai", state: "Maharashtra", country: "India", displayName: "Mumbai, Maharashtra, India", lat: 19.076, lon: 72.8777, timeZone: "Asia/Kolkata" },
  { id: "bengaluru", name: "Bengaluru", state: "Karnataka", country: "India", displayName: "Bengaluru, Karnataka, India", lat: 12.9716, lon: 77.5946, timeZone: "Asia/Kolkata" },
  { id: "hyderabad", name: "Hyderabad", state: "Telangana", country: "India", displayName: "Hyderabad, Telangana, India", lat: 17.385, lon: 78.4867, timeZone: "Asia/Kolkata" },
  { id: "chennai", name: "Chennai", state: "Tamil Nadu", country: "India", displayName: "Chennai, Tamil Nadu, India", lat: 13.0827, lon: 80.2707, timeZone: "Asia/Kolkata" },
  { id: "kolkata", name: "Kolkata", state: "West Bengal", country: "India", displayName: "Kolkata, West Bengal, India", lat: 22.5726, lon: 88.3639, timeZone: "Asia/Kolkata" },
  { id: "pune", name: "Pune", state: "Maharashtra", country: "India", displayName: "Pune, Maharashtra, India", lat: 18.5204, lon: 73.8567, timeZone: "Asia/Kolkata" },
  { id: "ahmedabad", name: "Ahmedabad", state: "Gujarat", country: "India", displayName: "Ahmedabad, Gujarat, India", lat: 23.0225, lon: 72.5714, timeZone: "Asia/Kolkata" },
  { id: "jaipur", name: "Jaipur", state: "Rajasthan", country: "India", displayName: "Jaipur, Rajasthan, India", lat: 26.9124, lon: 75.7873, timeZone: "Asia/Kolkata" },
  { id: "varanasi", name: "Varanasi", state: "Uttar Pradesh", country: "India", displayName: "Varanasi, Uttar Pradesh, India", lat: 25.3176, lon: 82.9739, timeZone: "Asia/Kolkata" },
  { id: "lucknow", name: "Lucknow", state: "Uttar Pradesh", country: "India", displayName: "Lucknow, Uttar Pradesh, India", lat: 26.8467, lon: 80.9462, timeZone: "Asia/Kolkata" },
  { id: "ujjain", name: "Ujjain", state: "Madhya Pradesh", country: "India", displayName: "Ujjain, Madhya Pradesh, India", lat: 23.1765, lon: 75.7885, timeZone: "Asia/Kolkata" },
  { id: "chandigarh", name: "Chandigarh", state: "Chandigarh", country: "India", displayName: "Chandigarh, Chandigarh, India", lat: 30.7333, lon: 76.7794, timeZone: "Asia/Kolkata" },
  { id: "indore", name: "Indore", state: "Madhya Pradesh", country: "India", displayName: "Indore, Madhya Pradesh, India", lat: 22.7196, lon: 75.8577, timeZone: "Asia/Kolkata" },
  { id: "bhopal", name: "Bhopal", state: "Madhya Pradesh", country: "India", displayName: "Bhopal, Madhya Pradesh, India", lat: 23.2599, lon: 77.4126, timeZone: "Asia/Kolkata" },
  { id: "surat", name: "Surat", state: "Gujarat", country: "India", displayName: "Surat, Gujarat, India", lat: 21.1702, lon: 72.8311, timeZone: "Asia/Kolkata" },
  { id: "kochi", name: "Kochi", state: "Kerala", country: "India", displayName: "Kochi, Kerala, India", lat: 9.9312, lon: 76.2673, timeZone: "Asia/Kolkata" },
  { id: "patna", name: "Patna", state: "Bihar", country: "India", displayName: "Patna, Bihar, India", lat: 25.5941, lon: 85.1376, timeZone: "Asia/Kolkata" },
  { id: "guwahati", name: "Guwahati", state: "Assam", country: "India", displayName: "Guwahati, Assam, India", lat: 26.1445, lon: 91.7362, timeZone: "Asia/Kolkata" },
  { id: "nagpur", name: "Nagpur", state: "Maharashtra", country: "India", displayName: "Nagpur, Maharashtra, India", lat: 21.1458, lon: 79.0882, timeZone: "Asia/Kolkata" },
  { id: "udaipur", name: "Udaipur", state: "Rajasthan", country: "India", displayName: "Udaipur, Rajasthan, India", lat: 24.5854, lon: 73.7125, timeZone: "Asia/Kolkata" },
  { id: "amritsar", name: "Amritsar", state: "Punjab", country: "India", displayName: "Amritsar, Punjab, India", lat: 31.634, lon: 74.8723, timeZone: "Asia/Kolkata" },
  { id: "dehradun", name: "Dehradun", state: "Uttarakhand", country: "India", displayName: "Dehradun, Uttarakhand, India", lat: 30.3165, lon: 78.0322, timeZone: "Asia/Kolkata" },
  { id: "prayagraj", name: "Prayagraj", state: "Uttar Pradesh", country: "India", displayName: "Prayagraj, Uttar Pradesh, India", lat: 25.4358, lon: 81.8463, timeZone: "Asia/Kolkata" },
  { id: "bhubaneswar", name: "Bhubaneswar", state: "Odisha", country: "India", displayName: "Bhubaneswar, Odisha, India", lat: 20.2961, lon: 85.8245, timeZone: "Asia/Kolkata" },
];

export const DEFAULT_CITY: PanchangCity = PANCHANG_CITIES[0];
export const DEFAULT_DATE_ISO = "2026-12-11";

const CANONICAL_DO_GHATI_DAY: DoGhatiMuhurtaItem[] = [
  { index: 1, code: "01", name: "Rudra", timeRange: "07:03–07:44 AM", startMinutes: 423, endMinutes: 464, quality: "avoid", period: "day" },
  { index: 2, code: "02", name: "Ahi", timeRange: "07:44–08:26 AM", startMinutes: 464, endMinutes: 506, quality: "avoid", period: "day" },
  { index: 3, code: "03", name: "Mitra", timeRange: "08:26–09:07 AM", startMinutes: 506, endMinutes: 547, quality: "favourable", period: "day" },
  { index: 4, code: "04", name: "Pitri", timeRange: "09:07–09:49 AM", startMinutes: 547, endMinutes: 589, quality: "avoid", period: "day" },
  { index: 5, code: "05", name: "Vasu", timeRange: "09:49–10:30 AM", startMinutes: 589, endMinutes: 630, quality: "favourable", period: "day" },
  { index: 6, code: "06", name: "Varaha", timeRange: "10:30–11:11 AM", startMinutes: 630, endMinutes: 671, quality: "favourable", period: "day" },
  { index: 7, code: "07", name: "Vishvedeva", timeRange: "11:11–11:53 AM", startMinutes: 671, endMinutes: 713, quality: "favourable", period: "day" },
  { index: 8, code: "08", name: "Abhijit", timeRange: "11:53 AM–12:34 PM", startMinutes: 713, endMinutes: 754, quality: "favourable", specialBadge: "Abhijit Muhurat", period: "day" },
  { index: 9, code: "09", name: "Vidhi", timeRange: "12:34–01:16 PM", startMinutes: 754, endMinutes: 796, quality: "favourable", period: "day" },
  { index: 10, code: "10", name: "Sutamukhi", timeRange: "01:16–01:57 PM", startMinutes: 796, endMinutes: 837, quality: "favourable", period: "day" },
  { index: 11, code: "11", name: "Puruhuta", timeRange: "01:57–02:38 PM", startMinutes: 837, endMinutes: 878, quality: "avoid", period: "day" },
  { index: 12, code: "12", name: "Vahini", timeRange: "02:38–03:20 PM", startMinutes: 878, endMinutes: 920, quality: "favourable", period: "day" },
  { index: 13, code: "13", name: "Naktanachara", timeRange: "03:20–04:01 PM", startMinutes: 920, endMinutes: 961, quality: "avoid", period: "day" },
  { index: 14, code: "14", name: "Varuna", timeRange: "04:01–04:43 PM", startMinutes: 961, endMinutes: 1003, quality: "favourable", period: "day" },
  { index: 15, code: "15", name: "Aryama", timeRange: "04:43–05:24 PM", startMinutes: 1003, endMinutes: 1044, quality: "favourable", period: "day" },
];

const NIGHT_MUHURTA_SPECS: Array<{ name: string; quality: "favourable" | "avoid"; badge?: string }> = [
  { name: "Bhaga", quality: "avoid" },
  { name: "Girisha", quality: "avoid" },
  { name: "Ajapada", quality: "favourable" },
  { name: "Ahirbudhnya", quality: "favourable" },
  { name: "Pushan", quality: "favourable" },
  { name: "Ashwini", quality: "favourable" },
  { name: "Yama", quality: "avoid" },
  { name: "Agni", quality: "favourable", badge: "Nishita Kaal" },
  { name: "Vidhatri", quality: "favourable" },
  { name: "Chanda", quality: "avoid" },
  { name: "Aditi", quality: "favourable" },
  { name: "Jiva", quality: "favourable" },
  { name: "Vishnu", quality: "favourable" },
  { name: "Dyumadgadyuti", quality: "avoid" },
  { name: "Brahma", quality: "favourable", badge: "Brahma Muhurat" },
];

function formatMinutes12h(totalMins: number): string {
  const normalized = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

function formatCompactRange(startMins: number, endMins: number): string {
  const sNorm = ((Math.round(startMins) % 1440) + 1440) % 1440;
  const eNorm = ((Math.round(endMins) % 1440) + 1440) % 1440;
  const sPeriod = sNorm >= 720 ? "PM" : "AM";
  const ePeriod = eNorm >= 720 ? "PM" : "AM";
  const sStr = formatMinutes12h(sNorm).replace(/ (AM|PM)$/, "");
  const eStr = formatMinutes12h(eNorm);
  if (sPeriod === ePeriod) {
    return `${sStr}–${eStr}`;
  }
  return `${sStr} ${sPeriod}–${eStr}`;
}

function buildNightMuhurtas(sunsetMinutes: number, nextSunriseMinutes: number): DoGhatiMuhurtaItem[] {
  const nightSpan = nextSunriseMinutes - sunsetMinutes;
  const step = nightSpan / 15;
  return NIGHT_MUHURTA_SPECS.map((spec, idx) => {
    const start = Math.round(sunsetMinutes + idx * step);
    const end = idx === 14 ? nextSunriseMinutes : Math.round(sunsetMinutes + (idx + 1) * step);
    return {
      index: idx + 1,
      code: String(idx + 16).padStart(2, "0"),
      name: spec.name,
      timeRange: formatCompactRange(start, end),
      startMinutes: start,
      endMinutes: end,
      quality: spec.quality,
      specialBadge: spec.badge,
      period: "night",
    };
  });
}

export const CANONICAL_PANCHANG_DATA: PanchangData = {
  city: DEFAULT_CITY,
  dateIso: DEFAULT_DATE_ISO,
  formattedLongDate: "Friday, 11 December 2026",
  formattedShortDate: "Fri, 11 Dec 2026",
  sunrise: "07:03 AM",
  sunset: "05:24 PM",
  nextSunrise: "07:03 AM",
  moonrise: "08:59 AM",
  moonset: "07:14 PM",
  sunriseMinutes: 423,
  sunsetMinutes: 1044,
  nextSunriseMinutes: 1863,
  referenceTimeMinutes: 574, // 09:34 AM (4 min left in 09:38 AM windows, 06:20:47 Vedic elapsed)
  baseVedicSeconds: 6 * 3600 + 20 * 60 + 47,
  details: [
    { key: "tithi", label: "Tithi", value: "Shukla Dwitiya", icon: "tithi" },
    { key: "nakshatra", label: "Nakshatra", value: "Purva Ashadha", subtext: "till 03:03 AM", icon: "nakshatra" },
    { key: "yoga", label: "Yoga", value: "Ganda", icon: "yoga" },
    { key: "karana", label: "Karana", value: "Kaulav", icon: "karana" },
    { key: "paksha", label: "Paksha", value: "Shukla (waxing moon)", icon: "paksha" },
    { key: "weekday", label: "Weekday", value: "Friday", icon: "weekday" },
    { key: "shaka", label: "Shaka Samvat", value: "1948 Vishvavasu", icon: "shaka" },
    { key: "vikram", label: "Vikram Samvat", value: "2083 Vishvavasu", icon: "vikram" },
    { key: "ritu", label: "Ritu (Season)", value: "Hemant", icon: "ritu" },
    { key: "amanta", label: "Maasa (Amanta)", value: "Margashirsha", icon: "amanta" },
    { key: "purnimanta", label: "Maasa (Purnimanta)", value: "Margashirsha", icon: "purnimanta" },
  ],
  celestialTimes: [
    { id: "sunrise", label: "Sunrise", time: "07:03 AM" },
    { id: "sunset", label: "Sunset", time: "05:24 PM" },
    { id: "moonrise", label: "Moonrise", time: "08:59 AM" },
    { id: "moonset", label: "Moonset", time: "07:14 PM" },
  ],
  auspiciousHero: {
    id: "abhijit-muhurat",
    name: "ABHIJIT MUHURAT",
    start: "11:53 AM",
    end: "12:34 PM",
    note: "The victory window. Best for launches, signings and anything that must succeed.",
    isHero: true,
    startMinutes: 713,
    endMinutes: 754,
  },
  auspiciousList: [
    {
      id: "brahma-muhurat",
      name: "Brahma Muhurat",
      start: "05:14 AM",
      end: "06:08 AM",
      note: "Meditation, study, sadhana",
      startMinutes: 314,
      endMinutes: 368,
    },
  ],
  inauspiciousHero: {
    id: "rahu-kaal",
    name: "RAHU KAAL",
    start: "10:56 AM",
    end: "12:14 PM",
    note: "Avoid starting anything new",
    isHero: true,
    startMinutes: 656,
    endMinutes: 734,
  },
  inauspiciousList: [
    {
      id: "yamaganda",
      name: "Yamaganda",
      start: "04:07 PM",
      end: "05:24 PM",
      note: "Inauspicious for travel",
      startMinutes: 967,
      endMinutes: 1044,
    },
    {
      id: "gulika-kaal",
      name: "Gulika Kaal",
      start: "08:21 AM",
      end: "09:38 AM",
      note: "Avoid important beginnings",
      startMinutes: 501,
      endMinutes: 578,
    },
    {
      id: "kulika-kaal",
      name: "Kulika Kaal",
      start: "08:21 AM",
      end: "09:38 AM",
      note: "Best avoided for rituals",
      startMinutes: 501,
      endMinutes: 578,
    },
    {
      id: "yamghanta",
      name: "Yamghanta",
      start: "02:49 PM",
      end: "04:07 PM",
      note: "Not favourable for signing",
      startMinutes: 889,
      endMinutes: 967,
    },
    {
      id: "kaalvela",
      name: "Kaalvela / Ardhayaam",
      start: "01:31 PM",
      end: "02:49 PM",
      note: "Weak muhurat window",
      startMinutes: 811,
      endMinutes: 889,
    },
    {
      id: "kantaka",
      name: "Kantaka / Mrityu",
      start: "12:14 PM",
      end: "01:31 PM",
      note: "Avoid risky activity",
      startMinutes: 734,
      endMinutes: 811,
    },
  ],
  runningNow: [
    {
      id: "tithi",
      label: "Tithi",
      title: "Dwitiya",
      subtitle: "2 of 15 in this paksha",
      badge: "Shukla",
      startMinutes: 423,
      endMinutes: 578,
      totalMinutes: 155,
      remainingMinutes: 4,
      progressPercent: 97,
    },
    {
      id: "choghadiya",
      label: "Choghadiya",
      title: "08:21 AM → 09:38 AM",
      subtitle: "Morning auspicious window",
      badge: "Labh",
      badgeSubtext: "Gain",
      timeRange: "08:21 AM → 09:38 AM",
      startMinutes: 501,
      endMinutes: 578,
      totalMinutes: 77,
      remainingMinutes: 4,
      progressPercent: 95,
    },
    {
      id: "hora",
      label: "Hora",
      title: "08:47 AM → 09:38 AM",
      subtitle: "Planetary hour ruler",
      badge: "Moon",
      badgeSubtext: "Planetary hour",
      timeRange: "08:47 AM → 09:38 AM",
      startMinutes: 527,
      endMinutes: 578,
      totalMinutes: 51,
      remainingMinutes: 4,
      progressPercent: 92,
    },
  ],
  planets: [
    { id: "asc", abbr: "As", planet: "Ascendant", rashi: "Scorpio", rashiNumber: 8, longitude: "23°44'", nakshatra: "Jyeshtha", pada: 3 },
    { id: "sun", abbr: "Su", planet: "Sun", rashi: "Scorpio", rashiNumber: 8, longitude: "24°48'20\"", nakshatra: "Jyeshtha", pada: 3 },
    { id: "moon", abbr: "Mo", planet: "Moon", rashi: "Sagittarius", rashiNumber: 9, longitude: "16°49'11\"", nakshatra: "Purva Ashadha", pada: 2 },
    { id: "mercury", abbr: "Me", planet: "Mercury", rashi: "Scorpio", rashiNumber: 8, longitude: "12°56'11\"", nakshatra: "Anuradha", pada: 3 },
    { id: "venus", abbr: "Ve", planet: "Venus", rashi: "Libra", rashiNumber: 7, longitude: "10°29'11\"", nakshatra: "Swati", pada: 4 },
    { id: "mars", abbr: "Ma", planet: "Mars", rashi: "Leo", rashiNumber: 5, longitude: "11°6'43\"", nakshatra: "Magha", pada: 4 },
    { id: "jupiter", abbr: "Ju", planet: "Jupiter", rashi: "Leo", rashiNumber: 5, longitude: "2°46'58\"", nakshatra: "Magha", pada: 1 },
    { id: "saturn", abbr: "Sa", planet: "Saturn", rashi: "Pisces", rashiNumber: 12, longitude: "13°41'42\"", nakshatra: "Uttara Bhadrapada", pada: 2 },
    { id: "rahu", abbr: "Ra", planet: "Rahu", rashi: "Capricorn", rashiNumber: 10, longitude: "29°42'58\"", nakshatra: "Dhanishta", pada: 2 },
    { id: "ketu", abbr: "Ke", planet: "Ketu", rashi: "Cancer", rashiNumber: 4, longitude: "29°42'58\"", nakshatra: "Ashlesha", pada: 4 },
  ],
  lagnaSignNumber: 8,
  tarabalam: [
    "Bharani",
    "Mrigashira",
    "Punarvasu",
    "Ashlesha",
    "Purva Phalguni",
    "Chitra",
    "Vishakha",
    "Jyeshtha",
    "Purva Ashadha",
    "Dhanishta",
    "Purva Bhadrapada",
  ],
  chandrabalam: [
    "Aries",
    "Gemini",
    "Cancer",
    "Leo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Aquarius",
    "Pisces",
  ],
  essentials: [
    { id: "moon-sign", label: "Moon Sign", value: "Sagittarius", note: "till 09:49 AM", icon: "moon" },
    { id: "disha-shool", label: "Disha Shool", value: "West", note: "Avoid travel this way", icon: "compass" },
    { id: "ritu", label: "Ritu", value: "Hemant", note: "Pre-winter season", icon: "leaf" },
    { id: "sun-sign", label: "Sun Sign", value: "Scorpio", note: "Vrishchika transit", icon: "sun" },
  ],
  todayFestivals: [],
  upcomingFestivals: [
    { date: "20 Dec", name: "Vaikuntha Ekadashi", tag: "Ekadashi" },
    { date: "20 Dec", name: "Mokshada Ekadashi", tag: "Vrat" },
    { date: "25 Dec", name: "Merry Christmas", tag: "Observance" },
  ],
  doGhatiDay: CANONICAL_DO_GHATI_DAY,
  doGhatiNight: buildNightMuhurtas(1044, 1863),
};

const TITHI_CYCLE = [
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
];

const NAKSHATRA_CYCLE = [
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

const YOGA_CYCLE = [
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
  "Variyan",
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

const KARANA_CYCLE = ["Bava", "Balava", "Kaulav", "Taitila", "Garaja", "Vanija", "Vishti"];

const DISHA_BY_DAY = ["West", "East", "North", "North", "South", "West", "East"];

const RAHU_SEGMENT_BY_DAY = [6, 1, 6, 4, 5, 3, 2]; // 0-indexed out of 8 daytime segments (Sun..Sat)

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SHORT_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function parseIsoDateParts(dateIso: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateIso.split("-").map(Number);
  return {
    year: Number.isFinite(y) ? y : 2026,
    month: Number.isFinite(m) ? m : 12,
    day: Number.isFinite(d) ? d : 11,
  };
}

export function toUtcDate(dateIso: string): Date {
  const { year, month, day } = parseIsoDateParts(dateIso);
  return new Date(Date.UTC(year, month - 1, day));
}

export function buildPanchangForQuery(city: PanchangCity, dateIso: string): PanchangData {
  if (city.id === DEFAULT_CITY.id && dateIso === DEFAULT_DATE_ISO) {
    return CANONICAL_PANCHANG_DATA;
  }

  const targetDate = toUtcDate(dateIso);
  const baseDate = toUtcDate(DEFAULT_DATE_ISO);
  const dayDelta = Math.round((targetDate.getTime() - baseDate.getTime()) / 86400000);
  const weekdayIdx = targetDate.getUTCDay();
  const weekday = WEEKDAY_NAMES[weekdayIdx];
  const shortWeekday = SHORT_WEEKDAYS[weekdayIdx];
  const dayNum = targetDate.getUTCDate();
  const monthIdx = targetDate.getUTCMonth();
  const yearNum = targetDate.getUTCFullYear();

  const formattedLongDate = `${weekday}, ${dayNum} ${LONG_MONTHS[monthIdx]} ${yearNum}`;
  const formattedShortDate = `${shortWeekday}, ${String(dayNum).padStart(2, "0")} ${SHORT_MONTHS[monthIdx]} ${yearNum}`;

  // Longitude offset relative to New Delhi (77.209 E): ~4 minutes per degree eastward is earlier sunrise
  const lonShiftMinutes = Math.round((77.209 - city.lon) * 4);
  const latWinterShift = Math.round((city.lat - 28.6139) * 1.4);

  const sunriseMinutes = 423 + lonShiftMinutes + latWinterShift;
  const sunsetMinutes = 1044 + lonShiftMinutes - Math.round(latWinterShift * 0.8);
  const nextSunriseMinutes = sunriseMinutes + 1440;
  const dayDuration = sunsetMinutes - sunriseMinutes;
  const seg8 = dayDuration / 8;

  const rahuIndex = RAHU_SEGMENT_BY_DAY[weekdayIdx];
  const rahuStart = Math.round(sunriseMinutes + rahuIndex * seg8);
  const rahuEnd = Math.round(sunriseMinutes + (rahuIndex + 1) * seg8);

  const solarNoon = Math.round((sunriseMinutes + sunsetMinutes) / 2);
  const abhijitStart = solarNoon - 20;
  const abhijitEnd = solarNoon + 21;

  const brahmaStart = sunriseMinutes - 109;
  const brahmaEnd = sunriseMinutes - 55;

  const moonriseMinutes = 539 + lonShiftMinutes + ((dayDelta * 48) % 660);
  const moonsetMinutes = 1154 + lonShiftMinutes + ((dayDelta * 46) % 660);

  const tithiIdx = (((1 + dayDelta) % 30) + 30) % 30;
  const isShukla = tithiIdx < 15;
  const pakshaName = isShukla ? "Shukla" : "Krishna";
  const tithiNum = (tithiIdx % 15) + 1;
  const tithiName = tithiNum === 15 && !isShukla ? "Amavasya" : TITHI_CYCLE[tithiNum - 1];

  const nakshatraIdx = (((19 + dayDelta) % 27) + 27) % 27;
  const yogaIdx = (((9 + dayDelta) % 27) + 27) % 27;
  const karanaIdx = (((2 + dayDelta * 2) % 7) + 7) % 7;

  const disha = DISHA_BY_DAY[weekdayIdx];
  const rashiList = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
  ];
  const moonRashiIdx = (((8 + Math.floor(dayDelta / 2.25)) % 12) + 12) % 12;
  const moonRashi = rashiList[moonRashiIdx];

  const doGhatiStep = dayDuration / 15;
  const shiftedDayMuhurtas: DoGhatiMuhurtaItem[] = CANONICAL_DO_GHATI_DAY.map((m, idx) => {
    const s = Math.round(sunriseMinutes + idx * doGhatiStep);
    const e = idx === 14 ? sunsetMinutes : Math.round(sunriseMinutes + (idx + 1) * doGhatiStep);
    return {
      ...m,
      startMinutes: s,
      endMinutes: e,
      timeRange: formatCompactRange(s, e),
    };
  });

  const referenceTimeMinutes = sunriseMinutes + 151;
  const yamaStart = Math.round(sunriseMinutes + ((rahuIndex + 4) % 8) * seg8);
  const gulikaStart = Math.round(sunriseMinutes + ((rahuIndex + 6) % 8) * seg8);
  const kulikaStart = Math.round(sunriseMinutes + ((rahuIndex + 1) % 8) * seg8);
  const yamghantaStart = Math.round(sunriseMinutes + ((rahuIndex + 3) % 8) * seg8);
  const kaalvelaStart = Math.round(sunriseMinutes + ((rahuIndex + 2) % 8) * seg8);
  const kantakaStart = Math.round(sunriseMinutes + ((rahuIndex + 5) % 8) * seg8);

  const sunriseStr = formatMinutes12h(sunriseMinutes);
  const sunsetStr = formatMinutes12h(sunsetMinutes);
  const moonriseStr = formatMinutes12h(moonriseMinutes);
  const moonsetStr = formatMinutes12h(moonsetMinutes);

  const chogStart = sunriseMinutes + Math.round(seg8);
  const chogEnd = sunriseMinutes + Math.round(seg8 * 2);
  const horaStart = sunriseMinutes + Math.round(seg8 * 1.33);
  const horaEnd = chogEnd;

  return {
    ...CANONICAL_PANCHANG_DATA,
    city,
    dateIso,
    formattedLongDate,
    formattedShortDate,
    sunrise: sunriseStr,
    sunset: sunsetStr,
    nextSunrise: sunriseStr,
    moonrise: moonriseStr,
    moonset: moonsetStr,
    sunriseMinutes,
    sunsetMinutes,
    nextSunriseMinutes,
    referenceTimeMinutes,
    baseVedicSeconds: 6 * 3600 + 20 * 60 + 47,
    details: [
      { key: "tithi", label: "Tithi", value: `${pakshaName} ${tithiName}`, icon: "tithi" },
      { key: "nakshatra", label: "Nakshatra", value: NAKSHATRA_CYCLE[nakshatraIdx], subtext: `till ${formatMinutes12h(183 + lonShiftMinutes)}`, icon: "nakshatra" },
      { key: "yoga", label: "Yoga", value: YOGA_CYCLE[yogaIdx], icon: "yoga" },
      { key: "karana", label: "Karana", value: KARANA_CYCLE[karanaIdx], icon: "karana" },
      { key: "paksha", label: "Paksha", value: isShukla ? "Shukla (waxing moon)" : "Krishna (waning moon)", icon: "paksha" },
      { key: "weekday", label: "Weekday", value: weekday, icon: "weekday" },
      { key: "shaka", label: "Shaka Samvat", value: "1948 Vishvavasu", icon: "shaka" },
      { key: "vikram", label: "Vikram Samvat", value: "2083 Vishvavasu", icon: "vikram" },
      { key: "ritu", label: "Ritu (Season)", value: "Hemant", icon: "ritu" },
      { key: "amanta", label: "Maasa (Amanta)", value: "Margashirsha", icon: "amanta" },
      { key: "purnimanta", label: "Maasa (Purnimanta)", value: "Margashirsha", icon: "purnimanta" },
    ],
    celestialTimes: [
      { id: "sunrise", label: "Sunrise", time: sunriseStr },
      { id: "sunset", label: "Sunset", time: sunsetStr },
      { id: "moonrise", label: "Moonrise", time: moonriseStr },
      { id: "moonset", label: "Moonset", time: moonsetStr },
    ],
    auspiciousHero: {
      ...CANONICAL_PANCHANG_DATA.auspiciousHero,
      start: formatMinutes12h(abhijitStart),
      end: formatMinutes12h(abhijitEnd),
      startMinutes: abhijitStart,
      endMinutes: abhijitEnd,
    },
    auspiciousList: [
      {
        ...CANONICAL_PANCHANG_DATA.auspiciousList[0],
        start: formatMinutes12h(brahmaStart),
        end: formatMinutes12h(brahmaEnd),
        startMinutes: brahmaStart,
        endMinutes: brahmaEnd,
      },
    ],
    inauspiciousHero: {
      ...CANONICAL_PANCHANG_DATA.inauspiciousHero,
      start: formatMinutes12h(rahuStart),
      end: formatMinutes12h(rahuEnd),
      startMinutes: rahuStart,
      endMinutes: rahuEnd,
    },
    inauspiciousList: [
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[0], start: formatMinutes12h(yamaStart), end: formatMinutes12h(yamaStart + seg8), startMinutes: yamaStart, endMinutes: Math.round(yamaStart + seg8) },
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[1], start: formatMinutes12h(gulikaStart), end: formatMinutes12h(gulikaStart + seg8), startMinutes: gulikaStart, endMinutes: Math.round(gulikaStart + seg8) },
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[2], start: formatMinutes12h(kulikaStart), end: formatMinutes12h(kulikaStart + seg8), startMinutes: kulikaStart, endMinutes: Math.round(kulikaStart + seg8) },
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[3], start: formatMinutes12h(yamghantaStart), end: formatMinutes12h(yamghantaStart + seg8), startMinutes: yamghantaStart, endMinutes: Math.round(yamghantaStart + seg8) },
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[4], start: formatMinutes12h(kaalvelaStart), end: formatMinutes12h(kaalvelaStart + seg8), startMinutes: kaalvelaStart, endMinutes: Math.round(kaalvelaStart + seg8) },
      { ...CANONICAL_PANCHANG_DATA.inauspiciousList[5], start: formatMinutes12h(kantakaStart), end: formatMinutes12h(kantakaStart + seg8), startMinutes: kantakaStart, endMinutes: Math.round(kantakaStart + seg8) },
    ],
    runningNow: [
      {
        id: "tithi",
        label: "Tithi",
        title: tithiName,
        subtitle: `${tithiNum} of 15 in this paksha`,
        badge: pakshaName,
        startMinutes: sunriseMinutes,
        endMinutes: chogEnd,
        totalMinutes: chogEnd - sunriseMinutes,
        remainingMinutes: 4,
        progressPercent: 97,
      },
      {
        id: "choghadiya",
        label: "Choghadiya",
        title: `${formatMinutes12h(chogStart)} → ${formatMinutes12h(chogEnd)}`,
        subtitle: "Morning auspicious window",
        badge: "Labh",
        badgeSubtext: "Gain",
        timeRange: `${formatMinutes12h(chogStart)} → ${formatMinutes12h(chogEnd)}`,
        startMinutes: chogStart,
        endMinutes: chogEnd,
        totalMinutes: chogEnd - chogStart,
        remainingMinutes: 4,
        progressPercent: 95,
      },
      {
        id: "hora",
        label: "Hora",
        title: `${formatMinutes12h(horaStart)} → ${formatMinutes12h(horaEnd)}`,
        subtitle: "Planetary hour ruler",
        badge: "Moon",
        badgeSubtext: "Planetary hour",
        timeRange: `${formatMinutes12h(horaStart)} → ${formatMinutes12h(horaEnd)}`,
        startMinutes: horaStart,
        endMinutes: horaEnd,
        totalMinutes: horaEnd - horaStart,
        remainingMinutes: 4,
        progressPercent: 92,
      },
    ],
    essentials: [
      { id: "moon-sign", label: "Moon Sign", value: moonRashi, note: `till ${formatMinutes12h(589 + lonShiftMinutes)}`, icon: "moon" },
      { id: "disha-shool", label: "Disha Shool", value: disha, note: "Avoid travel this way", icon: "compass" },
      { id: "ritu", label: "Ritu", value: "Hemant", note: "Pre-winter season", icon: "leaf" },
      { id: "sun-sign", label: "Sun Sign", value: "Scorpio", note: "Vrishchika transit", icon: "sun" },
    ],
    doGhatiDay: shiftedDayMuhurtas,
    doGhatiNight: buildNightMuhurtas(sunsetMinutes, nextSunriseMinutes),
  };
}
