export type DashaSystem = "vimshottari" | "yogini" | "char";

export interface DashaLordGuide {
  lord: string;
  sanskritTitle: string;
  glyph: string;
  colorLight: string;
  colorDark: string;
  tagline: string;
  overview: string;
  focusAreas: string[];
  mindfulNote: string;
}

export interface DashaSystemMeta {
  label: string;
  cycleYears: number;
  basis: string;
  description: string;
}

export const DASHA_SYSTEM_META: Record<DashaSystem, DashaSystemMeta> = {
  vimshottari: {
    label: "Vimshottari",
    cycleYears: 120,
    basis: "Moon Nakshatra",
    description:
      "Your 120-year planetary timeline showing each major life chapter and its active sub-periods.",
  },
  yogini: {
    label: "Yogini",
    cycleYears: 36,
    basis: "8 Yogini Shaktis",
    description:
      "A 36-year cyclical rhythm of eight Yoginis highlighting emotional tides and shorter turning points.",
  },
  char: {
    label: "Char",
    cycleYears: 120,
    basis: "Jaimini Rashis",
    description:
      "Sign-based Jaimini periods tracking external milestones and house activation across your chart.",
  },
};

export const VIMSHOTTARI_GUIDES: Record<string, DashaLordGuide> = {
  Sun: {
    lord: "Sun",
    sanskritTitle: "Surya Mahadasha",
    glyph: "☉",
    colorLight: "#B45309",
    colorDark: "#F59E0B",
    tagline: "Vitality, authority & visible purpose",
    overview:
      "Highlights leadership, self-respect, and stepping into clearer responsibility. Recognition grows through steady integrity and confident initiative.",
    focusAreas: ["Leadership", "Vitality", "Recognition"],
    mindfulNote: "Balance strong ambition with humility and physical rest.",
  },
  Moon: {
    lord: "Moon",
    sanskritTitle: "Chandra Mahadasha",
    glyph: "☽",
    colorLight: "#475569",
    colorDark: "#CBD5E1",
    tagline: "Emotional flow, home & intuition",
    overview:
      "Brings family bonds, domestic peace, and emotional sensitivity into focus. Supports nurturing relationships and creative imagination.",
    focusAreas: ["Home & Family", "Intuition", "Creativity"],
    mindfulNote: "Protect calm sleep and steady daily routines.",
  },
  Mars: {
    lord: "Mars",
    sanskritTitle: "Mangala Mahadasha",
    glyph: "♂",
    colorLight: "#B91C1C",
    colorDark: "#F87171",
    tagline: "Courage, initiative & decisive action",
    overview:
      "Energizes willpower, physical stamina, and bold problem-solving. Stalled efforts pick up speed when channeled into focused execution.",
    focusAreas: ["Courage", "Assets", "Execution"],
    mindfulNote: "Channel intensity into action rather than impatience.",
  },
  Rahu: {
    lord: "Rahu",
    sanskritTitle: "Rahu Mahadasha",
    glyph: "☊",
    colorLight: "#4338CA",
    colorDark: "#818CF8",
    tagline: "Ambition, breakthroughs & new horizons",
    overview:
      "Opens unconventional paths, cross-cultural reach, and rapid reinvention. Encourages growth beyond familiar routines into emerging fields.",
    focusAreas: ["Reinvention", "Foreign Ties", "Ambition"],
    mindfulNote: "Verify details carefully before chasing sudden promises.",
  },
  Jupiter: {
    lord: "Jupiter",
    sanskritTitle: "Guru Mahadasha",
    glyph: "♃",
    colorLight: "#7C4D2B",
    colorDark: "#FACC15",
    tagline: "Wisdom, mentorship & steady expansion",
    overview:
      "Expands perspective through higher learning, wise counsel, and purposeful growth. Favors long-term foundations in ethics, family, and prosperity.",
    focusAreas: ["Wisdom", "Mentorship", "Prosperity"],
    mindfulNote: "Pair optimism with practical follow-through.",
  },
  Saturn: {
    lord: "Saturn",
    sanskritTitle: "Shani Mahadasha",
    glyph: "♄",
    colorLight: "#1E40AF",
    colorDark: "#60A5FA",
    tagline: "Discipline, mastery & lasting structure",
    overview:
      "Rewards patient craftsmanship, accountability, and realistic planning. Consistent effort during this era builds durable security and respect.",
    focusAreas: ["Mastery", "Responsibility", "Longevity"],
    mindfulNote: "Stay steady through slow stretches—results are built to last.",
  },
  Mercury: {
    lord: "Mercury",
    sanskritTitle: "Budha Mahadasha",
    glyph: "☿",
    colorLight: "#047857",
    colorDark: "#34D399",
    tagline: "Intellect, commerce & clear expression",
    overview:
      "Sharpens analytical thinking, communication, trade, and skill acquisition. Collaborative networks and well-structured ideas thrive.",
    focusAreas: ["Communication", "Commerce", "Learning"],
    mindfulNote: "Prioritize deep focus over juggling too many threads at once.",
  },
  Ketu: {
    lord: "Ketu",
    sanskritTitle: "Ketu Mahadasha",
    glyph: "☋",
    colorLight: "#6D28D9",
    colorDark: "#C084FC",
    tagline: "Insight, clarity & inner freedom",
    overview:
      "Turns attention inward to distill what truly matters from noise. Sharpens intuition, specialized research, and release of outdated habits.",
    focusAreas: ["Inner Clarity", "Research", "Detachment"],
    mindfulNote: "Stay grounded in daily commitments alongside inner reflection.",
  },
  Venus: {
    lord: "Venus",
    sanskritTitle: "Shukra Mahadasha",
    glyph: "♀",
    colorLight: "#BE185D",
    colorDark: "#F472B6",
    tagline: "Harmony, creativity & partnership",
    overview:
      "Elevates relationships, artistic taste, diplomacy, and material comfort. Warm social ties and creative collaboration flourish naturally.",
    focusAreas: ["Relationships", "Creativity", "Comfort"],
    mindfulNote: "Enjoy ease mindfully without avoiding honest conversations.",
  },
};

export const YOGINI_GUIDES: Record<string, DashaLordGuide> = {
  Mangala: {
    lord: "Mangala",
    sanskritTitle: "Mangala Yogini (Moon)",
    glyph: "☽",
    colorLight: "#475569",
    colorDark: "#CBD5E1",
    tagline: "Calm beginnings & inner steadiness",
    overview:
      "A gentle opening cycle linked to the Moon that nurtures peace of mind, supportive alliances, and fresh domestic harmony.",
    focusAreas: ["Fresh Starts", "Peace", "Goodwill"],
    mindfulNote: "Set clear intentions during this brief 1-year window.",
  },
  Pingala: {
    lord: "Pingala",
    sanskritTitle: "Pingala Yogini (Sun)",
    glyph: "☉",
    colorLight: "#B45309",
    colorDark: "#F59E0B",
    tagline: "Spark, confidence & brisk momentum",
    overview:
      "Ruled by the Sun, Pingala accelerates drive and desire for visible achievement while sharpening personal boundaries.",
    focusAreas: ["Confidence", "Drive", "Visibility"],
    mindfulNote: "Keep communication measured when intensity runs high.",
  },
  Dhanya: {
    lord: "Dhanya",
    sanskritTitle: "Dhanya Yogini (Jupiter)",
    glyph: "♃",
    colorLight: "#7C4D2B",
    colorDark: "#FACC15",
    tagline: "Abundance, learning & goodwill",
    overview:
      "Associated with Jupiter, Dhanya brings financial ease, supportive mentors, and uplifting educational or spiritual momentum.",
    focusAreas: ["Prosperity", "Wisdom", "Support"],
    mindfulNote: "Invest gains thoughtfully for long-term stability.",
  },
  Bhramari: {
    lord: "Bhramari",
    sanskritTitle: "Bhramari Yogini (Mars)",
    glyph: "♂",
    colorLight: "#B91C1C",
    colorDark: "#F87171",
    tagline: "Movement, travel & adaptability",
    overview:
      "Linked with Mars, Bhramari stirs travel, relocation, and shifts in routine that reward quick adaptability.",
    focusAreas: ["Travel", "Agility", "Courage"],
    mindfulNote: "Pause before reacting to sudden schedule changes.",
  },
  Bhadrika: {
    lord: "Bhadrika",
    sanskritTitle: "Bhadrika Yogini (Mercury)",
    glyph: "☿",
    colorLight: "#047857",
    colorDark: "#34D399",
    tagline: "Skill, alliances & constructive progress",
    overview:
      "Governed by Mercury, Bhadrika favors friendships, intellectual refinement, clear agreements, and steady career progress.",
    focusAreas: ["Alliances", "Skillcraft", "Clarity"],
    mindfulNote: "Verify key agreements and commitments in writing.",
  },
  Ulka: {
    lord: "Ulka",
    sanskritTitle: "Ulka Yogini (Saturn)",
    glyph: "♄",
    colorLight: "#1E40AF",
    colorDark: "#60A5FA",
    tagline: "Resilience, duty & simplification",
    overview:
      "Associated with Saturn, Ulka highlights core responsibilities and prunes away commitments that lack real substance.",
    focusAreas: ["Duty", "Endurance", "Focus"],
    mindfulNote: "Protect physical rest and avoid unnecessary obligations.",
  },
  Siddha: {
    lord: "Siddha",
    sanskritTitle: "Siddha Yogini (Venus)",
    glyph: "♀",
    colorLight: "#BE185D",
    colorDark: "#F472B6",
    tagline: "Fulfillment, grace & creative reward",
    overview:
      "Linked to Venus, Siddha supports milestone accomplishments, harmonious partnerships, and creative fulfillment.",
    focusAreas: ["Fulfillment", "Harmony", "Craft"],
    mindfulNote: "Share credit generously and celebrate steady progress.",
  },
  Sankata: {
    lord: "Sankata",
    sanskritTitle: "Sankata Yogini (Rahu)",
    glyph: "☊",
    colorLight: "#4338CA",
    colorDark: "#818CF8",
    tagline: "Crossroads & deep renewal",
    overview:
      "Associated with Rahu, Sankata marks pivotal transitions that reshape priorities and strengthen self-reliance.",
    focusAreas: ["Transition", "Self-Reliance", "Renewal"],
    mindfulNote: "Stay grounded through ambiguity and seek trusted counsel.",
  },
};

const CHAR_SIGN_META: Record<
  string,
  { element: string; glyph: string; light: string; dark: string; theme: string }
> = {
  Mesha: { element: "Fire", glyph: "♈", light: "#B91C1C", dark: "#F87171", theme: "Bold beginnings & independent action" },
  Vrishabha: { element: "Earth", glyph: "♉", light: "#047857", dark: "#34D399", theme: "Resource consolidation & stability" },
  Mithuna: { element: "Air", glyph: "♊", light: "#0369A1", dark: "#38BDF8", theme: "Learning, writing & networks" },
  Karka: { element: "Water", glyph: "♋", light: "#475569", dark: "#CBD5E1", theme: "Home foundations & emotional care" },
  Simha: { element: "Fire", glyph: "♌", light: "#B45309", dark: "#F59E0B", theme: "Leadership & creative authority" },
  Kanya: { element: "Earth", glyph: "♍", light: "#047857", dark: "#34D399", theme: "Precision, health & service" },
  Tula: { element: "Air", glyph: "♎", light: "#BE185D", dark: "#F472B6", theme: "Partnerships, contracts & balance" },
  Vrishchika: { element: "Water", glyph: "♏", light: "#6D28D9", dark: "#C084FC", theme: "Research, resilience & transformation" },
  Dhanu: { element: "Fire", glyph: "♐", light: "#7C4D2B", dark: "#FACC15", theme: "Purpose, higher study & travel" },
  Makara: { element: "Earth", glyph: "♑", light: "#1E40AF", dark: "#60A5FA", theme: "Career structure & tangible milestones" },
  Kumbha: { element: "Air", glyph: "♒", light: "#4338CA", dark: "#818CF8", theme: "Community, systems & aspirations" },
  Meena: { element: "Water", glyph: "♓", light: "#6D28D9", dark: "#A78BFA", theme: "Contemplation, synthesis & release" },
};

export const CHAR_GUIDES: Record<string, DashaLordGuide> = Object.fromEntries(
  Object.entries(CHAR_SIGN_META).map(([sign, meta]) => [
    sign,
    {
      lord: sign,
      sanskritTitle: `${sign} Rashi Dasha`,
      glyph: meta.glyph,
      colorLight: meta.light,
      colorDark: meta.dark,
      tagline: meta.theme,
      overview: `Activates the house occupied by ${sign} in your birth chart, emphasizing ${meta.theme.toLowerCase()}.`,
      focusAreas: [meta.element, "House Activation", "Milestones"],
      mindfulNote: "Notice planets placed in or aspecting this sign for timing clues.",
    },
  ]),
);

export function getDashaLordGuide(
  system: DashaSystem,
  lord: string,
): DashaLordGuide {
  const map =
    system === "vimshottari"
      ? VIMSHOTTARI_GUIDES
      : system === "yogini"
        ? YOGINI_GUIDES
        : CHAR_GUIDES;

  const found = map[lord];
  if (found) return found;

  return {
    lord,
    sanskritTitle: `${lord} Period`,
    glyph: "✦",
    colorLight: "#7C4D2B",
    colorDark: "#FACC15",
    tagline: "Planetary cycle & sub-period progression",
    overview: `${lord} sets the tone of this chapter, shaping where your attention, effort, and growth naturally gravitate.`,
    focusAreas: ["Timing", "Growth", "Focus"],
    mindfulNote: "Check the active sub-period to see finer day-to-day shifts.",
  };
}
