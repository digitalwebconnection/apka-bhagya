import {
  buildMockPeriodContent,
  type HoroscopePeriod,
  type PeriodContent,
} from "../data/horoscope/mockReadings";
import { getSignBySlug, type ZodiacSignInfo, type ZodiacSlug } from "../data/horoscope/signs";

export interface HoroscopeQuery {
  sign: ZodiacSlug;
  period: HoroscopePeriod;
  date?: Date;
}

export interface HoroscopeResult extends PeriodContent {
  signInfo: ZodiacSignInfo;
  period: HoroscopePeriod;
  meta: {
    isSample: boolean;
    dateLabelIst: string;
    periodLabel: string;
    updatedLabel: string;
  };
}

const horoscopeCache = new Map<string, HoroscopeResult>();

function formatIstDateLabel(date: Date, period: HoroscopePeriod): string {
  const target = new Date(date);
  if (period === "tomorrow") {
    target.setDate(target.getDate() + 1);
  }

  if (period === "monthly") {
    return new Intl.DateTimeFormat("en-IN", {
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(target);
  }

  if (period === "yearly") {
    return new Intl.DateTimeFormat("en-IN", {
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(target);
  }

  return `${new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(target)} (IST)`;
}

function getPeriodTitle(period: HoroscopePeriod): string {
  switch (period) {
    case "tomorrow":
      return "Tomorrow's Horoscope";
    case "monthly":
      return "Monthly Horoscope";
    case "yearly":
      return "Yearly Horoscope";
    default:
      return "Horoscope Today";
  }
}

/**
 * Single data-access service for Daily/Tomorrow/Monthly/Yearly horoscopes.
 * Swap `buildMockPeriodContent` here when connecting a live CMS or API.
 */
export function getHoroscope({
  sign,
  period,
  date = new Date(),
}: HoroscopeQuery): HoroscopeResult {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(date);
  const cacheKey = `${sign}:${period}:${dateKey}`;

  const cached = horoscopeCache.get(cacheKey);
  if (cached) return cached;

  const signInfo = getSignBySlug(sign) ?? getSignBySlug("aries")!;
  const content = buildMockPeriodContent(signInfo.slug, period);

  const result: HoroscopeResult = {
    ...content,
    signInfo,
    period,
    meta: {
      isSample: true,
      dateLabelIst: formatIstDateLabel(date, period),
      periodLabel: getPeriodTitle(period),
      updatedLabel: "Updated daily",
    },
  };

  horoscopeCache.set(cacheKey, result);
  return result;
}
