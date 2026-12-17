import type {
  DashaFaqItem,
  DashaPlanetId,
  PlanetDashaInfo,
} from "../types/dasha.types";

export const VIMSHOTTARI_ORDER: DashaPlanetId[] = [
  "Sun",
  "Moon",
  "Mars",
  "Rahu",
  "Jupiter",
  "Saturn",
  "Mercury",
  "Ketu",
  "Venus",
];

export const PLANET_DASHA_DATA: Record<DashaPlanetId, PlanetDashaInfo> = {
  Sun: {
    planet: "Sun",
    sanskritName: "Surya",
    years: 6,
    element: "Fire",
    nature: "Neutral",
    accentHex: "#D97706",
    summary:
      "Illuminates leadership, vitality, authority, and recognition from mentors or institutions.",
    positiveEffects: [
      "Career advancement, authority, and public visibility",
      "Stronger self-confidence and clarity of purpose",
      "Support from father figures, leadership, or government roles",
    ],
    challengingEffects: [
      "Ego clashes with seniors or stubborn decision-making",
      "Excessive heat, eye strain, or burnout from overwork",
      "Restlessness if recognition feels delayed",
    ],
    remedies: {
      mantra: "Chant Aditya Hridayam or 'Om Suryaya Namaha' at sunrise",
      charity: "Donate wheat, jaggery, or copper on Sundays",
      habit: "Offer water to the rising Sun and maintain steady sleep",
    },
  },
  Moon: {
    planet: "Moon",
    sanskritName: "Chandra",
    years: 10,
    element: "Water",
    nature: "Benefic",
    accentHex: "#0EA5E9",
    summary:
      "Heightens emotional intuition, home comforts, creativity, and nourishing relationships.",
    positiveEffects: [
      "Emotional harmony, family warmth, and peace of mind",
      "Creative inspiration and strong public rapport",
      "Supportive travel, hospitality, or healing pursuits",
    ],
    challengingEffects: [
      "Mood swings, overthinking, or heightened sensitivity",
      "Fluctuating sleep or hydration habits",
      "Attachment to past memories slowing decisions",
    ],
    remedies: {
      mantra: "Chant 'Om Somaya Namaha' on Monday evenings",
      charity: "Offer white rice, milk, or silver items on Mondays",
      habit: "Practice calm evening breathing and stay well hydrated",
    },
  },
  Mars: {
    planet: "Mars",
    sanskritName: "Mangal",
    years: 7,
    element: "Fire",
    nature: "Malefic",
    accentHex: "#E11D48",
    summary:
      "Drives bold action, property gains, physical stamina, and decisive breakthroughs.",
    positiveEffects: [
      "Courage to launch ambitious projects and clear obstacles",
      "Gains in real estate, engineering, or competitive fields",
      "High physical energy and protective drive",
    ],
    challengingEffects: [
      "Impatience, sharp speech, or impulsive conflict",
      "Minor cuts, inflammation, or rushed travel",
      "Friction with siblings or teammates if pace isn't tempered",
    ],
    remedies: {
      mantra: "Recite Hanuman Chalisa or 'Om Angarakaya Namaha' on Tuesdays",
      charity: "Donate red lentils (masoor) or warm meals on Tuesdays",
      habit: "Channel excess drive into structured exercise or sport",
    },
  },
  Rahu: {
    planet: "Rahu",
    sanskritName: "Rahu (North Node)",
    years: 18,
    element: "Air",
    nature: "Shadow",
    accentHex: "#6366F1",
    summary:
      "Accelerates unconventional ambition, foreign connections, technology, and sudden pivots.",
    positiveEffects: [
      "Rapid material growth, innovation, and global opportunities",
      "Breakthroughs in media, tech, research, or foreign travel",
      "Sharp strategic thinking outside traditional paths",
    ],
    challengingEffects: [
      "Mental restlessness, illusion, or chasing too many goals at once",
      "Sudden changes in routine, residence, or partnerships",
      "Over-reliance on shortcuts without verifying details",
    ],
    remedies: {
      mantra: "Chant 'Om Rahave Namaha' calmly at dusk",
      charity: "Feed birds or donate blankets on Saturdays",
      habit: "Keep daily routines grounded and double-check contracts",
    },
  },
  Jupiter: {
    planet: "Jupiter",
    sanskritName: "Guru / Brihaspati",
    years: 16,
    element: "Ether",
    nature: "Benefic",
    accentHex: "#F59E0B",
    summary:
      "Expands wisdom, teaching, spiritual grace, family milestones, and sustainable prosperity.",
    positiveEffects: [
      "Steady financial growth, ethical wealth, and wise counsel",
      "Higher learning, marriage, children, or spiritual mentorship",
      "Strong optimism and long-term reputation",
    ],
    challengingEffects: [
      "Over-optimism or taking on too many commitments",
      "Weight gain or complacency from comfort",
      "Philosophical stubbornness in debates",
    ],
    remedies: {
      mantra: "Chant 'Om Brihaspataye Namaha' on Thursday mornings",
      charity: "Donate yellow gram, turmeric, or books on Thursdays",
      habit: "Mentor others, read sacred/philosophical texts, and stay active",
    },
  },
  Saturn: {
    planet: "Saturn",
    sanskritName: "Shani",
    years: 19,
    element: "Air",
    nature: "Malefic",
    accentHex: "#475569",
    summary:
      "Builds enduring mastery through discipline, patience, structural reform, and karmic maturity.",
    positiveEffects: [
      "Lasting career foundations, promotions earned through merit",
      "Deep focus, resilience, and long-term asset building",
      "Respect for integrity, service, and steady craftsmanship",
    ],
    challengingEffects: [
      "Slower timelines, heavier responsibilities, or fatigue",
      "Joint stiffness, dryness, or feeling isolated",
      "Tests of patience when results take longer than expected",
    ],
    remedies: {
      mantra: "Chant 'Om Sham Shanicharaya Namaha' on Saturdays",
      charity: "Donate sesame oil, black lentils, or footwear to workers",
      habit: "Honor commitments on time and prioritize restorative rest",
    },
  },
  Mercury: {
    planet: "Mercury",
    sanskritName: "Budha",
    years: 17,
    element: "Earth",
    nature: "Benefic",
    accentHex: "#059669",
    summary:
      "Sharpens intellect, commerce, writing, analytical skills, and adaptable networking.",
    positiveEffects: [
      "Success in business, communication, finance, and coding",
      "Quick learning, clear speech, and helpful friendships",
      "Balanced decision-making and profitable negotiations",
    ],
    challengingEffects: [
      "Nervous exhaustion from constant multitasking",
      "Over-analyzing small details instead of acting",
      "Miscommunication if messages are rushed",
    ],
    remedies: {
      mantra: "Chant 'Om Budhaya Namaha' on Wednesday mornings",
      charity: "Donate green moong or notebooks to students on Wednesdays",
      habit: "Journal key priorities and take screen-free walks",
    },
  },
  Ketu: {
    planet: "Ketu",
    sanskritName: "Ketu (South Node)",
    years: 7,
    element: "Fire",
    nature: "Shadow",
    accentHex: "#8B5CF6",
    summary:
      "Deepens intuition, spiritual detachment, research mastery, and release of outgrown patterns.",
    positiveEffects: [
      "Profound insight, meditation depth, and intuitive clarity",
      "Excellence in specialized research, healing, or coding",
      "Freedom from superficial worries and toxic attachments",
    ],
    challengingEffects: [
      "Temporary disinterest in routine worldly ambition",
      "Subtle misunderstandings or sudden changes in direction",
      "Low motivation unless work feels meaningful",
    ],
    remedies: {
      mantra: "Chant 'Om Ketave Namaha' or Ganesha Atharvashirsha",
      charity: "Feed stray dogs or donate multi-colored cloth",
      habit: "Spend quiet time in meditation and keep practical checklists",
    },
  },
  Venus: {
    planet: "Venus",
    sanskritName: "Shukra",
    years: 20,
    element: "Water",
    nature: "Benefic",
    accentHex: "#EC4899",
    summary:
      "Brings romance, artistic refinement, comfort, diplomacy, and material abundance.",
    positiveEffects: [
      "Harmony in love, marriage, and creative collaborations",
      "Comfort, aesthetics, vehicles, and refined lifestyle gains",
      "Charm, diplomacy, and appreciation of beauty",
    ],
    challengingEffects: [
      "Over-indulgence, luxury spending, or comfort-seeking",
      "Avoiding necessary difficult conversations to keep peace",
      "Sugar/rich-food imbalance if habits slip",
    ],
    remedies: {
      mantra: "Chant 'Om Shukraya Namaha' on Friday mornings",
      charity: "Donate white sweets, rice, or fragrant flowers on Fridays",
      habit: "Cultivate gratitude, art, and mindful budgeting",
    },
  },
};

export const NINE_PLANETS_ORDERED: PlanetDashaInfo[] = VIMSHOTTARI_ORDER.map(
  (planet) => PLANET_DASHA_DATA[planet],
);

export const DASHA_LEVELS_COMPARISON = [
  {
    level: "Mahadasha",
    subtitle: "Major Planetary Era",
    span: "6 to 20 years",
    role: "Sets the overarching theme, direction, and major life chapters (career, marriage, growth).",
    example: "Like the season of the year — Summer or Winter.",
  },
  {
    level: "Antardasha",
    subtitle: "Sub-Period (Bhukti)",
    span: "Several months to ~3 years",
    role: "Modulates the Mahadasha through a secondary planet, triggering specific milestones.",
    example: "Like the monthly weather pattern inside that season.",
  },
  {
    level: "Pratyantardasha",
    subtitle: "Micro Sub-Period",
    span: "Days to a few months",
    role: "Pinpoints exact timing windows for events, travel, interviews, or short-term shifts.",
    example: "Like the daily forecast telling you when rain or sun arrives.",
  },
];

export const FAVOURABLE_DASHA_CRITERIA = [
  {
    factor: "House Lordship",
    favourable: "Rules Kendra (1, 4, 7, 10) or Trikona (1, 5, 9) houses.",
    challenging: "Rules Dusthana (6, 8, 12) houses without benefic relief.",
  },
  {
    factor: "Sign Dignity",
    favourable: "Exalted, in own sign (Swakshetra), or in a friendly sign.",
    challenging: "Debilitated (Neecha) or placed in an enemy sign.",
  },
  {
    factor: "Planetary Aspects",
    favourable: "Aspect or conjunction with natural benefics (Jupiter, Venus, waxing Moon).",
    challenging: "Afflicted by malefics without cancelling Yoga (Neecha Bhanga).",
  },
  {
    factor: "Relationship to Lagna Lord",
    favourable: "Natural and functional friend to your Ascendant ruler.",
    challenging: "Functional enemy to your Lagna Lord, causing friction.",
  },
  {
    factor: "Shadbala & Nakshatra",
    favourable: "High directional/positional strength and supportive Nakshatra dispositor.",
    challenging: "Weak degree (Sandhi), combust near Sun, or afflicted dispositor.",
  },
];

export const DASHA_CALCULATOR_FAQS: DashaFaqItem[] = [
  {
    q: "What is the Vimshottari Dasha calculator?",
    a: "It maps your 120-year Vedic planetary timeline from birth, showing your active Mahadasha, Antardasha, and Pratyantardasha periods.",
  },
  {
    q: "Why does exact birth time and birthplace matter?",
    a: "Your Moon's exact degree in its Nakshatra determines both your starting Dasha planet and the remaining balance of that first Mahadasha at birth.",
  },
  {
    q: "Why does the Vimshottari cycle total 120 years?",
    a: "In Vedic astrology, 120 years is considered the full Paramayus (classical human lifespan), divided across the 9 Grahas from Sun (6 years) to Venus (20 years).",
  },
  {
    q: "What if I don't know my exact birth time?",
    a: "You can enter 12:00 PM as an approximate midpoint. Your Mahadasha sequence stays reliable, though exact transition dates may shift slightly.",
  },
  {
    q: "Is a Saturn or Rahu Dasha always bad?",
    a: "No. Every planet delivers results based on its house lordship, dignity, and aspects in your birth chart. Saturn and Rahu often bring major breakthroughs when well placed.",
  },
];

export const DASHA_RESULT_FAQS: DashaFaqItem[] = [
  {
    q: "How should I read my Mahadasha vs Antardasha?",
    a: "Think of Mahadasha as the primary theme for years, while Antardasha acts as the active co-pilot shaping how that theme plays out month by month.",
  },
  {
    q: "What happens during a Dasha Sandhi (transition)?",
    a: "Near the end of a Mahadasha (last 10–15% of the period), priorities begin shifting toward the upcoming planetary ruler, often bringing changes in mindset or plans.",
  },
  {
    q: "Do remedies change my Dasha period?",
    a: "Remedies do not alter planetary orbits, but they help align your mindset, habits, and resilience so you navigate challenging phases with clarity.",
  },
  {
    q: "When should I consult a Vedic astrologer?",
    a: "If you are entering a major Mahadasha shift or making big life decisions (marriage, business launch, relocation), a full chart check gives personalized house-level context.",
  },
];

export const RELATED_CALCULATORS = [
  {
    title: "Free Janma Kundli",
    description: "Complete Vedic birth chart with Lagna, planetary degrees, and houses.",
    href: "/free-kundli",
    tag: "Most Popular",
  },
  {
    title: "Kundli Matching",
    description: "Ashtakoota 36-Guna compatibility and Manglik check for marriage.",
    href: "/services/kundli-matching",
    tag: "36 Gunas",
  },
  {
    title: "Today's Panchang",
    description: "Live Tithi, Nakshatra, Choghadiya, Hora, and Rahu Kaal timings.",
    href: "/services/panchang",
    tag: "Live",
  },
  {
    title: "Daily Horoscope",
    description: "Moon-sign daily guidance for career, relationships, and health.",
    href: "/services/daily-horoscope",
    tag: "Daily",
  },
];
