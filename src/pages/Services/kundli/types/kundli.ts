export type Gender = "male" | "female" | "other";

export type ChartStyle = "north" | "south";

export type KundliTabId =
  | "basic"
  | "kundli"
  | "kp"
  | "ashtakvarga"
  | "charts"
  | "dasha";

export interface CityOption {
  id: string;
  name: string;
  state: string;
  country: string;
  displayName: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export interface KundliFormInput {
  name: string;
  gender: Gender;
  day: string;
  month: string;
  year: string;
  hour: string;
  minute: string;
  ampm: "AM" | "PM";
  unknownTime: boolean;
  place: CityOption | null;
}

export interface ChartPlanetItem {
  id: "Su" | "Mo" | "Ma" | "Me" | "Ju" | "Ve" | "Sa" | "Ra" | "Ke";
  name: string;
  house: number; // 1..12
  signNumber: number; // 1..12
  signName: string;
  degree: string;
  isRetrograde?: boolean;
}

export interface ChartHouseData {
  house: number; // 1..12
  signNumber: number; // 1..12
  signName: string;
  planets: ChartPlanetItem[];
}

export interface PlanetaryPositionRow {
  id: ChartPlanetItem["id"];
  planet: string;
  sign: string;
  degree: string;
  nakshatra: string;
  pada: number;
  house: number;
  retrograde: boolean;
  dignity: "Own" | "Exalted" | "Debilitated" | "Neutral";
}

export interface DashaAntarItem {
  lord: string;
  startDate: string;
  endDate: string;
  status: "Past" | "Running" | "Upcoming";
  pratyantars?: Array<{
    lord: string;
    startDate: string;
    endDate: string;
    status: "Past" | "Running" | "Upcoming";
  }>;
}

export interface DashaMahaItem {
  lord: string;
  years: number;
  startDate: string;
  endDate: string;
  status: "Past" | "Running" | "Upcoming";
  progressPercent: number;
  antardashas: DashaAntarItem[];
}

export interface KpPlanetRow {
  planet: string;
  signLord: string;
  starLord: string;
  subLord: string;
  subSubLord: string;
}

export interface KpCuspRow {
  house: number;
  degree: string;
  signLord: string;
  starLord: string;
  subLord: string;
}

export type SignificatorLevel = "A" | "B" | "C" | "D";

export interface KpSignificatorRow {
  house: number;
  levels: Record<string, SignificatorLevel | null>;
}

export interface AshtakvargaChartData {
  id: string;
  title: string;
  totalPoints: number;
  houseBindus: number[]; // 12 items for houses 1..12
  summary: string;
}

export type VargaCategory =
  | "All"
  | "Wealth"
  | "Marriage"
  | "Career"
  | "Children"
  | "Health";

export interface VargaChartItem {
  id: string;
  name: string;
  shortCode: string;
  represents: string;
  category: Exclude<VargaCategory, "All">;
  lagnaSignNumber: number;
  houses: ChartHouseData[];
}

export interface MockKundliResult {
  meta: {
    isSample: true;
    disclaimer: string;
    generatedAt: string;
  };
  summary: {
    name: string;
    gender: Gender;
    birthDate: string;
    birthTime: string;
    unknownTime: boolean;
    place: string;
    lagnaSign: string;
    moonSign: string;
    nakshatra: string;
  };
  basic: {
    birthDetails: Array<{ label: string; value: string }>;
    panchang: Array<{ label: string; value: string; sub?: string }>;
    avakhada: Array<{ label: string; value: string }>;
  };
  kundli: {
    lagnaChart: {
      lagnaSignNumber: number;
      houses: ChartHouseData[];
    };
    navamsaChart: {
      lagnaSignNumber: number;
      houses: ChartHouseData[];
    };
    planetsTable: PlanetaryPositionRow[];
    vimshottariHighlight: {
      mahadasha: string;
      antardasha: string;
      pratyantar: string;
      balanceAtBirth: string;
    };
    mahadashas: DashaMahaItem[];
  };
  kp: {
    planets: KpPlanetRow[];
    cusps: KpCuspRow[];
    significatorPlanets: string[];
    significators: KpSignificatorRow[];
    kpChart: {
      lagnaSignNumber: number;
      houses: ChartHouseData[];
    };
  };
  ashtakvarga: {
    sav: AshtakvargaChartData;
    bav: AshtakvargaChartData[];
    strongestHouse: number;
    weakestHouse: number;
  };
  charts: {
    vargas: VargaChartItem[];
  };
  dasha: {
    currentSummary: {
      period: string;
      meaning: string;
      dates: string;
    };
    vimshottari: DashaMahaItem[];
    yogini: DashaMahaItem[];
    char: DashaMahaItem[];
  };
}
