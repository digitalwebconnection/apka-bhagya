import type { PartnerGender } from "../types/partner";

export interface PartnerSummary {
  name: string;
  gender: PartnerGender | "";
  birthLabel: string;
  placeLabel: string;
  lagna: string;
  moon: string;
  mercury: string;
}

export interface ScorePillar {
  id: string;
  title: string;
  score: number; // 0-100
  note: string;
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
}

export interface PartnershipRoles {
  visionLeader: "partner1" | "partner2";
  visionReason: string;
  executionLeader: "partner1" | "partner2";
  executionReason: string;
}

export interface BusinessMatchResult {
  partner1: PartnerSummary;
  partner2: PartnerSummary;
  overall: number; // 0-100
  verdict: string;
  verdictTone: "strong" | "good" | "caution";
  roles: PartnershipRoles;
  pillars: ScorePillar[];
  strengths: InsightItem[];
  watchouts: InsightItem[];
}
