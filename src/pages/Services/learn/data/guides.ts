import type { LearnGuide } from "../types/learn";

export const LEARN_GUIDES: LearnGuide[] = [
  {
    slug: "lagna-ascendant",
    title: "Understanding Lagna (Ascendant)",
    category: "Foundations",
    readTime: "4 min read",
    summary:
      "Why your rising sign sets the entire 12-house framework of your Janma Kundli.",
    highlights: [
      "Determines the 1st house and all subsequent house lords",
      "Changes roughly every 2 hours based on exact birth time & place",
      "Shapes your physical vitality, temperament, and life direction",
    ],
    body: [
      "In Vedic astrology (Jyotish), the Lagna—or Ascendant—is the zodiac sign rising on the eastern horizon at the exact moment and location of your birth.",
      "While your Sun sign reflects soul vitality and your Moon sign reflects emotional mind, the Lagna anchors your 12 Bhavas (houses) and decides which planets act as functional benefics or malefics in your chart.",
    ],
  },
  {
    slug: "twelve-houses-bhavas",
    title: "The 12 Houses (Bhavas) Explained",
    category: "Charts & Houses",
    readTime: "6 min read",
    summary:
      "A clear map of how Kendra, Trikona, and Dusthana houses govern career, home, and relationships.",
    highlights: [
      "1st, 4th, 7th, 10th are Kendra (pillar) houses of action",
      "1st, 5th, 9th are Trikona (trine) houses of grace and dharma",
      "2nd & 11th govern wealth, speech, and long-term gains",
    ],
    body: [
      "Every Janma Kundli divides life into twelve houses, each representing distinct areas such as self, wealth, home, creativity, partnership, and career.",
      "Planets placed in Kendra (1, 4, 7, 10) and Trikona (1, 5, 9) houses generally express their results with clarity and momentum, especially during their Mahadasha or Antardasha.",
    ],
  },
  {
    slug: "vimshottari-dasha-basics",
    title: "Vimshottari Dasha & Planetary Timing",
    category: "Timing & Transits",
    readTime: "5 min read",
    summary:
      "How the 120-year planetary cycle activates specific promises in your birth chart.",
    highlights: [
      "Calculated from your Moon's exact Nakshatra degree at birth",
      "Mahadasha sets the multi-year theme; Antardasha refines the season",
      "Transits (Gochar) trigger events promised by the running Dasha",
    ],
    body: [
      "A birth chart shows potential, while Vimshottari Dasha reveals when that potential ripens. Each of the nine Grahas rules a fixed number of years totalling 120.",
      "Combining your running Mahadasha-Antardasha with major Jupiter and Saturn transits helps time career shifts, marriage, and relocation decisions.",
    ],
  },
  {
    slug: "ashtakoota-guna-milan",
    title: "Ashtakoota & 36-Guna Compatibility",
    category: "Charts & Houses",
    readTime: "5 min read",
    summary:
      "What the 8 Kootas actually measure in Kundli Matching—and why Nadi & Bhakoot matter.",
    highlights: [
      "Evaluates Moon Nakshatra harmony across 8 dimensions (36 points)",
      "18+ Gunas is baseline compatibility; 24+ is strong alignment",
      "Always paired with Manglik (Kuja Dosha) and Navamsa (D9) checks",
    ],
    body: [
      "Ashtakoota Guna Milan compares both partners' natal Moon Nakshatras across eight categories: Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi.",
      "A balanced reading looks beyond the raw score out of 36 to inspect 7th-house strength, Venus/Jupiter placement, and Dasha synchronization.",
    ],
  },
];

export function getGuideBySlug(slug: string | undefined): LearnGuide | undefined {
  return LEARN_GUIDES.find((g) => g.slug === slug);
}
