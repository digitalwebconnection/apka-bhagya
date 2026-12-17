import type {
  MatchingFormState,
  PartnerDetails,
} from "../types/matching";
import type {
  KootaResult,
  MatchResultData,
  PartnerSummaryInfo,
  ScoreTier,
} from "../types/matchResult";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const ZODIAC_RASHIS = [
  { sign: "Aries", rashi: "Mesha" },
  { sign: "Taurus", rashi: "Vrishabha" },
  { sign: "Gemini", rashi: "Mithuna" },
  { sign: "Cancer", rashi: "Karka" },
  { sign: "Leo", rashi: "Simha" },
  { sign: "Virgo", rashi: "Kanya" },
  { sign: "Libra", rashi: "Tula" },
  { sign: "Scorpio", rashi: "Vrishchika" },
  { sign: "Sagittarius", rashi: "Dhanu" },
  { sign: "Capricorn", rashi: "Makara" },
  { sign: "Aquarius", rashi: "Kumbha" },
  { sign: "Pisces", rashi: "Meena" },
];

const VARNA_POOL = ["Brahmin", "Kshatriya", "Vaishya", "Shudra"];
const VASHYA_POOL = [
  "Chatushpada",
  "Manava",
  "Jalachara",
  "Vanachara",
  "Keeta",
];
const TARA_POOL = [
  "Janma",
  "Sampat",
  "Vipat",
  "Kshema",
  "Pratyak",
  "Sadhaka",
  "Mitra",
  "Param Mitra",
];
const YONI_POOL = [
  "Ashwa",
  "Gaja",
  "Mesha",
  "Sarpa",
  "Shwana",
  "Marjara",
  "Simha",
  "Mriga",
];
const PLANET_LORDS = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
];
const GANA_POOL = ["Deva", "Manushya", "Rakshasa"];
const NADI_POOL = ["Adi (Vata)", "Madhya (Pitta)", "Antya (Kapha)"];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDob(p: PartnerDetails): string {
  const d = p.day.padStart(2, "0");
  const mIdx = Math.max(0, Math.min(11, Number(p.month) - 1));
  const m = MONTHS_SHORT[mIdx] ?? "Jan";
  return `${d} ${m} ${p.year}`;
}

function formatTime(p: PartnerDetails): string {
  if (p.unknownTime) return "12:00 PM (Approx.)";
  return `${p.hour.padStart(2, "0")}:${p.minute.padStart(2, "0")} ${p.ampm}`;
}

function buildPartnerSummary(
  p: PartnerDetails,
  seed: number,
): PartnerSummaryInfo {
  const rashiIdx =
    (seed + Number(p.day || 1) + Number(p.month || 1) * 3) %
    ZODIAC_RASHIS.length;
  const rashi = ZODIAC_RASHIS[rashiIdx];
  const isManglik = (seed + Number(p.day || 1)) % 4 === 0;
  const manglikHouses = [1, 4, 7, 8, 12];
  const house =
    manglikHouses[(seed + Number(p.month || 1)) % manglikHouses.length];

  return {
    name: p.name.trim(),
    initials: getInitials(p.name),
    zodiacSign: rashi.sign,
    vedicRashi: rashi.rashi,
    dobFormatted: formatDob(p),
    timeFormatted: formatTime(p),
    placeName: p.place?.name ? `${p.place.name}, ${p.place.state}` : "India",
    isManglik,
    manglikLabel: isManglik ? "Manglik" : "Non-Manglik",
    manglikHouseNote: isManglik
      ? `Mars posited in House ${house} from Lagna/Moon chart`
      : "No Mars affliction in houses 1, 4, 7, 8, or 12",
  };
}

function getTierMetadata(
  totalScore: number,
  boyName: string,
  girlName: string,
  manglikCompatible: boolean,
): {
  tier: ScoreTier;
  statusLabel: string;
  summaryLine: string;
  conclusionText: string;
} {
  if (totalScore < 18) {
    return {
      tier: "weak",
      statusLabel: "Needs Attention",
      summaryLine: `${totalScore} / 36 Gunas falls below the traditional 18-point threshold; consult a Vedic astrologer to review Bhakoot, Nadi, and planetary remedies.`,
      conclusionText: `The Ashtakoota score for ${boyName} and ${girlName} is ${totalScore} out of 36 Gunas, which indicates lower traditional compatibility on lunar Kootas. However, Ashtakoota Guna Milan is only one layer of synastry—Navamsa (D-9) strength, 7th-lord placement, and Dasha alignment can substantially balance these factors. ${
        manglikCompatible
          ? "Manglik status is harmoniously aligned across both charts."
          : "Reviewing Manglik Dosha balance alongside planetary remedies is strongly advised."
      }`,
    };
  }
  if (totalScore < 25) {
    return {
      tier: "average",
      statusLabel: "Average Match",
      summaryLine: `${totalScore} / 36 Gunas indicates a workable match with balanced communication and mutual effort recommended.`,
      conclusionText: `${boyName} and ${girlName} score ${totalScore} out of 36 Gunas—an average Vedic compatibility band. Core temperament and friendship indicators show steady potential, while finer emotional or family-rhythm Kootas benefit from conscious understanding. ${
        manglikCompatible
          ? "Both partners share balanced Manglik conditions."
          : "A targeted Manglik Dosha check on Navamsa and Moon charts is recommended before finalizing dates."
      }`,
    };
  }
  if (totalScore < 32) {
    return {
      tier: "good",
      statusLabel: "",
      summaryLine: `${totalScore} / 36 Gunas represents a favourable, harmonious Vedic match well above the recommended 18-Guna threshold.`,
      conclusionText: `${boyName} and ${girlName} achieve a strong ${totalScore} out of 36 Gunas in Ashtakoota Guna Milan, signaling supportive emotional resonance, shared values, and lasting companionship. ${
        manglikCompatible
          ? "Manglik Dosha checks are clear and supportive for a smooth union."
          : "While Guna Milan is strong, consulting an astrologer for Manglik balance and auspicious Shubh Muhurat timing is recommended."
      }`,
    };
  }
  return {
    tier: "excellent",
    statusLabel: "Excellent Match",
    summaryLine: `${totalScore} / 36 Gunas is an exceptionally auspicious Ashtakoota alignment for long-term harmony and prosperity.`,
    conclusionText: `${boyName} and ${girlName} share an outstanding ${totalScore} out of 36 Gunas—one of the highest compatibility tiers in classical Vedic Ashtakoota analysis. Emotional bonding, vitality, and intellectual alignment reinforce each other across key Kootas. ${
      manglikCompatible
        ? "Manglik status is completely aligned, making this a highly auspicious match."
        : "Consider a quick Navamsa and Manglik confirmation with a senior astrologer when selecting the wedding Muhurat."
    }`,
  };
}

/**
 * Deterministic mock Ashtakoota Gun Milan engine.
 * Structured cleanly so a live Vedic ephemeris / backend API can replace it drop-in.
 */
export function calculateMatch(input: MatchingFormState): MatchResultData {
  const seedKey = [
    input.boy.name.trim().toLowerCase(),
    input.boy.year,
    input.boy.month,
    input.boy.day,
    input.boy.hour,
    input.boy.minute,
    input.boy.ampm,
    input.boy.unknownTime ? "u" : "k",
    input.boy.place?.id ?? "",
    input.girl.name.trim().toLowerCase(),
    input.girl.year,
    input.girl.month,
    input.girl.day,
    input.girl.hour,
    input.girl.minute,
    input.girl.ampm,
    input.girl.unknownTime ? "u" : "k",
    input.girl.place?.id ?? "",
  ].join("|");

  const h = hashString(seedKey);
  const boySeed = hashString(
    `${input.boy.name}|${input.boy.day}|${input.boy.month}`,
  );
  const girlSeed = hashString(
    `${input.girl.name}|${input.girl.day}|${input.girl.month}`,
  );

  const boy = buildPartnerSummary(input.boy, boySeed);
  const girl = buildPartnerSummary(input.girl, girlSeed);

  const varnaScore = (h & 1) === 0 ? 1 : 0;
  const vashyaChoices = [0, 0.5, 1, 1.5, 2];
  const vashyaScore = vashyaChoices[(h >>> 2) % vashyaChoices.length];
  const taraChoices = [0, 1.5, 3];
  const taraScore = taraChoices[(h >>> 5) % taraChoices.length];
  const yoniChoices = [1, 2, 3, 4];
  const yoniScore = yoniChoices[(h >>> 8) % yoniChoices.length];
  const maitriChoices = [0.5, 2, 3, 4, 5];
  const maitriScore = maitriChoices[(h >>> 11) % maitriChoices.length];
  const ganaChoices = [0, 1, 3, 5, 6];
  const ganaScore = ganaChoices[(h >>> 14) % ganaChoices.length];
  const bhakootScore = (h >>> 17) % 3 === 0 ? 0 : 7;
  const nadiScore = (h >>> 20) % 4 === 0 ? 0 : 8;

  const kootas: KootaResult[] = [
    {
      key: "varna",
      title: "Varna",
      description: "Spiritual ego & natural work compatibility",
      score: varnaScore,
      maxScore: 1,
      boyValue: VARNA_POOL[boySeed % VARNA_POOL.length],
      girlValue: VARNA_POOL[girlSeed % VARNA_POOL.length],
      resultNote:
        varnaScore === 1
          ? "Harmonious spiritual temperament and mutual respect."
          : "Different work styles; patience supports alignment.",
      accentHex: "#F59E0B",
      dayTintClass: "border-amber-200/80 bg-amber-50/75",
      nightTintClass: "border-amber-500/25 bg-amber-500/[0.06]",
    },
    {
      key: "vashya",
      title: "Vashya",
      description: "Mutual attraction, affection & influence",
      score: vashyaScore,
      maxScore: 2,
      boyValue: VASHYA_POOL[boySeed % VASHYA_POOL.length],
      girlValue: VASHYA_POOL[girlSeed % VASHYA_POOL.length],
      resultNote:
        vashyaScore >= 1.5
          ? "Strong natural magnetism and ease of cooperation."
          : "Moderate attraction; grows stronger through shared goals.",
      accentHex: "#EAB308",
      dayTintClass: "border-yellow-200/80 bg-yellow-50/70",
      nightTintClass: "border-yellow-500/25 bg-yellow-500/[0.06]",
    },
    {
      key: "tara",
      title: "Tara",
      description: "Birth-star destiny, health & longevity luck",
      score: taraScore,
      maxScore: 3,
      boyValue: TARA_POOL[boySeed % TARA_POOL.length],
      girlValue: TARA_POOL[girlSeed % TARA_POOL.length],
      resultNote:
        taraScore === 3
          ? "Auspicious Janma Tara alignment supporting shared fortune."
          : taraScore === 1.5
            ? "Partially supportive Tara; steady care keeps rhythm balanced."
            : "Tara friction present; auspicious Muhurat selection helps.",
      accentHex: "#0EA5E9",
      dayTintClass: "border-sky-200/80 bg-sky-50/70",
      nightTintClass: "border-sky-500/25 bg-sky-500/[0.06]",
    },
    {
      key: "yoni",
      title: "Yoni",
      description: "Intimacy, biological nature & closeness",
      score: yoniScore,
      maxScore: 4,
      boyValue: YONI_POOL[boySeed % YONI_POOL.length],
      girlValue: YONI_POOL[girlSeed % YONI_POOL.length],
      resultNote:
        yoniScore >= 3
          ? "Warm physical chemistry and comfortable intimacy."
          : "Moderate Yoni score; emotional reassurance builds closeness.",
      accentHex: "#F43F5E",
      dayTintClass: "border-rose-200/80 bg-rose-50/70",
      nightTintClass: "border-rose-500/25 bg-rose-500/[0.06]",
    },
    {
      key: "maitri",
      title: "Graha Maitri",
      description: "Mental wavelength, friendship & Rashi lords",
      score: maitriScore,
      maxScore: 5,
      boyValue: PLANET_LORDS[boySeed % PLANET_LORDS.length],
      girlValue: PLANET_LORDS[girlSeed % PLANET_LORDS.length],
      resultNote:
        maitriScore >= 4
          ? "Friendly planetary lords indicate effortless mental rapport."
          : "Distinct thinking styles that benefit from open dialogue.",
      accentHex: "#10B981",
      dayTintClass: "border-emerald-200/80 bg-emerald-50/70",
      nightTintClass: "border-emerald-500/25 bg-emerald-500/[0.06]",
    },
    {
      key: "gana",
      title: "Gana",
      description: "Daily temperament, nature & social energy",
      score: ganaScore,
      maxScore: 6,
      boyValue: GANA_POOL[boySeed % GANA_POOL.length],
      girlValue: GANA_POOL[girlSeed % GANA_POOL.length],
      resultNote:
        ganaScore >= 5
          ? "Compatible daily nature with smooth household harmony."
          : "Different emotional pacing; empathy bridges reactions.",
      accentHex: "#8B5CF6",
      dayTintClass: "border-violet-200/80 bg-violet-50/70",
      nightTintClass: "border-violet-500/25 bg-violet-500/[0.06]",
    },
    {
      key: "bhakoot",
      title: "Bhakoot",
      description: "Family welfare, wealth flow & emotional bond",
      score: bhakootScore,
      maxScore: 7,
      boyValue: boy.vedicRashi,
      girlValue: girl.vedicRashi,
      resultNote:
        bhakootScore === 7
          ? "Favourable Rashi distance supporting prosperity and warmth."
          : "Bhakoot Dosha indicated; check Graha Maitri cancellation.",
      accentHex: "#F97316",
      dayTintClass: "border-orange-200/80 bg-orange-50/70",
      nightTintClass: "border-orange-500/25 bg-orange-500/[0.06]",
    },
    {
      key: "nadi",
      title: "Nadi",
      description: "Vitality, constitution & progeny wellness",
      score: nadiScore,
      maxScore: 8,
      boyValue: NADI_POOL[boySeed % NADI_POOL.length],
      girlValue:
        nadiScore === 0
          ? NADI_POOL[boySeed % NADI_POOL.length]
          : NADI_POOL[(boySeed + 1) % NADI_POOL.length],
      resultNote:
        nadiScore === 8
          ? "Distinct Nadi profiles support vitality and balanced health."
          : "Same Nadi detected; check Nakshatra Pada exceptions with an astrologer.",
      accentHex: "#14B8A6",
      dayTintClass: "border-teal-200/80 bg-teal-50/70",
      nightTintClass: "border-teal-500/25 bg-teal-500/[0.06]",
    },
  ];

  const totalScore = Number(
    kootas.reduce((acc, item) => acc + item.score, 0).toFixed(1),
  );

  const manglikCompatible = boy.isManglik === girl.isManglik;
  const manglikVerdict =
    !boy.isManglik && !girl.isManglik
      ? "Both charts are Non-Manglik. No Mars affliction affects marital harmony."
      : boy.isManglik && girl.isManglik
        ? "Both partners carry Manglik Dosha, which mutually neutralizes Mars intensity under classical rules."
        : `${
            boy.isManglik ? boy.name : girl.name
          } shows Manglik placement while ${
            boy.isManglik ? girl.name : boy.name
          } is Non-Manglik. Consult an astrologer to verify cancellation yogas in the Navamsa chart.`;

  const meta = getTierMetadata(
    totalScore,
    boy.name,
    girl.name,
    manglikCompatible,
  );

  return {
    totalScore,
    maxScore: 36,
    tier: meta.tier,
    statusLabel: meta.statusLabel,
    summaryLine: meta.summaryLine,
    conclusionText: meta.conclusionText,
    boy,
    girl,
    kootas,
    manglikVerdict,
    manglikCompatible,
  };
}
