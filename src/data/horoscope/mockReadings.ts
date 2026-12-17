import { ZODIAC_SIGNS, type ZodiacSlug } from "./signs";

export type HoroscopePeriod = "today" | "tomorrow" | "monthly" | "yearly";

export interface AreaReading {
  score: number;
  summary: string;
  details: string;
}

export interface MonthlyWeek {
  week: string;
  theme: string;
  guidance: string;
}

export interface YearlyQuarter {
  quarter: string;
  theme: string;
  focus: string;
}

export interface LuckyFacts {
  colour: string;
  colourHex: string;
  number: string;
  mood: string;
  direction: string;
  compatibleSign: string;
}

export interface PeriodContent {
  overview: string;
  scores: {
    love: number;
    career: number;
    health: number;
    finance: number;
  };
  areas: {
    love: AreaReading;
    finance: AreaReading;
    career: AreaReading;
    health: AreaReading;
  };
  lucky: LuckyFacts;
  weeks?: MonthlyWeek[];
  quarters?: YearlyQuarter[];
  bestMonths?: string[];
  carefulMonths?: string[];
}

const COLOUR_HEX_MAP: Record<string, string> = {
  "Warm Saffron": "#F59E0B",
  "Ivory Gold": "#FDE68A",
  "Emerald Mint": "#10B981",
  "Pearl White": "#F8FAFC",
  "Bright Gold": "#FACC15",
  "Sage Olive": "#84CC16",
  "Rose Quartz": "#FB7185",
  "Deep Terracotta": "#EA580C",
  "Turmeric Yellow": "#EAB308",
  "Slate Indigo": "#6366F1",
  "Sapphire Blue": "#3B82F6",
  "Soft Amber": "#FBBF24",
};

const DIRECTIONS = [
  "East",
  "South-East",
  "North",
  "North-West",
  "East",
  "North-East",
  "West",
  "South",
  "North-East",
  "South",
  "West",
  "North",
];

const MOODS = [
  "Focused & Grounded",
  "Calm & Steady",
  "Curious & Alert",
  "Reflective & Warm",
  "Confident & Open",
  "Organized & Clear",
  "Balanced & Gracious",
  "Quietly Determined",
  "Optimistic & Broad",
  "Disciplined & Patient",
  "Inventive & Social",
  "Gentle & Creative",
];

const COMPATIBLE_SIGNS: Record<ZodiacSlug, string> = {
  aries: "Leo & Sagittarius",
  taurus: "Virgo & Capricorn",
  gemini: "Libra & Aquarius",
  cancer: "Scorpio & Pisces",
  leo: "Aries & Sagittarius",
  virgo: "Taurus & Capricorn",
  libra: "Gemini & Aquarius",
  scorpio: "Cancer & Pisces",
  sagittarius: "Aries & Leo",
  capricorn: "Taurus & Virgo",
  aquarius: "Gemini & Libra",
  pisces: "Cancer & Scorpio",
};

const BEST_CAREFUL_MONTHS: Record<
  ZodiacSlug,
  { best: string[]; careful: string[] }
> = {
  aries: { best: ["April", "August", "December"], careful: ["June", "October"] },
  taurus: { best: ["May", "September", "January"], careful: ["July", "November"] },
  gemini: { best: ["June", "October", "February"], careful: ["August", "December"] },
  cancer: { best: ["July", "November", "March"], careful: ["September", "January"] },
  leo: { best: ["August", "December", "April"], careful: ["October", "February"] },
  virgo: { best: ["September", "January", "May"], careful: ["November", "March"] },
  libra: { best: ["October", "February", "June"], careful: ["December", "April"] },
  scorpio: { best: ["November", "March", "July"], careful: ["January", "May"] },
  sagittarius: { best: ["December", "April", "August"], careful: ["February", "June"] },
  capricorn: { best: ["January", "May", "September"], careful: ["March", "July"] },
  aquarius: { best: ["February", "June", "October"], careful: ["April", "August"] },
  pisces: { best: ["March", "July", "November"], careful: ["May", "September"] },
};

export function buildMockPeriodContent(
  slug: ZodiacSlug,
  period: HoroscopePeriod,
): PeriodContent {
  const index = ZODIAC_SIGNS.findIndex((s) => s.slug === slug);
  const sign = ZODIAC_SIGNS[index] ?? ZODIAC_SIGNS[0];
  const shift = period === "today" ? 0 : period === "tomorrow" ? 2 : period === "monthly" ? 4 : 6;
  const clamp = (n: number) => Math.min(96, Math.max(68, n));

  const loveScore = clamp(sign.scores.love + (shift % 5) - 2);
  const careerScore = clamp(sign.scores.career - (shift % 4) + 1);
  const healthScore = clamp(sign.scores.vitality + (shift % 3) - 1);
  const financeScore = clamp(Math.round((careerScore + sign.scores.vitality) / 2) - 2);

  const colour = sign.luckyColor;
  const colourHex = COLOUR_HEX_MAP[colour] ?? "#FACC15";
  const numVal = String(((Number(sign.luckyNumber) + shift - 1) % 9) + 1);

  const overviewByPeriod: Record<HoroscopePeriod, string> = {
    today: `${sign.reading} Today's lunar transit highlights ${sign.keywords[0].toLowerCase()} and ${sign.keywords[1].toLowerCase()}, helping you prioritize what truly matters. Keep conversations measured and avoid overcommitting your evening hours.`,
    tomorrow: `Tomorrow invites ${sign.name} (${sign.vedic}) natives to build calmly on today's groundwork. A constructive conversation around midday opens a practical path forward, while steady pacing protects your energy through the evening.`,
    monthly: `This month encourages ${sign.name} (${sign.vedic}) to balance ambition with thoughtful reflection under ${sign.rulingPlanet}'s influence. Steady routines in the first half create room for meaningful relationship and career milestones in the second half.`,
    yearly: `This year marks a period of grounded growth for ${sign.name} (${sign.vedic}), guided by ${sign.rulingPlanet} and ${sign.element}. Patient consistency across work, relationships, and health rewards long-term planning over rushed decisions.`,
  };

  const areas = {
    love: {
      score: loveScore,
      summary:
        period === "today"
          ? `Warm, unhurried listening deepens trust with loved ones today. Small gestures carry more weight than grand promises.`
          : `Emotional honesty and steady presence strengthen bonds across this ${period} cycle. Give close relationships unhurried time.`,
      details: `Under ${sign.rulingPlanet}'s steady influence, ${sign.name} thrives when expectations are spoken gently. If you are partnered, align on shared household or weekend plans before making assumptions. If single, meaningful rapport grows naturally through shared interests rather than rushed impressions.`,
    },
    finance: {
      score: financeScore,
      summary:
        period === "today"
          ? `Review recurring expenses before approving any impulse purchase today. Practical budgeting brings peace of mind.`
          : `Measured financial planning favors long-term stability during this ${period} window. Prioritize clear documentation over speculative shortcuts.`,
      details: `Earth and transit harmonies support reviewing savings goals, pending invoices, or family budgets. Avoid lending or borrowing on vague timelines; instead, put clear dates and figures in writing so every party feels respected.`,
    },
    career: {
      score: careerScore,
      summary:
        period === "today"
          ? `Focused execution on one priority task outperforms multitasking today. Mentors or peers notice your reliability.`
          : `Consistent follow-through and clear communication define your ${period} career momentum. Lean into ${sign.keywords[0].toLowerCase()}.`,
      details: `Your ${sign.modality.split(" ")[0].toLowerCase()} nature helps you navigate shifting workplace priorities cleanly. Prepare concise notes before key meetings, document decisions, and leave buffer time between back-to-back commitments.`,
    },
    health: {
      score: healthScore,
      summary:
        period === "today"
          ? `Gentle hydration, regular meals, and an early screen-free wind-down keep your vitality steady.`
          : `Consistent sleep rhythms and moderate movement sustain your ${period} well-being. Listen early to signs of fatigue.`,
      details: `Balancing ${sign.element} energy starts with simple daily anchors: a calm morning stretch, mindful breathing between tasks, and lighter evening meals. Consistency matters far more than intensity.`,
    },
  };

  const base: PeriodContent = {
    overview: overviewByPeriod[period],
    scores: {
      love: loveScore,
      career: careerScore,
      health: healthScore,
      finance: financeScore,
    },
    areas,
    lucky: {
      colour,
      colourHex,
      number: numVal,
      mood: MOODS[(index + shift) % MOODS.length],
      direction: DIRECTIONS[(index + shift) % DIRECTIONS.length],
      compatibleSign: COMPATIBLE_SIGNS[slug],
    },
  };

  if (period === "monthly") {
    base.weeks = [
      {
        week: "Week 1",
        theme: "Grounding & Priorities",
        guidance: `Clear pending tasks and set realistic weekly boundaries for ${sign.name}.`,
      },
      {
        week: "Week 2",
        theme: "Dialogue & Momentum",
        guidance: "Productive discussions with colleagues or family open smoother collaboration.",
      },
      {
        week: "Week 3",
        theme: "Financial & Home Balance",
        guidance: "Review budgets, home comforts, and mid-month commitments without rushing.",
      },
      {
        week: "Week 4",
        theme: "Reflection & Renewal",
        guidance: "Consolidate wins, rest well, and prepare calmly for next month's goals.",
      },
    ];
  }

  if (period === "yearly") {
    const { best, careful } = BEST_CAREFUL_MONTHS[slug];
    base.quarters = [
      {
        quarter: "Q1 (Jan – Mar)",
        theme: "Foundation & Clarity",
        focus: "Refine daily routines, skill-building, and long-term financial structure.",
      },
      {
        quarter: "Q2 (Apr – Jun)",
        theme: "Expansion & Relationships",
        focus: "Collaborative projects and family milestones gain warm momentum.",
      },
      {
        quarter: "Q3 (Jul – Sep)",
        theme: "Discipline & Calibration",
        focus: "Pace yourself, double-check contracts, and protect physical vitality.",
      },
      {
        quarter: "Q4 (Oct – Dec)",
        theme: "Harvest & Recognition",
        focus: "Consistent effort earlier in the year brings steadier rewards and clarity.",
      },
    ];
    base.bestMonths = best;
    base.carefulMonths = careful;
  }

  return base;
}
