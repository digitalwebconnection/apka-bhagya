import type { CityOption } from "../../kundli-match/types/matching";

export type { CityOption };

export type PersonGender = "male" | "female" | "other";
export type PersonFieldKey = "name" | "date" | "time" | "place" | "gender";

export interface PersonInput {
  name: string;
  /** yyyy-mm-dd */
  birthDate: string;
  /** HH:mm (24h) */
  birthTime: string;
  place: CityOption | null;
  gender: PersonGender | "";
}

export interface RelocationInput {
  person: PersonInput;
  /** Optional planned destination (city/country) */
  destination: string;
}

export type PersonErrors = Partial<Record<PersonFieldKey, string>>;

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
  icon: "form" | "planets" | "report";
}

export interface AnalyseCard {
  id: "career" | "home" | "relationship" | "health";
  title: string;
  tag: string;
  description: string;
  icon: "career" | "home" | "relationship" | "health";
}
