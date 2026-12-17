import type { AnalyseCard, HowItWorksStep } from "../types/relocation";

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Enter Details",
    description:
      "Share your birth date, time, place, and gender, plus your planned destination if you have one in mind.",
    icon: "form",
  },
  {
    step: 2,
    title: "Planets & Directions Analysed",
    description:
      "We evaluate your Lagna, Moon, Mercury, 4th/9th/10th houses, and Vedic astrocartography lines for the move.",
    icon: "planets",
  },
  {
    step: 3,
    title: "Get Your Score",
    description:
      "Receive your Relocation Score with favourable directions, a Dasha-based moving window, and key watchouts.",
    icon: "report",
  },
];

export const ANALYSE_CARDS: AnalyseCard[] = [
  {
    id: "career",
    title: "Career & Wealth Growth",
    tag: "10th & 11th House · Jupiter",
    description:
      "Checks how the new city amplifies your professional momentum, income expansion, and leadership visibility.",
    icon: "career",
  },
  {
    id: "home",
    title: "Home & Peace",
    tag: "4th House · Moon & Venus",
    description:
      "Evaluates domestic comfort, property stability, and emotional rootedness in the new environment.",
    icon: "home",
  },
  {
    id: "relationship",
    title: "Relationship Harmony",
    tag: "7th House · Venus & Mercury",
    description:
      "Measures how social connections, communication, and personal harmony flourish after relocating.",
    icon: "relationship",
  },
  {
    id: "health",
    title: "Health & Stability",
    tag: "Lagna & 6th House · Sun",
    description:
      "Assesses vitality, climate adaptability, stress resilience, and daily rhythm balance.",
    icon: "health",
  },
];
