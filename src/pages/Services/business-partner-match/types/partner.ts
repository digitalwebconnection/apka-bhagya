import type { CityOption } from "../../kundli-match/types/matching";

export type { CityOption };

export type PartnerGender = "male" | "female" | "other";
export type PartnerKey = "partner1" | "partner2";
export type PartnerFieldKey = "name" | "date" | "time" | "place" | "gender";

export interface PartnerInput {
  name: string;
  /** yyyy-mm-dd */
  birthDate: string;
  /** HH:mm (24h) */
  birthTime: string;
  place: CityOption | null;
  gender: PartnerGender | "";
}

export interface BusinessMatchInput {
  partner1: PartnerInput;
  partner2: PartnerInput;
}

export type PartnerErrors = Partial<Record<PartnerFieldKey, string>>;
export type BusinessMatchErrors = Record<PartnerKey, PartnerErrors>;

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
  icon: "form" | "planets" | "report";
}

export interface AnalyseCard {
  id: string;
  title: string;
  description: string;
  icon: "trust" | "growth" | "strategy" | "execution";
}
