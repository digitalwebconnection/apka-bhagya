import type {
  BusinessMatchInput,
  PartnerInput,
} from "../types/partner";
import type {
  BusinessMatchResult,
  PartnerSummary,
  PartnershipRoles,
} from "../types/result";

/**
 * Placeholder result builder. Replace `buildResult` with an API call
 * (e.g. POST /api/business-match) returning a `BusinessMatchResult`.
 * Scores below mirror the reference design.
 */

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function summarise(p: PartnerInput): PartnerSummary {
  const seed = hash(`${p.name}${p.birthDate}${p.birthTime}`);
  const d = new Date(`${p.birthDate}T00:00:00`);
  const birthLabel = Number.isNaN(d.getTime())
    ? p.birthDate
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return {
    name: p.name.trim(),
    gender: p.gender,
    birthLabel: `${birthLabel}, ${p.birthTime}`,
    placeLabel: p.place?.displayName ?? "",
    lagna: SIGNS[seed % 12],
    moon: SIGNS[(seed >> 3) % 12],
    mercury: SIGNS[(seed >> 6) % 12],
  };
}

const VISION_SIGNS = new Set(["Aries", "Leo", "Sagittarius", "Gemini", "Libra", "Aquarius"]);

function deriveRoles(p1: PartnerSummary, p2: PartnerSummary): PartnershipRoles {
  const visionScore = (p: PartnerSummary) =>
    (VISION_SIGNS.has(p.lagna) ? 2 : 0) +
    (VISION_SIGNS.has(p.moon) ? 2 : 0) +
    (VISION_SIGNS.has(p.mercury) ? 1 : 0);

  const p1Vision = visionScore(p1) >= visionScore(p2);
  const visionPartner = p1Vision ? p1 : p2;
  const execPartner = p1Vision ? p2 : p1;

  return {
    visionLeader: p1Vision ? "partner1" : "partner2",
    visionReason: `${visionPartner.lagna} Lagna & ${visionPartner.moon} Moon favor big-picture strategy, brand direction, and long-term opportunities.`,
    executionLeader: p1Vision ? "partner2" : "partner1",
    executionReason: `${execPartner.mercury} Mercury & ${execPartner.lagna} Lagna bring grounded operational discipline, structured processes, and reliable delivery.`,
  };
}

export function buildResult(input: BusinessMatchInput): BusinessMatchResult {
  const partner1 = summarise(input.partner1);
  const partner2 = summarise(input.partner2);
  return {
    partner1,
    partner2,
    overall: 80.7,
    verdict: "Strong Co-founder Fit",
    verdictTone: "strong",
    roles: deriveRoles(partner1, partner2),
    pillars: [
      { id: "trust", title: "Trust, Ethics & Reliability", score: 83, note: "Shared values and dependable follow-through." },
      { id: "growth", title: "Business Growth & Wealth", score: 76, note: "Healthy potential for revenue and expansion." },
      { id: "strategy", title: "Strategy & Communication", score: 89, note: "Ideas flow clearly and decisions come quickly." },
      { id: "execution", title: "Execution & Conflict Balance", score: 76, note: "Good delivery rhythm with manageable friction." },
    ],
    strengths: [
      { id: "s1", title: "Complementary working styles", description: "One partner drives vision while the other grounds it in practical steps." },
      { id: "s2", title: "Excellent communication", description: "Mercury alignment supports honest, frequent and productive discussions." },
      { id: "s3", title: "High mutual trust", description: "Moon placements suggest emotional reliability during hard phases." },
      { id: "s4", title: "Strong growth potential", description: "Charts support steady, compounding wealth creation over time." },
    ],
    watchouts: [
      { id: "w1", title: "Define roles in writing", description: "Clear ownership of decisions avoids overlap and silent resentment." },
      { id: "w2", title: "Agree on financial guardrails", description: "Set spending limits, salary rules and reinvestment policy early." },
      { id: "w3", title: "Schedule regular reviews", description: "Monthly check-ins keep small disagreements from compounding." },
      { id: "w4", title: "Put exit terms in the agreement", description: "Vesting, buy-out and dispute clauses protect the friendship and the business." },
    ],
  };
}
