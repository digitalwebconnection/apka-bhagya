export type LoveGender = "male" | "female";

export interface LoveCalculatorInput {
  yourName: string;
  yourGender: LoveGender;
  yourDob?: string;
  yourBirthTime?: string;
  yourLocation?: string;
  partnerName: string;
  partnerGender: LoveGender;
  partnerDob?: string;
  partnerBirthTime?: string;
  partnerLocation?: string;
}

export interface LoveTierInfo {
  label:
    | "Needs Effort"
    | "Growing Connection"
    | "A Promising Bond"
    | "Soulmate Energy";
  message: string;
  pillClass: string;
}

export interface PartnerAstroProfile {
  lagna: string;
  moonSign: string;
  nakshatra: string;
  venusSign: string;
}

export interface CompatibilityPillar {
  key: "emotional" | "romantic" | "communication" | "commitment";
  label: string;
  score: number;
  barClass: string;
}

export interface LoveReportResult {
  input: LoveCalculatorInput;
  score: number;
  tier: LoveTierInfo;
  yourProfile: PartnerAstroProfile;
  partnerProfile: PartnerAstroProfile;
  pillars: CompatibilityPillar[];
  highlights: string[];
}

const RASHIS = [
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
] as const;

const NAKSHATRAS = [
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

const SYNASTRY_HIGHLIGHTS = [
  "Exact Mars-Venus conjunction (magnetic romantic spark)",
  "Harmonious Moon-Nakshatra resonance (natural emotional understanding)",
  "Supportive Jupiter-Venus aspect (shared values & long-term growth)",
  "Balanced Mercury-Moon exchange (open, affectionate communication)",
  "7th-House Lagna alignment (mutual respect and steady companionship)",
] as const;

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildPartnerProfile(
  name: string,
  dob?: string,
  time?: string,
  location?: string,
): PartnerAstroProfile {
  const seed = hashSeed(
    `${name.trim().toLowerCase()}|${dob ?? ""}|${time ?? ""}|${(location ?? "").trim().toLowerCase()}`,
  );
  return {
    lagna: RASHIS[seed % RASHIS.length],
    moonSign: RASHIS[(seed >>> 4) % RASHIS.length],
    nakshatra: NAKSHATRAS[(seed >>> 8) % NAKSHATRAS.length],
    venusSign: RASHIS[(seed >>> 13) % RASHIS.length],
  };
}

export function getLoveTier(score: number): LoveTierInfo {
  if (score <= 39) {
    return {
      label: "Needs Effort",
      message:
        "Opposites can spark curiosity, but patience and open listening will be your strongest bridge. Take time to understand each other's emotional rhythm before rushing decisions.",
      pillClass:
        "border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300",
    };
  }
  if (score <= 59) {
    return {
      label: "Growing Connection",
      message:
        "There is a warm, steady spark here with room to deepen trust. Shared routines and honest conversations will turn small moments into lasting comfort.",
      pillClass:
        "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300",
    };
  }
  if (score <= 79) {
    return {
      label: "A Promising Bond",
      message:
        "Your energies complement each other with natural warmth and mutual respect. Keep nurturing playful communication and shared goals—this bond has strong staying power.",
      pillClass:
        "border-pink-300 bg-pink-100 text-pink-800 dark:border-pink-500/40 dark:bg-pink-500/15 dark:text-pink-300",
    };
  }
  return {
    label: "Soulmate Energy",
    message:
      "An effortless, magnetic harmony flows between you two. Intuition, affection, and shared purpose align closely—cherish this rare wavelength.",
    pillClass:
      "border-fuchsia-300 bg-fuchsia-100 text-fuchsia-800 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/15 dark:text-fuchsia-300",
  };
}

/**
 * Deterministic frontend compatibility score computed from both names & birth details.
 * Kept isolated so a backend API response can replace it cleanly later.
 */
export function computeLoveScore(input: LoveCalculatorInput): LoveReportResult {
  const a = input.yourName.trim().toLowerCase();
  const b = input.partnerName.trim().toLowerCase();
  const [first, second] = a <= b ? [a, b] : [b, a];
  const dobPart = [input.yourDob ?? "", input.partnerDob ?? ""].sort().join("|");
  const timePart = [input.yourBirthTime ?? "", input.partnerBirthTime ?? ""]
    .sort()
    .join("|");
  const locPart = [
    (input.yourLocation ?? "").trim().toLowerCase(),
    (input.partnerLocation ?? "").trim().toLowerCase(),
  ]
    .sort()
    .join("|");
  const seed = hashSeed(
    `${first}::${second}::${dobPart}::${timePart}::${locPart}`,
  );

  const emotional = 36 + (seed % 60);
  const romantic = 34 + ((seed >>> 5) % 62);
  const communication = 32 + ((seed >>> 10) % 64);
  const commitment = 38 + ((seed >>> 15) % 58);

  const score = Math.round(
    (emotional + romantic + communication + commitment) / 4,
  );

  const pillars: CompatibilityPillar[] = [
    {
      key: "emotional",
      label: "Emotional & Soul Bond",
      score: emotional,
      barClass: "from-rose-500 to-pink-500",
    },
    {
      key: "romantic",
      label: "Romantic & Physical Spark",
      score: romantic,
      barClass: "from-pink-500 to-fuchsia-500",
    },
    {
      key: "communication",
      label: "Communication & Mindset",
      score: communication,
      barClass: "from-amber-500 to-orange-500",
    },
    {
      key: "commitment",
      label: "Long-Term Commitment",
      score: commitment,
      barClass: "from-emerald-500 to-teal-500",
    },
  ];

  const h1 = SYNASTRY_HIGHLIGHTS[seed % SYNASTRY_HIGHLIGHTS.length];
  const h2 =
    SYNASTRY_HIGHLIGHTS[(seed + 2) % SYNASTRY_HIGHLIGHTS.length];

  return {
    input: {
      yourName: input.yourName.trim(),
      yourGender: input.yourGender,
      yourDob: input.yourDob?.trim() || undefined,
      yourBirthTime: input.yourBirthTime?.trim() || undefined,
      yourLocation: input.yourLocation?.trim() || undefined,
      partnerName: input.partnerName.trim(),
      partnerGender: input.partnerGender,
      partnerDob: input.partnerDob?.trim() || undefined,
      partnerBirthTime: input.partnerBirthTime?.trim() || undefined,
      partnerLocation: input.partnerLocation?.trim() || undefined,
    },
    score,
    tier: getLoveTier(score),
    yourProfile: buildPartnerProfile(
      input.yourName,
      input.yourDob,
      input.yourBirthTime,
      input.yourLocation,
    ),
    partnerProfile: buildPartnerProfile(
      input.partnerName,
      input.partnerDob,
      input.partnerBirthTime,
      input.partnerLocation,
    ),
    pillars,
    highlights: h1 === h2 ? [h1] : [h1, h2],
  };
}

export function serializeLoveQuery(input: LoveCalculatorInput): string {
  const params = new URLSearchParams();
  params.set("yn", input.yourName.trim());
  params.set("yg", input.yourGender);
  if (input.yourDob) params.set("yd", input.yourDob);
  if (input.yourBirthTime) params.set("yt", input.yourBirthTime);
  if (input.yourLocation) params.set("yl", input.yourLocation.trim());
  params.set("pn", input.partnerName.trim());
  params.set("pg", input.partnerGender);
  if (input.partnerDob) params.set("pd", input.partnerDob);
  if (input.partnerBirthTime) params.set("pt", input.partnerBirthTime);
  if (input.partnerLocation) params.set("pl", input.partnerLocation.trim());
  return params.toString();
}

export function parseLoveQuery(
  params: URLSearchParams,
): LoveCalculatorInput | null {
  const yn = params.get("yn")?.trim() ?? "";
  const pn = params.get("pn")?.trim() ?? "";
  if (!yn || !pn) return null;

  const yg = params.get("yg") === "female" ? "female" : "male";
  const pg = params.get("pg") === "male" ? "male" : "female";
  const yd = params.get("yd")?.trim() || undefined;
  const yt = params.get("yt")?.trim() || undefined;
  const yl = params.get("yl")?.trim() || undefined;
  const pd = params.get("pd")?.trim() || undefined;
  const pt = params.get("pt")?.trim() || undefined;
  const pl = params.get("pl")?.trim() || undefined;

  return {
    yourName: yn,
    yourGender: yg,
    yourDob: yd,
    yourBirthTime: yt,
    yourLocation: yl,
    partnerName: pn,
    partnerGender: pg,
    partnerDob: pd,
    partnerBirthTime: pt,
    partnerLocation: pl,
  };
}
