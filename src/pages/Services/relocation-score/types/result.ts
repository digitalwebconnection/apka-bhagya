import type { PersonGender } from "../types/relocation";

export type PillarKind = "career" | "home" | "relationship" | "health";

export interface PersonSummary {
  name: string;
  gender: PersonGender | "";
  birthLabel: string;
  placeLabel: string;
  lat?: number;
  lon?: number;
  lagna: string;
  moon: string;
  mercury: string;
}

export interface RelocationPillar {
  id: PillarKind;
  title: string;
  score: number; // 0-100
  reason: string;
}

export interface FavourablePlace {
  id: string;
  direction: string;
  cities: string;
  score: number;
  planetLine: string;
  note: string;
}

export interface BestMoveTiming {
  dashaPeriod: string;
  windowLabel: string;
  summary: string;
}

export interface WatchoutRemedy {
  id: string;
  title: string;
  remedy: string;
}

export interface BestRelocationPlace {
  city: string;
  direction: string;
  score: number;
  reason: string;
}

export interface RelocationResult {
  person: PersonSummary;
  destination: string;
  overall: number; // 0-100
  verdict: string;
  verdictTone: "strong" | "good" | "caution";
  bestPlace: BestRelocationPlace;
  pillars: RelocationPillar[];
  favourablePlaces: FavourablePlace[];
  bestTimeToMove: BestMoveTiming;
  watchouts: WatchoutRemedy[];
}
