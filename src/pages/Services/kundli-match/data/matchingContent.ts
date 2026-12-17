export const HERO_BADGE = "Ashtakoota Guna Milan · 36 Guna";

export const HERO_SUBTEXT =
  "Check marriage compatibility using traditional Vedic astrology and Ashtakoota Guna Milan. Compare both birth charts for emotional harmony, Manglik balance, and lifelong alignment.";

export interface TrustStatItem {
  value: string;
  label: string;
}

export const HERO_TRUST_STATS: TrustStatItem[] = [
  { value: "36 Guna", label: "Compatibility Score" },
  { value: "8 Koota", label: "Vedic Analysis" },
  { value: "Manglik", label: "Dosha Check" },
];

export interface FloatingGlassCardItem {
  id: string;
  label: string;
  value: string;
  tone: "gold" | "emerald" | "amber";
}

export const FLOATING_GLASS_CARDS: FloatingGlassCardItem[] = [
  { id: "guna", label: "Guna Score", value: "28 / 36", tone: "gold" },
  { id: "manglik", label: "Manglik", value: "No", tone: "emerald" },
  { id: "nadi", label: "Nadi", value: "Match", tone: "amber" },
];

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: "01",
    title: "Enter Both Birth Details",
    description:
      "Provide full name, birth date, birth time (or mark as unknown), and birth city for both partners.",
  },
  {
    step: "02",
    title: "Compute 8 Kootas & 36 Gunas",
    description:
      "Moon Nakshatra and Rashi placements are evaluated across Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, and Nadi.",
  },
  {
    step: "03",
    title: "Review Manglik & Compatibility",
    description:
      "Check Manglik Dosha balance, Nadi harmony, and overall marriage readiness in a clear Vedic report.",
  },
];
