import {
  Activity,
  Compass,
  Crown,
  Flame,
  HeartHandshake,
  Home,
  Magnet,
  Star,
  type LucideIcon,
} from "lucide-react";
import type { KootaKey } from "../types/matchResult";

export type KootaStatus = "full" | "partial" | "low";
export type KootaFilter = "all" | KootaStatus;

export interface KootaVisualMeta {
  order: string;
  shortLabel: string;
  domain: string;
  Icon: LucideIcon;
}

export const KOOTA_VISUAL_META: Record<KootaKey, KootaVisualMeta> = {
  varna: {
    order: "01",
    shortLabel: "Varna",
    domain: "Spiritual & Work",
    Icon: Crown,
  },
  vashya: {
    order: "02",
    shortLabel: "Vashya",
    domain: "Attraction & Influence",
    Icon: Magnet,
  },
  tara: {
    order: "03",
    shortLabel: "Tara",
    domain: "Destiny & Health",
    Icon: Star,
  },
  yoni: {
    order: "04",
    shortLabel: "Yoni",
    domain: "Intimacy & Nature",
    Icon: HeartHandshake,
  },
  maitri: {
    order: "05",
    shortLabel: "Maitri",
    domain: "Mental Rapport",
    Icon: Compass,
  },
  gana: {
    order: "06",
    shortLabel: "Gana",
    domain: "Daily Temperament",
    Icon: Flame,
  },
  bhakoot: {
    order: "07",
    shortLabel: "Bhakoot",
    domain: "Prosperity & Bond",
    Icon: Home,
  },
  nadi: {
    order: "08",
    shortLabel: "Nadi",
    domain: "Vitality & Progeny",
    Icon: Activity,
  },
};

export function formatKootaScore(score: number): string {
  const safe = Number.isFinite(score) ? score : 0;
  return Number.isInteger(safe) ? String(safe) : safe.toFixed(1);
}

export function getKootaStatus(score: number, maxScore: number): KootaStatus {
  const safeScore = Number.isFinite(score) ? score : 0;
  const safeMax = maxScore > 0 ? maxScore : 1;
  const ratio = safeScore / safeMax;
  if (ratio >= 0.999) return "full";
  if (ratio >= 0.4) return "partial";
  return "low";
}

export function getKootaStatusMeta(
  status: KootaStatus,
  isNight: boolean,
): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status) {
    case "full":
      return {
        label: "Full Match",
        badgeClass: isNight
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
          : "border-emerald-300 bg-emerald-50 text-emerald-800",
        dotClass: "bg-emerald-500",
      };
    case "partial":
      return {
        label: "Partial",
        badgeClass: isNight
          ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
          : "border-amber-300 bg-amber-50 text-amber-900",
        dotClass: "bg-amber-500",
      };
    case "low":
      return {
        label: "Attention",
        badgeClass: isNight
          ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
          : "border-rose-300 bg-rose-50 text-rose-800",
        dotClass: "bg-rose-500",
      };
  }
}
