import type { AnalyseCard, HowItWorksStep } from "../types/partner";

export const HERO_BADGE = "Co-founder Compatibility";
export const HERO_SUBTEXT =
  "Starting a business together? Compare both partners' birth charts to see trust, growth, communication and conflict balance before you commit.";

export const HERO_STATS = [
  { value: "4", label: "Core Pillars" },
  { value: "9", label: "Planets Read" },
  { value: "Free", label: "Instant Report" },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    icon: "form",
    title: "Enter Partner Details",
    description:
      "Add name, birth date, time, place and gender for both business partners.",
  },
  {
    step: 2,
    icon: "planets",
    title: "Planets Are Analysed",
    description:
      "Lagna, Moon and Mercury positions of both charts are compared across business houses.",
  },
  {
    step: 3,
    icon: "report",
    title: "Get Your Report",
    description:
      "Receive a co-founder score, pillar breakdown, strengths and governance guardrails.",
  },
];

export const ANALYSE_CARDS: AnalyseCard[] = [
  {
    id: "trust",
    icon: "trust",
    title: "Trust & Ethics",
    description:
      "How reliable, honest and aligned both partners are on values and commitments.",
  },
  {
    id: "growth",
    icon: "growth",
    title: "Business Growth & Wealth",
    description:
      "Combined potential for revenue, expansion and long-term wealth creation.",
  },
  {
    id: "strategy",
    icon: "strategy",
    title: "Strategy & Communication",
    description:
      "How well you plan, decide and talk through ideas as a founding team.",
  },
  {
    id: "execution",
    icon: "execution",
    title: "Execution & Conflict Balance",
    description:
      "Ability to deliver consistently and resolve disagreements constructively.",
  },
];
