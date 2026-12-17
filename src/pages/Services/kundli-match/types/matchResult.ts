export type KootaKey =
  | "varna"
  | "vashya"
  | "tara"
  | "yoni"
  | "maitri"
  | "gana"
  | "bhakoot"
  | "nadi";

export type ScoreTier = "weak" | "average" | "good" | "excellent";

export interface KootaResult {
  key: KootaKey;
  title: string;
  description: string;
  score: number;
  maxScore: number;
  boyValue: string;
  girlValue: string;
  resultNote: string;
  accentHex: string;
  dayTintClass: string;
  nightTintClass: string;
}

export interface PartnerSummaryInfo {
  name: string;
  initials: string;
  zodiacSign: string;
  vedicRashi: string;
  dobFormatted: string;
  timeFormatted: string;
  placeName: string;
  isManglik: boolean;
  manglikLabel: "Manglik" | "Non-Manglik";
  manglikHouseNote: string;
}

export interface MatchResultData {
  totalScore: number;
  maxScore: 36;
  tier: ScoreTier;
  statusLabel: string;
  summaryLine: string;
  conclusionText: string;
  boy: PartnerSummaryInfo;
  girl: PartnerSummaryInfo;
  kootas: KootaResult[];
  manglikVerdict: string;
  manglikCompatible: boolean;
}

export interface AstrologerCardItem {
  id: string;
  name: string;
  photo: string;
  initials: string;
  languages: string[];
  experience: string;
  skills: string[];
  rating: number;
  reviewsCount: number;
  pricePerMin: number;
  isOnline: boolean;
  whatsappNumber: string;
  phoneNumber: string;
}

export interface RelatedGuideItem {
  label: string;
  to: string;
}
