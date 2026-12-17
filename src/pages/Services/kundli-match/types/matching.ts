export type PartnerRole = "boy" | "girl";

export type AmPm = "AM" | "PM";

export type PartnerFieldKey = "name" | "date" | "time" | "place";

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

export interface PartnerDetails {
  name: string;
  day: string;
  month: string;
  year: string;
  hour: string;
  minute: string;
  ampm: AmPm;
  unknownTime: boolean;
  place: CityOption | null;
}

export type PartnerFieldErrors = Partial<Record<PartnerFieldKey, string>>;

export type PartnerTouchedState = Record<PartnerFieldKey, boolean>;

export interface MatchingFormState {
  boy: PartnerDetails;
  girl: PartnerDetails;
}

export interface MatchingFormErrors {
  boy: PartnerFieldErrors;
  girl: PartnerFieldErrors;
}

export interface MatchingTouchedState {
  boy: PartnerTouchedState;
  girl: PartnerTouchedState;
}
