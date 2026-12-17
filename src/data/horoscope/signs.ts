export type ZodiacSlug =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export interface ZodiacSignInfo {
  id: ZodiacSlug;
  slug: ZodiacSlug;
  name: string;
  vedic: string;
  glyph: string;
  dates: string;
  element: string;
  modality: "Cardinal (Chara)" | "Fixed (Sthira)" | "Mutable (Dwiswabhava)";
  rulingPlanet: string;
  symbol: string;
  keywords: string[];
  luckyColor: string;
  luckyNumber: string;
  scores: { love: number; career: number; vitality: number };
  reading: string;
}

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    id: "aries",
    slug: "aries",
    name: "Aries",
    vedic: "Mesha",
    glyph: "♈\uFE0E",
    dates: "Mar 21 – Apr 19",
    element: "Agni · Fire",
    modality: "Cardinal (Chara)",
    rulingPlanet: "Mars (Mangala)",
    symbol: "The Ram",
    keywords: ["Initiative", "Courage", "Clarity"],
    luckyColor: "Warm Saffron",
    luckyNumber: "9",
    scores: { love: 84, career: 92, vitality: 88 },
    reading:
      "Decisive energy favors bold career conversations before noon. Avoid rushing financial commitments late in the day.",
  },
  {
    id: "taurus",
    slug: "taurus",
    name: "Taurus",
    vedic: "Vrishabha",
    glyph: "♉\uFE0E",
    dates: "Apr 20 – May 20",
    element: "Prithvi · Earth",
    modality: "Fixed (Sthira)",
    rulingPlanet: "Venus (Shukra)",
    symbol: "The Bull",
    keywords: ["Steadiness", "Harmony", "Patience"],
    luckyColor: "Ivory Gold",
    luckyNumber: "6",
    scores: { love: 90, career: 82, vitality: 85 },
    reading:
      "Steady focus brings clarity to family and property matters. A thoughtful gesture strengthens a close partnership.",
  },
  {
    id: "gemini",
    slug: "gemini",
    name: "Gemini",
    vedic: "Mithuna",
    glyph: "♊\uFE0E",
    dates: "May 21 – Jun 20",
    element: "Vayu · Air",
    modality: "Mutable (Dwiswabhava)",
    rulingPlanet: "Mercury (Budha)",
    symbol: "The Twins",
    keywords: ["Dialogue", "Curiosity", "Adaptability"],
    luckyColor: "Emerald Mint",
    luckyNumber: "5",
    scores: { love: 80, career: 89, vitality: 82 },
    reading:
      "Short journeys, writing, and client pitches flow effortlessly today. Double-check travel or meeting timings.",
  },
  {
    id: "cancer",
    slug: "cancer",
    name: "Cancer",
    vedic: "Karka",
    glyph: "♋\uFE0E",
    dates: "Jun 21 – Jul 22",
    element: "Jala · Water",
    modality: "Cardinal (Chara)",
    rulingPlanet: "Moon (Chandra)",
    symbol: "The Crab",
    keywords: ["Intuition", "Nurturing", "Calm"],
    luckyColor: "Pearl White",
    luckyNumber: "2",
    scores: { love: 92, career: 78, vitality: 84 },
    reading:
      "Emotional intuition runs high—trust your inner compass on personal decisions. Evening rest restores calm.",
  },
  {
    id: "leo",
    slug: "leo",
    name: "Leo",
    vedic: "Simha",
    glyph: "♌\uFE0E",
    dates: "Jul 23 – Aug 22",
    element: "Agni · Fire",
    modality: "Fixed (Sthira)",
    rulingPlanet: "Sun (Surya)",
    symbol: "The Lion",
    keywords: ["Leadership", "Warmth", "Dignity"],
    luckyColor: "Bright Gold",
    luckyNumber: "1",
    scores: { love: 86, career: 94, vitality: 91 },
    reading:
      "Leadership opportunities surface naturally when you listen first. Recognition arrives from an unexpected mentor.",
  },
  {
    id: "virgo",
    slug: "virgo",
    name: "Virgo",
    vedic: "Kanya",
    glyph: "♍\uFE0E",
    dates: "Aug 23 – Sep 22",
    element: "Prithvi · Earth",
    modality: "Mutable (Dwiswabhava)",
    rulingPlanet: "Mercury (Budha)",
    symbol: "The Maiden",
    keywords: ["Precision", "Order", "Service"],
    luckyColor: "Sage Olive",
    luckyNumber: "5",
    scores: { love: 79, career: 91, vitality: 87 },
    reading:
      "Organizing finances or long-pending paperwork brings instant relief. Keep evening routines light and unhurried.",
  },
  {
    id: "libra",
    slug: "libra",
    name: "Libra",
    vedic: "Tula",
    glyph: "♎\uFE0E",
    dates: "Sep 23 – Oct 22",
    element: "Vayu · Air",
    modality: "Cardinal (Chara)",
    rulingPlanet: "Venus (Shukra)",
    symbol: "The Scales",
    keywords: ["Balance", "Diplomacy", "Grace"],
    luckyColor: "Rose Quartz",
    luckyNumber: "6",
    scores: { love: 93, career: 83, vitality: 84 },
    reading:
      "Balanced diplomacy resolves a lingering misunderstanding. Creative collaborations thrive under Venusian grace.",
  },
  {
    id: "scorpio",
    slug: "scorpio",
    name: "Scorpio",
    vedic: "Vrishchika",
    glyph: "♏\uFE0E",
    dates: "Oct 23 – Nov 21",
    element: "Jala · Water",
    modality: "Fixed (Sthira)",
    rulingPlanet: "Mars (Mangala)",
    symbol: "The Scorpion",
    keywords: ["Depth", "Resolve", "Renewal"],
    luckyColor: "Deep Terracotta",
    luckyNumber: "9",
    scores: { love: 85, career: 88, vitality: 86 },
    reading:
      "Deep research and quiet strategy outperform loud announcements today. Protect your energy around noisy debates.",
  },
  {
    id: "sagittarius",
    slug: "sagittarius",
    name: "Sagittarius",
    vedic: "Dhanu",
    glyph: "♐\uFE0E",
    dates: "Nov 22 – Dec 21",
    element: "Agni · Fire",
    modality: "Mutable (Dwiswabhava)",
    rulingPlanet: "Jupiter (Guru)",
    symbol: "The Archer",
    keywords: ["Wisdom", "Expansion", "Optimism"],
    luckyColor: "Turmeric Yellow",
    luckyNumber: "3",
    scores: { love: 87, career: 90, vitality: 89 },
    reading:
      "Learning, teaching, and long-range travel planning receive Jupiter's blessing. Stay open to wise counsel.",
  },
  {
    id: "capricorn",
    slug: "capricorn",
    name: "Capricorn",
    vedic: "Makara",
    glyph: "♑\uFE0E",
    dates: "Dec 22 – Jan 19",
    element: "Prithvi · Earth",
    modality: "Cardinal (Chara)",
    rulingPlanet: "Saturn (Shani)",
    symbol: "The Sea-Goat",
    keywords: ["Discipline", "Endurance", "Integrity"],
    luckyColor: "Slate Indigo",
    luckyNumber: "8",
    scores: { love: 78, career: 93, vitality: 85 },
    reading:
      "Patient discipline turns a complex goal into measurable progress. Elders or senior colleagues offer steady backing.",
  },
  {
    id: "aquarius",
    slug: "aquarius",
    name: "Aquarius",
    vedic: "Kumbha",
    glyph: "♒\uFE0E",
    dates: "Jan 20 – Feb 18",
    element: "Vayu · Air",
    modality: "Fixed (Sthira)",
    rulingPlanet: "Saturn (Shani)",
    symbol: "The Water-Bearer",
    keywords: ["Vision", "Community", "Originality"],
    luckyColor: "Sapphire Blue",
    luckyNumber: "8",
    scores: { love: 82, career: 89, vitality: 86 },
    reading:
      "Fresh ideas spark meaningful community connections. Channel unconventional insight into one practical step.",
  },
  {
    id: "pisces",
    slug: "pisces",
    name: "Pisces",
    vedic: "Meena",
    glyph: "♓\uFE0E",
    dates: "Feb 19 – Mar 20",
    element: "Jala · Water",
    modality: "Mutable (Dwiswabhava)",
    rulingPlanet: "Jupiter (Guru)",
    symbol: "The Two Fish",
    keywords: ["Compassion", "Reflection", "Creativity"],
    luckyColor: "Soft Amber",
    luckyNumber: "3",
    scores: { love: 91, career: 81, vitality: 84 },
    reading:
      "Gentle compassion and artistic flow guide your afternoon. Evening meditation brings crystal-clear perspective.",
  },
];

export function isZodiacSlug(value: string | undefined): value is ZodiacSlug {
  if (!value) return false;
  return ZODIAC_SIGNS.some((s) => s.slug === value.toLowerCase());
}

export function getSignBySlug(slug: string | undefined): ZodiacSignInfo | null {
  if (!slug) return null;
  const normalized = slug.toLowerCase();
  return ZODIAC_SIGNS.find((s) => s.slug === normalized) ?? null;
}
