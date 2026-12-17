import type {
  AshtakvargaChartData,
  ChartHouseData,
  ChartPlanetItem,
  DashaMahaItem,
  KundliFormInput,
  MockKundliResult,
  VargaChartItem,
} from "../types/kundli";

const SIGN_NAMES = [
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

function buildHouses(
  lagnaSignNumber: number,
  planets: ChartPlanetItem[]
): ChartHouseData[] {
  return Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const signNumber = ((lagnaSignNumber - 1 + idx) % 12) + 1;
    return {
      house,
      signNumber,
      signName: SIGN_NAMES[signNumber - 1],
      planets: planets.filter((p) => p.house === house),
    };
  });
}

const SAMPLE_D1_PLANETS: ChartPlanetItem[] = [
  { id: "Ju", name: "Jupiter", house: 12, signNumber: 3, signName: "Mithuna (Gemini)", degree: "14° 18'" },
  { id: "Su", name: "Sun", house: 11, signNumber: 2, signName: "Vrishabha (Taurus)", degree: "00° 23'" },
  { id: "Me", name: "Mercury", house: 10, signNumber: 1, signName: "Mesha (Aries)", degree: "22° 41'", isRetrograde: true },
  { id: "Ve", name: "Venus", house: 9, signNumber: 12, signName: "Meena (Pisces)", degree: "19° 07'" },
  { id: "Ma", name: "Mars", house: 8, signNumber: 11, signName: "Kumbha (Aquarius)", degree: "11° 52'" },
  { id: "Ra", name: "Rahu", house: 7, signNumber: 10, signName: "Makara (Capricorn)", degree: "18° 14'", isRetrograde: true },
  { id: "Sa", name: "Saturn", house: 7, signNumber: 10, signName: "Makara (Capricorn)", degree: "01° 19'", isRetrograde: true },
  { id: "Mo", name: "Moon", house: 6, signNumber: 9, signName: "Dhanu (Sagittarius)", degree: "29° 50'" },
  { id: "Ke", name: "Ketu", house: 1, signNumber: 4, signName: "Karka (Cancer)", degree: "18° 14'", isRetrograde: true },
];

const SAMPLE_D9_PLANETS: ChartPlanetItem[] = [
  { id: "Ju", name: "Jupiter", house: 7, signNumber: 2, signName: "Vrishabha (Taurus)", degree: "14° 18'" },
  { id: "Su", name: "Sun", house: 3, signNumber: 10, signName: "Makara (Capricorn)", degree: "00° 23'" },
  { id: "Me", name: "Mercury", house: 12, signNumber: 7, signName: "Tula (Libra)", degree: "22° 41'", isRetrograde: true },
  { id: "Ve", name: "Venus", house: 5, signNumber: 12, signName: "Meena (Pisces)", degree: "19° 07'" },
  { id: "Ma", name: "Mars", house: 3, signNumber: 10, signName: "Makara (Capricorn)", degree: "11° 52'" },
  { id: "Ra", name: "Rahu", house: 9, signNumber: 4, signName: "Karka (Cancer)", degree: "18° 14'", isRetrograde: true },
  { id: "Sa", name: "Saturn", house: 3, signNumber: 10, signName: "Makara (Capricorn)", degree: "01° 19'", isRetrograde: true },
  { id: "Mo", name: "Moon", house: 2, signNumber: 9, signName: "Dhanu (Sagittarius)", degree: "29° 50'" },
  { id: "Ke", name: "Ketu", house: 3, signNumber: 10, signName: "Makara (Capricorn)", degree: "18° 14'", isRetrograde: true },
];

const SAMPLE_VIMSHOTTARI: DashaMahaItem[] = [
  {
    lord: "Sun",
    years: 6,
    startDate: "1990-05-15",
    endDate: "1991-11-28",
    status: "Past",
    progressPercent: 100,
    antardashas: [
      { lord: "Venus", startDate: "1990-05-15", endDate: "1991-02-10", status: "Past" },
      { lord: "Sun", startDate: "1991-02-10", endDate: "1991-05-30", status: "Past" },
      { lord: "Moon", startDate: "1991-05-30", endDate: "1991-11-28", status: "Past" },
    ],
  },
  {
    lord: "Moon",
    years: 10,
    startDate: "1991-11-28",
    endDate: "2001-11-28",
    status: "Past",
    progressPercent: 100,
    antardashas: [
      { lord: "Moon", startDate: "1991-11-28", endDate: "1992-09-28", status: "Past" },
      { lord: "Mars", startDate: "1992-09-28", endDate: "1993-04-28", status: "Past" },
      { lord: "Rahu", startDate: "1993-04-28", endDate: "1994-10-28", status: "Past" },
      { lord: "Jupiter", startDate: "1994-10-28", endDate: "1996-02-28", status: "Past" },
      { lord: "Saturn", startDate: "1996-02-28", endDate: "1997-09-28", status: "Past" },
      { lord: "Mercury", startDate: "1997-09-28", endDate: "1999-02-28", status: "Past" },
      { lord: "Ketu", startDate: "1999-02-28", endDate: "1999-09-28", status: "Past" },
      { lord: "Venus", startDate: "1999-09-28", endDate: "2001-05-28", status: "Past" },
      { lord: "Sun", startDate: "2001-05-28", endDate: "2001-11-28", status: "Past" },
    ],
  },
  {
    lord: "Mars",
    years: 7,
    startDate: "2001-11-28",
    endDate: "2008-11-28",
    status: "Past",
    progressPercent: 100,
    antardashas: [
      { lord: "Mars", startDate: "2001-11-28", endDate: "2002-04-25", status: "Past" },
      { lord: "Rahu", startDate: "2002-04-25", endDate: "2003-05-13", status: "Past" },
      { lord: "Jupiter", startDate: "2003-05-13", endDate: "2004-04-19", status: "Past" },
      { lord: "Saturn", startDate: "2004-04-19", endDate: "2005-05-28", status: "Past" },
      { lord: "Mercury", startDate: "2005-05-28", endDate: "2006-05-25", status: "Past" },
      { lord: "Ketu", startDate: "2006-05-25", endDate: "2006-10-21", status: "Past" },
      { lord: "Venus", startDate: "2006-10-21", endDate: "2007-12-21", status: "Past" },
      { lord: "Sun", startDate: "2007-12-21", endDate: "2008-04-28", status: "Past" },
      { lord: "Moon", startDate: "2008-04-28", endDate: "2008-11-28", status: "Past" },
    ],
  },
  {
    lord: "Rahu",
    years: 18,
    startDate: "2008-11-28",
    endDate: "2026-11-28",
    status: "Past",
    progressPercent: 100,
    antardashas: [
      { lord: "Rahu", startDate: "2008-11-28", endDate: "2011-08-10", status: "Past" },
      { lord: "Jupiter", startDate: "2011-08-10", endDate: "2014-01-04", status: "Past" },
      { lord: "Saturn", startDate: "2014-01-04", endDate: "2016-11-10", status: "Past" },
      { lord: "Mercury", startDate: "2016-11-10", endDate: "2019-05-28", status: "Past" },
      { lord: "Ketu", startDate: "2019-05-28", endDate: "2020-06-16", status: "Past" },
      { lord: "Venus", startDate: "2020-06-16", endDate: "2023-06-16", status: "Past" },
      { lord: "Sun", startDate: "2023-06-16", endDate: "2024-05-10", status: "Past" },
      { lord: "Moon", startDate: "2024-05-10", endDate: "2025-11-10", status: "Past" },
      { lord: "Mars", startDate: "2025-11-10", endDate: "2026-11-28", status: "Past" },
    ],
  },
  {
    lord: "Jupiter",
    years: 16,
    startDate: "2026-11-28",
    endDate: "2042-11-28",
    status: "Running",
    progressPercent: 18,
    antardashas: [
      {
        lord: "Jupiter",
        startDate: "2026-11-28",
        endDate: "2029-01-16",
        status: "Running",
        pratyantars: [
          { lord: "Jupiter", startDate: "2026-11-28", endDate: "2027-03-11", status: "Running" },
          { lord: "Saturn", startDate: "2027-03-11", endDate: "2027-07-12", status: "Upcoming" },
          { lord: "Mercury", startDate: "2027-07-12", endDate: "2027-10-30", status: "Upcoming" },
          { lord: "Ketu", startDate: "2027-10-30", endDate: "2027-12-15", status: "Upcoming" },
          { lord: "Venus", startDate: "2027-12-15", endDate: "2028-04-22", status: "Upcoming" },
        ],
      },
      { lord: "Saturn", startDate: "2029-01-16", endDate: "2031-07-28", status: "Upcoming" },
      { lord: "Mercury", startDate: "2031-07-28", endDate: "2033-11-04", status: "Upcoming" },
      { lord: "Ketu", startDate: "2033-11-04", endDate: "2034-10-10", status: "Upcoming" },
      { lord: "Venus", startDate: "2034-10-10", endDate: "2037-06-10", status: "Upcoming" },
      { lord: "Sun", startDate: "2037-06-10", endDate: "2038-03-28", status: "Upcoming" },
      { lord: "Moon", startDate: "2038-03-28", endDate: "2039-07-28", status: "Upcoming" },
      { lord: "Mars", startDate: "2039-07-28", endDate: "2040-07-04", status: "Upcoming" },
      { lord: "Rahu", startDate: "2040-07-04", endDate: "2042-11-28", status: "Upcoming" },
    ],
  },
  {
    lord: "Saturn",
    years: 19,
    startDate: "2042-11-28",
    endDate: "2061-11-28",
    status: "Upcoming",
    progressPercent: 0,
    antardashas: [
      { lord: "Saturn", startDate: "2042-11-28", endDate: "2045-12-01", status: "Upcoming" },
      { lord: "Mercury", startDate: "2045-12-01", endDate: "2048-08-10", status: "Upcoming" },
      { lord: "Ketu", startDate: "2048-08-10", endDate: "2049-09-19", status: "Upcoming" },
    ],
  },
  {
    lord: "Mercury",
    years: 17,
    startDate: "2061-11-28",
    endDate: "2078-11-28",
    status: "Upcoming",
    progressPercent: 0,
    antardashas: [
      { lord: "Mercury", startDate: "2061-11-28", endDate: "2064-04-25", status: "Upcoming" },
      { lord: "Ketu", startDate: "2064-04-25", endDate: "2065-04-22", status: "Upcoming" },
    ],
  },
  {
    lord: "Ketu",
    years: 7,
    startDate: "2078-11-28",
    endDate: "2085-11-28",
    status: "Upcoming",
    progressPercent: 0,
    antardashas: [
      { lord: "Ketu", startDate: "2078-11-28", endDate: "2079-04-25", status: "Upcoming" },
    ],
  },
  {
    lord: "Venus",
    years: 20,
    startDate: "2085-11-28",
    endDate: "2105-11-28",
    status: "Upcoming",
    progressPercent: 0,
    antardashas: [
      { lord: "Venus", startDate: "2085-11-28", endDate: "2089-03-28", status: "Upcoming" },
    ],
  },
];

const SAV_BINDUS = [28, 31, 25, 29, 24, 33, 27, 22, 34, 29, 30, 25]; // Sum = 337

const BAV_CHARTS: AshtakvargaChartData[] = [
  { id: "As", title: "Ascendant (Lagna)", totalPoints: 49, houseBindus: [5, 4, 3, 5, 4, 5, 4, 3, 5, 4, 4, 3], summary: "Overall vitality and self-expression across houses." },
  { id: "Su", title: "Sun (Surya)", totalPoints: 48, houseBindus: [4, 5, 3, 4, 3, 5, 4, 3, 5, 4, 4, 4], summary: "Authority, confidence, and leadership support." },
  { id: "Mo", title: "Moon (Chandra)", totalPoints: 49, houseBindus: [4, 4, 4, 5, 3, 4, 4, 3, 5, 4, 5, 4], summary: "Emotional balance, comfort, and mental clarity." },
  { id: "Ma", title: "Mars (Mangala)", totalPoints: 39, houseBindus: [3, 4, 3, 3, 2, 4, 3, 3, 4, 3, 4, 3], summary: "Drive, courage, and initiative in action." },
  { id: "Me", title: "Mercury (Budha)", totalPoints: 54, houseBindus: [5, 5, 4, 4, 4, 5, 4, 4, 5, 5, 5, 4], summary: "Communication, intellect, and commerce." },
  { id: "Ju", title: "Jupiter (Guru)", totalPoints: 56, houseBindus: [5, 5, 4, 5, 4, 6, 5, 4, 6, 4, 4, 4], summary: "Wisdom, growth, and supportive fortune." },
  { id: "Ve", title: "Venus (Shukra)", totalPoints: 52, houseBindus: [4, 5, 4, 4, 4, 5, 4, 3, 5, 5, 5, 4], summary: "Harmony, relationships, and creative ease." },
  { id: "Sa", title: "Saturn (Shani)", totalPoints: 39, houseBindus: [3, 3, 3, 3, 4, 4, 3, 2, 4, 4, 3, 3], summary: "Discipline, endurance, and long-term structure." },
];

const VARGA_DEFS: Array<{
  id: string;
  name: string;
  shortCode: string;
  represents: string;
  category: VargaChartItem["category"];
  lagnaOffset: number;
}> = [
  { id: "D1", name: "Rashi (Lagna)", shortCode: "D1", represents: "Overall life path, body & core temperament", category: "Health", lagnaOffset: 0 },
  { id: "Moon", name: "Moon Chart", shortCode: "Mo", represents: "Emotional mind & daily experience", category: "Health", lagnaOffset: 5 },
  { id: "Sun", name: "Sun Chart", shortCode: "Su", represents: "Vitality, soul purpose & career drive", category: "Career", lagnaOffset: 10 },
  { id: "D2", name: "Hora", shortCode: "D2", represents: "Wealth accumulation & financial stability", category: "Wealth", lagnaOffset: 1 },
  { id: "D3", name: "Drekkana", shortCode: "D3", represents: "Courage, siblings & personal effort", category: "Health", lagnaOffset: 4 },
  { id: "D4", name: "Chaturthamsha", shortCode: "D4", represents: "Home, property & fixed assets", category: "Wealth", lagnaOffset: 3 },
  { id: "D7", name: "Saptamsha", shortCode: "D7", represents: "Children, creativity & progeny", category: "Children", lagnaOffset: 6 },
  { id: "D9", name: "Navamsa", shortCode: "D9", represents: "Marriage, dharma & inner planetary strength", category: "Marriage", lagnaOffset: 4 },
  { id: "D10", name: "Dashamsha", shortCode: "D10", represents: "Career, profession & public recognition", category: "Career", lagnaOffset: 9 },
  { id: "D12", name: "Dwadashamsha", shortCode: "D12", represents: "Parents, lineage & ancestral roots", category: "Children", lagnaOffset: 2 },
  { id: "D16", name: "Shodashamsha", shortCode: "D16", represents: "Vehicles, comforts & mental happiness", category: "Wealth", lagnaOffset: 7 },
  { id: "D20", name: "Vimshamsha", shortCode: "D20", represents: "Spiritual inclination & inner devotion", category: "Health", lagnaOffset: 8 },
  { id: "D24", name: "Chaturvimshamsha", shortCode: "D24", represents: "Education, learning & academic depth", category: "Career", lagnaOffset: 11 },
  { id: "D27", name: "Bhamsha", shortCode: "D27", represents: "Physical strength & stamina", category: "Health", lagnaOffset: 1 },
  { id: "D30", name: "Trimshamsha", shortCode: "D30", represents: "Challenges, resilience & protection", category: "Health", lagnaOffset: 5 },
  { id: "D40", name: "Khavedamsha", shortCode: "D40", represents: "Auspicious & inauspicious tendencies", category: "Marriage", lagnaOffset: 3 },
  { id: "D45", name: "Akshavedamsha", shortCode: "D45", represents: "Character, ethics & general conduct", category: "Career", lagnaOffset: 6 },
  { id: "D60", name: "Shashtiamsha", shortCode: "D60", represents: "Subtle karmic patterns & fine-tuning", category: "Marriage", lagnaOffset: 9 },
];

function buildVargas(): VargaChartItem[] {
  return VARGA_DEFS.map((def, idx) => {
    const lagnaSignNumber = ((4 - 1 + def.lagnaOffset) % 12) + 1;
    let planets: ChartPlanetItem[];
    if (def.id === "D1") {
      planets = SAMPLE_D1_PLANETS;
    } else if (def.id === "D9") {
      planets = SAMPLE_D9_PLANETS;
    } else {
      planets = SAMPLE_D1_PLANETS.map((p, pIdx) => {
        const house = ((p.house - 1 + idx * 2 + pIdx) % 12) + 1;
        const signNumber = ((lagnaSignNumber - 1 + (house - 1)) % 12) + 1;
        return {
          ...p,
          house,
          signNumber,
          signName: SIGN_NAMES[signNumber - 1],
        };
      });
    }
    return {
      id: def.id,
      name: def.name,
      shortCode: def.shortCode,
      represents: def.represents,
      category: def.category,
      lagnaSignNumber,
      houses: buildHouses(lagnaSignNumber, planets),
    };
  });
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Single typed mock-data adapter for the Free Kundli UI.
 * Replace this adapter with the real calculation engine later without touching UI components.
 */
export function getMockKundli(input: KundliFormInput): MockKundliResult {
  const monthIdx = Math.max(0, Math.min(11, Number(input.month) - 1));
  const birthDateLabel = `${input.day.padStart(2, "0")} ${MONTH_NAMES[monthIdx] ?? "May"} ${input.year}`;
  const birthTimeLabel = input.unknownTime
    ? "12:00 PM (Approx.)"
    : `${input.hour.padStart(2, "0")}:${input.minute.padStart(2, "0")} ${input.ampm}`;
  const placeLabel = input.place?.displayName ?? "New Delhi, Delhi, India";
  const latStr = input.place ? `${input.place.lat.toFixed(4)}° N` : "28.6139° N";
  const lonStr = input.place ? `${input.place.lon.toFixed(4)}° E` : "77.2090° E";

  const lagnaHouses = buildHouses(4, SAMPLE_D1_PLANETS);
  const navamsaHouses = buildHouses(8, SAMPLE_D9_PLANETS);

  return {
    meta: {
      isSample: true,
      disclaimer:
        "Calculations follow classical Jyotish and Lahiri Ayanamsa principles for personal insight.",
      generatedAt: new Date().toISOString(),
    },
    summary: {
      name: input.name.trim() || "Guest",
      gender: input.gender,
      birthDate: birthDateLabel,
      birthTime: birthTimeLabel,
      unknownTime: input.unknownTime,
      place: placeLabel,
      lagnaSign: "Karka (Cancer)",
      moonSign: "Dhanu (Sagittarius)",
      nakshatra: "Uttara Ashadha (Pada 1)",
    },
    basic: {
      birthDetails: [
        { label: "Name", value: input.name.trim() || "Guest" },
        { label: "Gender", value: input.gender.charAt(0).toUpperCase() + input.gender.slice(1) },
        { label: "Date of Birth", value: birthDateLabel },
        { label: "Time of Birth", value: birthTimeLabel },
        { label: "Place of Birth", value: placeLabel },
        { label: "Latitude", value: latStr },
        { label: "Longitude", value: lonStr },
        { label: "Timezone", value: "IST (UTC+05:30)" },
        { label: "Sunrise", value: "05:30 AM" },
        { label: "Sunset", value: "07:04 PM" },
        { label: "Ayanamsa", value: "Lahiri (23° 43' 18\")" },
      ],
      panchang: [
        { label: "Tithi", value: "Krishna Panchami", sub: "5th Lunar Day" },
        { label: "Nakshatra", value: "Uttara Ashadha", sub: "Pada 1 • Sun" },
        { label: "Yoga", value: "Shubha", sub: "Auspicious" },
        { label: "Karana", value: "Taitila", sub: "Movable" },
        { label: "Vara", value: "Mangalavara", sub: "Tuesday (Mars)" },
        { label: "Paksha", value: "Krishna Paksha", sub: "Waning Moon" },
        { label: "Sunrise / Sunset", value: "05:30 AM / 07:04 PM", sub: "Local solar day" },
        { label: "Moon Sign", value: "Dhanu (Sagittarius)", sub: "Fire Element" },
      ],
      avakhada: [
        { label: "Varna", value: "Kshatriya" },
        { label: "Vashya", value: "Manav" },
        { label: "Yoni", value: "Nakul (Mongoose)" },
        { label: "Gan", value: "Manushya" },
        { label: "Nadi", value: "Antya" },
        { label: "Sign", value: "Dhanu (Sagittarius)" },
        { label: "Sign Lord", value: "Jupiter" },
        { label: "Nakshatra-Charan", value: "Uttara Ashadha - 1" },
        { label: "Yunja", value: "Antya" },
        { label: "Tatva", value: "Fire" },
        { label: "Name Alphabet", value: "Bhe" },
        { label: "Paya", value: "Iron" },
      ],
    },
    kundli: {
      lagnaChart: { lagnaSignNumber: 4, houses: lagnaHouses },
      navamsaChart: { lagnaSignNumber: 8, houses: navamsaHouses },
      planetsTable: [
        { id: "Su", planet: "Sun (Surya)", sign: "Vrishabha (Taurus)", degree: "00° 23' 31\"", nakshatra: "Krittika", pada: 2, house: 11, retrograde: false, dignity: "Neutral" },
        { id: "Mo", planet: "Moon (Chandra)", sign: "Dhanu (Sagittarius)", degree: "29° 50' 45\"", nakshatra: "Uttara Ashadha", pada: 1, house: 6, retrograde: false, dignity: "Neutral" },
        { id: "Ma", planet: "Mars (Mangala)", sign: "Kumbha (Aquarius)", degree: "11° 52' 10\"", nakshatra: "Shatabhisha", pada: 2, house: 8, retrograde: false, dignity: "Neutral" },
        { id: "Me", planet: "Mercury (Budha)", sign: "Mesha (Aries)", degree: "22° 41' 08\"", nakshatra: "Bharani", pada: 3, house: 10, retrograde: true, dignity: "Neutral" },
        { id: "Ju", planet: "Jupiter (Guru)", sign: "Mithuna (Gemini)", degree: "14° 18' 22\"", nakshatra: "Ardra", pada: 3, house: 12, retrograde: false, dignity: "Neutral" },
        { id: "Ve", planet: "Venus (Shukra)", sign: "Meena (Pisces)", degree: "19° 07' 54\"", nakshatra: "Revati", pada: 1, house: 9, retrograde: false, dignity: "Exalted" },
        { id: "Sa", planet: "Saturn (Shani)", sign: "Makara (Capricorn)", degree: "01° 19' 12\"", nakshatra: "Uttara Ashadha", pada: 2, house: 7, retrograde: true, dignity: "Own" },
        { id: "Ra", planet: "Rahu", sign: "Makara (Capricorn)", degree: "18° 14' 05\"", nakshatra: "Shravana", pada: 3, house: 7, retrograde: true, dignity: "Neutral" },
        { id: "Ke", planet: "Ketu", sign: "Karka (Cancer)", degree: "18° 14' 05\"", nakshatra: "Ashlesha", pada: 1, house: 1, retrograde: true, dignity: "Neutral" },
      ],
      vimshottariHighlight: {
        mahadasha: "Jupiter",
        antardasha: "Jupiter",
        pratyantar: "Jupiter",
        balanceAtBirth: "1y 6m 13d of Sun",
      },
      mahadashas: SAMPLE_VIMSHOTTARI,
    },
    kp: {
      planets: [
        { planet: "Sun", signLord: "Venus", starLord: "Sun", subLord: "Rahu", subSubLord: "Mercury" },
        { planet: "Moon", signLord: "Jupiter", starLord: "Sun", subLord: "Saturn", subSubLord: "Venus" },
        { planet: "Mars", signLord: "Saturn", starLord: "Rahu", subLord: "Jupiter", subSubLord: "Moon" },
        { planet: "Mercury", signLord: "Mars", starLord: "Venus", subLord: "Saturn", subSubLord: "Mars" },
        { planet: "Jupiter", signLord: "Mercury", starLord: "Rahu", subLord: "Mercury", subSubLord: "Jupiter" },
        { planet: "Venus", signLord: "Jupiter", starLord: "Mercury", subLord: "Venus", subSubLord: "Sun" },
        { planet: "Saturn", signLord: "Saturn", starLord: "Sun", subLord: "Mars", subSubLord: "Rahu" },
        { planet: "Rahu", signLord: "Saturn", starLord: "Moon", subLord: "Venus", subSubLord: "Saturn" },
        { planet: "Ketu", signLord: "Moon", starLord: "Mercury", subLord: "Jupiter", subSubLord: "Ketu" },
      ],
      cusps: Array.from({ length: 12 }, (_, idx) => {
        const lords = ["Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter", "Mars", "Venus", "Mercury"];
        const stars = ["Pushya", "Magha", "Uttara", "Chitra", "Vishakha", "Mula", "Shravana", "Dhanishta", "Revati", "Ashwini", "Rohini", "Ardra"];
        const subs = ["Saturn", "Mercury", "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury", "Venus"];
        return {
          house: idx + 1,
          degree: `${((idx * 30 + 3) % 30).toString().padStart(2, "0")}° ${(12 + idx * 4) % 60}'`,
          signLord: lords[idx],
          starLord: stars[idx],
          subLord: subs[idx],
        };
      }),
      significatorPlanets: ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"],
      significators: Array.from({ length: 12 }, (_, hIdx) => ({
        house: hIdx + 1,
        levels: {
          Su: hIdx === 10 ? "A" : hIdx === 1 ? "C" : null,
          Mo: hIdx === 5 ? "A" : hIdx === 0 ? "B" : null,
          Ma: hIdx === 7 ? "A" : hIdx === 9 ? "D" : null,
          Me: hIdx === 9 ? "A" : hIdx === 11 ? "B" : null,
          Ju: hIdx === 11 ? "A" : hIdx === 5 ? "C" : null,
          Ve: hIdx === 8 ? "A" : hIdx === 10 ? "B" : null,
          Sa: hIdx === 6 ? "A" : hIdx === 7 ? "C" : null,
          Ra: hIdx === 6 ? "B" : hIdx === 11 ? "D" : null,
          Ke: hIdx === 0 ? "A" : hIdx === 5 ? "D" : null,
        },
      })),
      kpChart: {
        lagnaSignNumber: 4,
        houses: lagnaHouses,
      },
    },
    ashtakvarga: {
      sav: {
        id: "SAV",
        title: "Sarvashtakvarga (SAV)",
        totalPoints: 337,
        houseBindus: SAV_BINDUS,
        summary: "Combined strength across all 12 houses. Houses with 28+ bindus tend to feel smoother and more supportive.",
      },
      bav: BAV_CHARTS,
      strongestHouse: 9,
      weakestHouse: 8,
    },
    charts: {
      vargas: buildVargas(),
    },
    dasha: {
      currentSummary: {
        period: "Jupiter Mahadasha • Jupiter Antardasha",
        meaning: "A period traditionally associated with learning, mentorship, long-term perspective, and steady expansion.",
        dates: "28 Nov 2026 – 16 Jan 2029",
      },
      vimshottari: SAMPLE_VIMSHOTTARI,
      yogini: SAMPLE_VIMSHOTTARI.slice(0, 8).map((item, idx) => ({
        ...item,
        lord: ["Mangala", "Pingala", "Dhanya", "Bhramari", "Bhadrika", "Ulka", "Siddha", "Sankata"][idx],
        years: idx + 1,
      })),
      char: SAMPLE_VIMSHOTTARI.map((item, idx) => ({
        ...item,
        lord: SIGN_NAMES[(3 + idx) % 12].split(" ")[0],
        years: ((idx * 3) % 11) + 1,
      })),
    },
  };
}
