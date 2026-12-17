export type DashaPlanetId =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Rahu"
  | "Jupiter"
  | "Saturn"
  | "Mercury"
  | "Ketu"
  | "Venus";

export type DashaGender = "male" | "female" | "other";

export interface DashaFormInput {
  name: string;
  gender: DashaGender;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm (24h)
  birthPlace: string;
  lat?: number;
  lon?: number;
}

export interface PratyantarPeriod {
  id: string;
  planet: DashaPlanetId;
  startDate: string;
  endDate: string;
  durationDays: number;
  isCurrent: boolean;
}

export interface AntardashaPeriod {
  id: string;
  planet: DashaPlanetId;
  startDate: string;
  endDate: string;
  durationMonths: number;
  isCurrent: boolean;
  progressPercent: number;
  pratyantars: PratyantarPeriod[];
}

export interface MahadashaPeriod {
  id: string;
  planet: DashaPlanetId;
  years: number;
  startDate: string;
  endDate: string;
  startAge: number;
  endAge: number;
  isCurrent: boolean;
  isCompleted: boolean;
  progressPercent: number;
  reading: string;
  antardashas: AntardashaPeriod[];
}

export interface DashaCalculationResult {
  input: DashaFormInput;
  birthNakshatra: string;
  moonSign: string;
  balanceAtBirthText: string;
  currentMahadasha: MahadashaPeriod;
  currentAntardasha: AntardashaPeriod;
  currentPratyantar: PratyantarPeriod;
  currentPhaseSummary: string;
  mahadashas: MahadashaPeriod[];
}

export interface PlanetDashaInfo {
  planet: DashaPlanetId;
  sanskritName: string;
  years: number;
  element: string;
  nature: "Benefic" | "Malefic" | "Shadow" | "Neutral";
  accentHex: string;
  summary: string;
  positiveEffects: string[];
  challengingEffects: string[];
  remedies: {
    mantra: string;
    charity: string;
    habit: string;
  };
}

export interface DashaFaqItem {
  q: string;
  a: string;
}
