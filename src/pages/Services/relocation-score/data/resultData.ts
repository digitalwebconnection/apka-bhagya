import type { PersonInput, RelocationInput } from "../types/relocation";
import type {
  PersonSummary,
  RelocationPillar,
  RelocationResult,
} from "../types/result";

/**
 * Placeholder result builder. Replace `buildRelocationResult` with an API call
 * (e.g. POST /api/relocation-score) returning a `RelocationResult`.
 */

const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const DASA_LORDS = ["Jupiter", "Venus", "Mercury", "Moon", "Sun"];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function summarise(p: PersonInput): PersonSummary {
  const seed = hash(`${p.name}${p.birthDate}${p.birthTime}${p.place?.id ?? ""}`);
  const d = new Date(`${p.birthDate}T00:00:00`);
  const birthLabel = Number.isNaN(d.getTime())
    ? p.birthDate
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  return {
    name: p.name.trim(),
    gender: p.gender,
    birthLabel: `${birthLabel}, ${p.birthTime}`,
    placeLabel: p.place?.displayName ?? "",
    lat: p.place?.lat,
    lon: p.place?.lon,
    lagna: SIGNS[seed % 12],
    moon: SIGNS[(seed >>> 3) % 12],
    mercury: SIGNS[(seed >>> 6) % 12],
  };
}

export function buildRelocationResult(input: RelocationInput): RelocationResult {
  const person = summarise(input.person);
  const dest = input.destination.trim();
  const seed = hash(
    `${person.name}${input.person.birthDate}${input.person.birthTime}${dest}`,
  );

  const careerScore = 72 + (seed % 21);
  const homeScore = 68 + ((seed >> 2) % 24);
  const relationshipScore = 74 + ((seed >> 4) % 20);
  const healthScore = 70 + ((seed >> 6) % 22);

  const overall = Number(
    ((careerScore + homeScore + relationshipScore + healthScore) / 4).toFixed(1),
  );

  const verdict =
    overall >= 82
      ? "Highly Auspicious Move"
      : overall >= 72
        ? "Favourable Move"
        : "Moderate — Plan Carefully";

  const verdictTone: RelocationResult["verdictTone"] =
    overall >= 82 ? "strong" : overall >= 72 ? "good" : "caution";

  const pillars: RelocationPillar[] = [
    {
      id: "career",
      title: "Career & Wealth",
      score: careerScore,
      reason: dest
        ? `10th house Jupiter transit in ${dest} supports steady income and role growth.`
        : "Strong 10th & 11th house alignment favours career expansion in dynamic hubs.",
    },
    {
      id: "home",
      title: "Home & Peace",
      score: homeScore,
      reason: `${person.moon} Moon harmony brings emotional comfort and domestic calm.`,
    },
    {
      id: "relationship",
      title: "Relationship Harmony",
      score: relationshipScore,
      reason: `${person.mercury} Mercury placement supports warm social circles and clear communication.`,
    },
    {
      id: "health",
      title: "Health & Stability",
      score: healthScore,
      reason: `${person.lagna} Lagna vitality supports climate adaptation and grounded daily routines.`,
    },
  ];

  const dashaLord = DASA_LORDS[seed % DASA_LORDS.length];
  const subLord = DASA_LORDS[(seed + 2) % DASA_LORDS.length];

  const topOptions = [
    { city: "Bengaluru", direction: "South & South-East" },
    { city: "Pune", direction: "West & South-West" },
    { city: "Hyderabad", direction: "South-East" },
    { city: "Singapore", direction: "South-East" },
    { city: "Dubai", direction: "West" },
    { city: "London", direction: "North-West" },
  ];
  const pickedTop = topOptions[seed % topOptions.length];
  const bestCity = dest && overall >= 78 ? dest : pickedTop.city;
  const bestDirection = dest && overall >= 78 ? "Aligned Destination Meridian" : pickedTop.direction;
  const bestPlaceScore = Math.min(96, Math.max(Math.round(overall + 6), 82 + (seed % 11)));

  const extraDirections = [
    {
      direction: "North-East",
      cities: ["Pune", "Dehradun", "Tokyo"],
      planetLine: "Moon · Jupiter",
      note: "Supports mental peace, higher learning, and long-term emotional stability.",
      offset: 5,
    },
    {
      direction: "West",
      cities: ["Mumbai", "Ahmedabad", "Dubai"],
      planetLine: "Mercury · Saturn",
      note: "Favours structured leadership, financial networks, and steady business growth.",
      offset: 9,
    },
    {
      direction: "North-West",
      cities: ["New Delhi", "Chandigarh", "London"],
      planetLine: "Sun · Mars",
      note: "Energises ambition, rapid transitions, and international mobility.",
      offset: 12,
    },
    {
      direction: "South & South-East",
      cities: ["Bengaluru", "Hyderabad", "Singapore"],
      planetLine: "Venus · Mercury",
      note: "Ideal for technology, creative industries, and balanced urban comfort.",
      offset: 14,
    },
  ]
    .filter((d) => d.direction.toLowerCase() !== bestDirection.toLowerCase())
    .slice(0, 3);

  const dir1Cities = [bestCity, "Hyderabad", "Singapore", "Chennai"]
    .filter((c, idx, arr) => arr.findIndex((x) => x.toLowerCase() === c.toLowerCase()) === idx)
    .slice(0, 3);

  return {
    person,
    destination: dest,
    overall,
    verdict,
    verdictTone,
    bestPlace: {
      city: bestCity,
      direction: bestDirection,
      score: bestPlaceScore,
      reason: `Strongest ${person.lagna} Lagna & Jupiter-Venus meridian alignment for career growth, peaceful home life, and steady prosperity.`,
    },
    pillars,
    favourablePlaces: [
      {
        id: "dir-1",
        direction: bestDirection,
        cities: dir1Cities.join(" · "),
        score: bestPlaceScore,
        planetLine: "Venus · Jupiter",
        note: "Strongest meridian for career growth, property comfort, and creative momentum.",
      },
      ...extraDirections.map((d, idx) => ({
        id: `dir-${idx + 2}`,
        direction: d.direction,
        cities: d.cities
          .filter((c) => c.toLowerCase() !== bestCity.toLowerCase())
          .slice(0, 3)
          .join(" · "),
        score: Math.max(70, bestPlaceScore - d.offset),
        planetLine: d.planetLine,
        note: d.note,
      })),
    ],
    bestTimeToMove: {
      dashaPeriod: `${dashaLord} Mahadasha · ${subLord} Antardasha`,
      windowLabel: "Next 3 to 7 Months (Shubh Muhurat Window)",
      summary:
        "Jupiter's supportive aspect on your 4th and 9th houses makes this an ideal window for signing leases, shifting home, and starting new roles.",
    },
    watchouts: [
      {
        id: "watch-1",
        title: "Avoid Rushed Lease Commitments in Eclipse Weeks",
        remedy:
          "Finalise housing agreements on a Thursday or Friday during Shukla Paksha for lasting domestic peace.",
      },
      {
        id: "watch-2",
        title: "First 45 Days Routine Adjustment",
        remedy:
          "Light a ghee diya in the north-east corner on move-in day and keep evening routines unhurried.",
      },
      {
        id: "watch-3",
        title: "Travel & Commute Fatigue",
        remedy:
          "Choose neighbourhoods near water or green parks to balance Mercury-Mars energy after relocating.",
      },
    ],
  };
}
