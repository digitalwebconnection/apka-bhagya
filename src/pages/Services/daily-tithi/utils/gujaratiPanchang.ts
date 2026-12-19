import * as Astronomy from "astronomy-engine";

export interface GujaratiDayPanchang {
  dateKey: string;
  gujMonth: string;
  enMonth: string;
  paksha: "સુદ" | "વદ";
  enPaksha: "Shukla" | "Krishna";
  tithiShort: string;
  tithiFull: string;
  enTithiShort: string;
  enTithiFull: string;
  nakshatra: string;
  enNakshatra: string;
  sunrise: string;
  sunset: string;
  vrat?: string;
  enVrat?: string;
  isPurnima: boolean;
  isAmavasya: boolean;
  isEkadashi: boolean;
}

export const GUJARATI_MONTHS_LONG = [
  "જાન્યુઆરી",
  "ફેબ્રુઆરી",
  "માર્ચ",
  "એપ્રિલ",
  "મે",
  "જૂન",
  "જુલાઈ",
  "ઓગસ્ટ",
  "સપ્ટેમ્બર",
  "ઓક્ટોબર",
  "નવેમ્બર",
  "ડિસેમ્બર",
] as const;

export const GUJARATI_MONTHS_SHORT = [
  "જાન્યુ",
  "ફેબ્રુ",
  "માર્ચ",
  "એપ્રિલ",
  "મે",
  "જૂન",
  "જુલાઈ",
  "ઓગ",
  "સપ્ટે",
  "ઓક્ટો",
  "નવે",
  "ડિસે",
] as const;

export const GUJARATI_WEEKDAYS_LONG = [
  "રવિવાર",
  "સોમવાર",
  "મંગળવાર",
  "બુધવાર",
  "ગુરુવાર",
  "શુક્રવાર",
  "શનિવાર",
] as const;

export const GUJARATI_WEEKDAYS_SHORT = [
  "રવિ",
  "સોમ",
  "મંગળ",
  "બુધ",
  "ગુરુ",
  "શુક્ર",
  "શનિ",
] as const;

const GUJARATI_DIGITS = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];

export function toGujaratiDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => GUJARATI_DIGITS[Number(d)] ?? d);
}

const TITHI_NAMES = [
  "એકમ",
  "બીજ",
  "ત્રીજ",
  "ચોથ",
  "પાંચમ",
  "છઠ્ઠ",
  "સાતમ",
  "આઠમ",
  "નોમ",
  "દશમ",
  "અગિયારસ",
  "બારસ",
  "તેરસ",
  "ચૌદશ",
] as const;

const NAKSHATRA_NAMES = [
  "અશ્વિની",
  "ભરણી",
  "કૃતિકા",
  "રોહિણી",
  "મૃગશીર્ષ",
  "આર્દ્રા",
  "પુનર્વસુ",
  "પુષ્ય",
  "આશ્લેષા",
  "મઘા",
  "પૂર્વ ફાલ્ગુની",
  "ઉત્તર ફાલ્ગુની",
  "હસ્ત",
  "ચિત્રા",
  "સ્વાતિ",
  "વિશાખા",
  "અનુરાધા",
  "જ્યેષ્ઠા",
  "મૂળ",
  "પૂર્વાષાઢા",
  "ઉત્તરાષાઢા",
  "શ્રવણ",
  "ધનિષ્ઠા",
  "શતભિષા",
  "પૂર્વભાદ્રપદ",
  "ઉત્તરભાદ્રપદ",
  "રેવતી",
] as const;

const EN_TITHI_NAMES = [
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
] as const;

const EN_NAKSHATRA_NAMES = [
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
] as const;

const EN_LUNAR_MONTHS = [
  "Chaitra",
  "Vaishakha",
  "Jyeshtha",
  "Ashadha",
  "Shravana",
  "Bhadrapada",
  "Ashwin",
  "Kartika",
  "Margashirsha",
  "Pausha",
  "Magha",
  "Phalguna",
] as const;

// Amanta lunar months aligned with solar rashi transitions (Chaitra starts around Pisces/Mesha)
const GUJ_LUNAR_MONTHS = [
  "ચૈત્ર",
  "વૈશાખ",
  "જેઠ",
  "અષાઢ",
  "શ્રાવણ",
  "ભાદરવો",
  "આસો",
  "કારતક",
  "માગશર",
  "પોષ",
  "મહા",
  "ફાગણ",
] as const;

// Ahmedabad, Gujarat observer for Sunrise/Sunset
const GUJARAT_OBSERVER = new Astronomy.Observer(23.0225, 72.5714, 53);

function normDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function lahiriAyanamsaDeg(date: Date): number {
  const year = date.getUTCFullYear() + date.getUTCMonth() / 12;
  return 23.85 + (year - 2000) * 0.01397;
}

function formatIstTime(date: Date | null): string {
  if (!date) return "--:--";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return "--:--";
  }
}

const dayCache = new Map<string, GujaratiDayPanchang>();

export function getGujaratiDayPanchang(dateKey: string): GujaratiDayPanchang {
  const cached = dayCache.get(dateKey);
  if (cached) return cached;

  const [y, m, d] = dateKey.split("-").map(Number);
  // 06:30 IST = 01:00 UTC (sunrise reference for civil day tithi)
  const refUtc = new Date(Date.UTC(y, m - 1, d, 1, 0, 0));
  const astroTime = Astronomy.MakeTime(refUtc);

  const sunLon = Astronomy.SunPosition(astroTime).elon;
  const moonLon = Astronomy.EclipticGeoMoon(astroTime).lon;

  const ayanamsa = lahiriAyanamsaDeg(refUtc);
  const siderealSun = normDeg(sunLon - ayanamsa);
  const siderealMoon = normDeg(moonLon - ayanamsa);

  // Tithi (1..30) from Moon - Sun elongation
  const elong = normDeg(moonLon - sunLon);
  const tithiNum = Math.floor(elong / 12) + 1; // 1..30

  const isShukla = tithiNum <= 15;
  const paksha: "સુદ" | "વદ" = isShukla ? "સુદ" : "વદ";
  const enPaksha: "Shukla" | "Krishna" = isShukla ? "Shukla" : "Krishna";
  const indexInPaksha = isShukla ? tithiNum : tithiNum - 15; // 1..15

  const isPurnima = tithiNum === 15;
  const isAmavasya = tithiNum === 30;
  const isEkadashi = indexInPaksha === 11;

  let tithiShort: string;
  let tithiFull: string;
  let enTithiShort: string;
  let enTithiFull: string;
  if (isPurnima) {
    tithiShort = "પૂનમ";
    tithiFull = "સુદ પૂનમ";
    enTithiShort = "Purnima";
    enTithiFull = "Shukla Purnima";
  } else if (isAmavasya) {
    tithiShort = "અમાસ";
    tithiFull = "વદ અમાસ";
    enTithiShort = "Amavasya";
    enTithiFull = "Krishna Amavasya";
  } else {
    const name = TITHI_NAMES[indexInPaksha - 1] ?? "એકમ";
    const enName = EN_TITHI_NAMES[indexInPaksha - 1] ?? "Pratipada";
    tithiShort = `${paksha}-${name}`;
    tithiFull = `${paksha} ${name}`;
    enTithiShort = `${isShukla ? "S." : "K."} ${enName}`;
    enTithiFull = `${enPaksha} ${enName}`;
  }

  // Nakshatra (0..26)
  const nakIdx = Math.floor(siderealMoon / (360 / 27)) % 27;
  const nakshatra = NAKSHATRA_NAMES[nakIdx] ?? "અશ્વિની";
  const enNakshatra = EN_NAKSHATRA_NAMES[nakIdx] ?? "Ashwini";

  // Approximate Amanta Gujarati month from Sun's sidereal rashi & lunar phase
  const sunSign = Math.floor(siderealSun / 30); // 0 = Mesha (Chaitra/Vaishakh)
  const monthIdx = (sunSign + (isShukla ? 1 : 0)) % 12;
  const gujMonth = GUJ_LUNAR_MONTHS[monthIdx] ?? "ચૈત્ર";
  const enMonth = EN_LUNAR_MONTHS[monthIdx] ?? "Chaitra";

  // Sunrise & Sunset in IST
  const dayStartUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
  const rise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    GUJARAT_OBSERVER,
    +1,
    dayStartUtc,
    1,
  );
  const set = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    GUJARAT_OBSERVER,
    -1,
    dayStartUtc,
    1,
  );

  let vrat: string | undefined;
  let enVrat: string | undefined;
  if (isPurnima) {
    vrat = "પૂર્ણિમા";
    enVrat = "Purnima";
  } else if (isAmavasya) {
    vrat = "અમાસ";
    enVrat = "Amavasya";
  } else if (isEkadashi) {
    vrat = "એકાદશી";
    enVrat = "Ekadashi";
  } else if (indexInPaksha === 4 && !isShukla) {
    vrat = "સંકષ્ટ ચોથ";
    enVrat = "Sankashti Chaturthi";
  } else if (indexInPaksha === 4 && isShukla) {
    vrat = "વિનાયક ચોથ";
    enVrat = "Vinayak Chaturthi";
  } else if (indexInPaksha === 14 && !isShukla) {
    vrat = "માસિક શિવરાત્રી";
    enVrat = "Masik Shivaratri";
  }

  const result: GujaratiDayPanchang = {
    dateKey,
    gujMonth,
    enMonth,
    paksha,
    enPaksha,
    tithiShort,
    tithiFull,
    enTithiShort,
    enTithiFull,
    nakshatra,
    enNakshatra,
    sunrise: formatIstTime(rise?.date ?? null),
    sunset: formatIstTime(set?.date ?? null),
    vrat,
    enVrat,
    isPurnima,
    isAmavasya,
    isEkadashi,
  };

  dayCache.set(dateKey, result);
  return result;
}
