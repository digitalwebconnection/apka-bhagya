import {
  Body,
  MoonPhase,
  Observer,
  SearchMoonPhase,
  SearchRiseSet,
} from "astronomy-engine";
import type {
  ChoghadiyaSlotItem,
  LiveRunningNowItem,
  PanchangCity,
  TransitQuality,
} from "../types/panchang.types";

/**
 * Real-time "Running Right Now" engine.
 * Computes the live Tithi, Choghadiya and Hora for the current instant
 * from true sunrise/sunset (astronomy-engine) for the selected city.
 */

const DAY_MS = 86_400_000;

const TITHI_NAMES = [
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
];

// Choghadiya base cycle; each successive day slot advances +1, each night slot -2 (mod 7)
const CHOGHADIYA_CYCLE = [
  { name: "Udveg", meaning: "Anxiety", advice: "avoid new work", quality: "avoid" as TransitQuality },
  { name: "Chal", meaning: "Neutral", advice: "good for travel", quality: "neutral" as TransitQuality },
  { name: "Labh", meaning: "Gain", advice: "good for business", quality: "good" as TransitQuality },
  { name: "Amrit", meaning: "Nectar", advice: "best for all work", quality: "good" as TransitQuality },
  { name: "Kaal", meaning: "Loss", advice: "avoid important tasks", quality: "avoid" as TransitQuality },
  { name: "Shubh", meaning: "Auspicious", advice: "good for ceremonies", quality: "good" as TransitQuality },
  { name: "Rog", meaning: "Evil", advice: "avoid disputes & new work", quality: "avoid" as TransitQuality },
] as const;

const QUALITY_LABELS: Record<TransitQuality, string> = {
  good: "Good",
  neutral: "Neutral",
  avoid: "Avoid",
};

const HORA_QUALITY: Record<string, TransitQuality> = {
  Jupiter: "good",
  Venus: "good",
  Mercury: "good",
  Moon: "good",
  Sun: "neutral",
  Mars: "avoid",
  Saturn: "avoid",
};

// First day-choghadiya index in CHOGHADIYA_CYCLE for Sun..Sat
const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4];

// Chaldean order of planetary hours
const HORA_ORDER = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];
// Index of the weekday lord in HORA_ORDER for Sun..Sat
const WEEKDAY_LORD_INDEX = [3, 6, 2, 5, 1, 4, 0];

interface LocalDateParts {
  year: number;
  month: number;
  day: number;
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

function getLocalDateParts(date: Date, timeZone: string): LocalDateParts {
  const shifted = new Date(date.getTime() + getTimeZoneOffsetMs(date, timeZone));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

function formatClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(date);
}

function formatClockAndDate(date: Date, timeZone: string): string {
  const timePart = formatClock(date, timeZone);
  const datePart = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone,
  }).format(date);
  return `${timePart}, ${datePart}`;
}

function formatHeroCountdown(remainingSeconds: number, remainingMinutes: number): {
  heroCountdown: string;
  heroUnit: string;
  isUrgent: boolean;
} {
  if (remainingSeconds <= 0) {
    return { heroCountdown: "00:00", heroUnit: "transitioning", isUrgent: true };
  }
  if (remainingSeconds < 600) {
    const m = Math.floor(remainingSeconds / 60);
    const s = remainingSeconds % 60;
    return {
      heroCountdown: `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      heroUnit: "min : sec",
      isUrgent: true,
    };
  }
  if (remainingMinutes < 60) {
    return {
      heroCountdown: `${remainingMinutes} min`,
      heroUnit: "remaining",
      isUrgent: false,
    };
  }
  const h = Math.floor(remainingMinutes / 60);
  const m = remainingMinutes % 60;
  return {
    heroCountdown: m > 0 ? `${h}h ${m}m` : `${h}h`,
    heroUnit: "remaining",
    isUrgent: false,
  };
}

function formatRemaining(minutes: number): string {
  if (minutes <= 0) return "Transitioning now";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m left` : `${m} min left`;
}

function riseSet(
  observer: Observer,
  direction: 1 | -1,
  from: Date,
): Date | null {
  return SearchRiseSet(Body.Sun, observer, direction, from, 2)?.date ?? null;
}

interface SolarPeriod {
  start: Date;
  end: Date;
  isNight: boolean;
  /** Vedic weekday (0=Sun..6=Sat), which begins at sunrise */
  weekday: number;
}

function resolveSolarPeriod(
  now: Date,
  observer: Observer,
  timeZone: string,
): SolarPeriod | null {
  const { year, month, day } = getLocalDateParts(now, timeZone);
  const localMidnightUtc =
    Date.UTC(year, month - 1, day) - getTimeZoneOffsetMs(now, timeZone);
  const midnight = new Date(localMidnightUtc);
  const civilWeekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  const sunriseToday = riseSet(observer, 1, midnight);
  if (!sunriseToday) return null;

  if (now < sunriseToday) {
    // Pre-dawn: night that began at yesterday's sunset (belongs to yesterday's vara)
    const prevSunrise = riseSet(observer, 1, new Date(localMidnightUtc - DAY_MS));
    const prevSunset = prevSunrise ? riseSet(observer, -1, prevSunrise) : null;
    if (!prevSunset) return null;
    return {
      start: prevSunset,
      end: sunriseToday,
      isNight: true,
      weekday: (civilWeekday + 6) % 7,
    };
  }

  const sunsetToday = riseSet(observer, -1, sunriseToday);
  if (!sunsetToday) return null;

  if (now < sunsetToday) {
    return { start: sunriseToday, end: sunsetToday, isNight: false, weekday: civilWeekday };
  }

  const nextSunrise = riseSet(observer, 1, sunsetToday);
  if (!nextSunrise) return null;
  return { start: sunsetToday, end: nextSunrise, isNight: true, weekday: civilWeekday };
}

function buildWindowItem(
  base: Omit<
    LiveRunningNowItem,
    | "startMinutes"
    | "endMinutes"
    | "totalMinutes"
    | "remainingMinutes"
    | "remainingSeconds"
    | "progressPercent"
    | "remainingLabel"
    | "heroCountdown"
    | "heroUnit"
    | "isUrgent"
  >,
  start: Date,
  end: Date,
  now: Date,
  localMidnightMs: number,
): LiveRunningNowItem {
  const totalMinutes = Math.max(1, Math.round((end.getTime() - start.getTime()) / 60000));
  const remainingSeconds = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  const remainingMinutes = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 60000));
  const { heroCountdown, heroUnit, isUrgent } = formatHeroCountdown(
    remainingSeconds,
    remainingMinutes,
  );
  const progressPercent = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100,
      ),
    ),
  );
  return {
    ...base,
    startMinutes: Math.round((start.getTime() - localMidnightMs) / 60000),
    endMinutes: Math.round((end.getTime() - localMidnightMs) / 60000),
    totalMinutes,
    remainingMinutes,
    remainingSeconds,
    progressPercent,
    remainingLabel: formatRemaining(remainingMinutes),
    heroCountdown,
    heroUnit,
    isUrgent,
  };
}

function buildChoghadiyaTimeline(
  initialPeriod: SolarPeriod,
  currentSlot: number,
  observer: Observer,
  timeZone: string,
  count = 5,
): ChoghadiyaSlotItem[] {
  const slots: ChoghadiyaSlotItem[] = [];
  let activePeriod: SolarPeriod | null = initialPeriod;
  let slotCursor = currentSlot;

  for (let i = 0; i < count; i += 1) {
    if (!activePeriod) break;
    if (slotCursor >= 8) {
      const nextInstant = new Date(activePeriod.end.getTime() + 60_000);
      activePeriod = resolveSolarPeriod(nextInstant, observer, timeZone);
      if (!activePeriod) break;
      slotCursor = 0;
    }

    const span = activePeriod.end.getTime() - activePeriod.start.getTime();
    const slotMs = span / 8;
    const slotStart = new Date(activePeriod.start.getTime() + slotCursor * slotMs);
    const slotEnd = new Date(activePeriod.start.getTime() + (slotCursor + 1) * slotMs);

    const dayStart = DAY_CHOGHADIYA_START[activePeriod.weekday];
    const chogIdx = activePeriod.isNight
      ? (((dayStart + 5 - 2 * slotCursor) % 7) + 7) % 7
      : (dayStart + slotCursor) % 7;
    const entry = CHOGHADIYA_CYCLE[chogIdx];

    slots.push({
      id: `${activePeriod.isNight ? "night" : "day"}-${slotCursor}-${slotStart.getTime()}`,
      name: entry.name,
      meaning: entry.meaning,
      advice: entry.advice,
      quality: entry.quality,
      qualityLabel: QUALITY_LABELS[entry.quality],
      timeRange: `${formatClock(slotStart, timeZone)} → ${formatClock(slotEnd, timeZone)}`,
      startTimeLabel: formatClock(slotStart, timeZone),
      isCurrent: i === 0,
      isNight: activePeriod.isNight,
    });

    slotCursor += 1;
  }

  return slots;
}

function buildPlainVerdict(
  chogName: string,
  chogAdvice: string,
  chogQuality: TransitQuality,
  horaLord: string,
  horaQuality: TransitQuality,
): { verdictText: string; verdictQuality: TransitQuality } {
  if (chogQuality === "good" && horaQuality === "good") {
    return {
      verdictText: `Right now: favourable. ${chogName} Choghadiya and ${horaLord} Hora align well for new starts and key decisions.`,
      verdictQuality: "good",
    };
  }
  if (chogQuality === "good") {
    return {
      verdictText: `Right now: mostly good. ${chogName} is ${chogAdvice}; pace demanding work with ${horaLord} Hora.`,
      verdictQuality: "good",
    };
  }
  if (chogQuality === "neutral") {
    return {
      verdictText: "Right now: neutral. Fine for routine work and travel, avoid big signings.",
      verdictQuality: "neutral",
    };
  }
  if (horaQuality === "good") {
    return {
      verdictText: `Right now: mixed, lean cautious. ${chogName} says to ${chogAdvice}; ${horaLord} Hora supports steady routine tasks.`,
      verdictQuality: "neutral",
    };
  }
  return {
    verdictText: `Right now: avoid new starts. ${chogName} Choghadiya and ${horaLord} Hora favour wrapping up ongoing work or planning.`,
    verdictQuality: "avoid",
  };
}

export function computeLiveRunningNow(
  now: Date,
  city: PanchangCity,
): LiveRunningNowItem[] | null {
  try {
    const tz = city.timeZone;
    const observer = new Observer(city.lat, city.lon, 0);
    const period = resolveSolarPeriod(now, observer, tz);
    if (!period) return null;

    const { year, month, day } = getLocalDateParts(now, tz);
    const localMidnightMs =
      Date.UTC(year, month - 1, day) - getTimeZoneOffsetMs(now, tz);

    // ---- Tithi (true Moon–Sun elongation) ----
    const phase = MoonPhase(now);
    const tithiIdx = Math.floor(phase / 12) % 30;
    const tithiStart =
      SearchMoonPhase(tithiIdx * 12, new Date(now.getTime() - 2 * DAY_MS), 3)?.date ?? null;
    const tithiEnd =
      SearchMoonPhase(((tithiIdx + 1) * 12) % 360, now, 3)?.date ?? null;
    const isShukla = tithiIdx < 15;
    const tithiNum = (tithiIdx % 15) + 1;
    const tithiName =
      tithiIdx === 14 ? "Purnima" : tithiIdx === 29 ? "Amavasya" : TITHI_NAMES[tithiIdx % 15];

    // ---- Choghadiya (8 equal slots of the day or night) ----
    const span = period.end.getTime() - period.start.getTime();
    const chogSlotMs = span / 8;
    const chogSlot = Math.min(
      7,
      Math.floor((now.getTime() - period.start.getTime()) / chogSlotMs),
    );
    const dayStart = DAY_CHOGHADIYA_START[period.weekday];
    const chogIdx = period.isNight
      ? (((dayStart + 5 - 2 * chogSlot) % 7) + 7) % 7
      : (dayStart + chogSlot) % 7;
    const chog = CHOGHADIYA_CYCLE[chogIdx];
    const chogStart = new Date(period.start.getTime() + chogSlot * chogSlotMs);
    const chogEnd = new Date(period.start.getTime() + (chogSlot + 1) * chogSlotMs);

    // ---- Hora (12 equal planetary hours of the day or night) ----
    const horaSlotMs = span / 12;
    const horaSlot = Math.min(
      11,
      Math.floor((now.getTime() - period.start.getTime()) / horaSlotMs),
    );
    const horaCount = (period.isNight ? 12 : 0) + horaSlot;
    const horaLord =
      HORA_ORDER[(WEEKDAY_LORD_INDEX[period.weekday] + horaCount) % 7];
    const horaStart = new Date(period.start.getTime() + horaSlot * horaSlotMs);
    const horaEnd = new Date(period.start.getTime() + (horaSlot + 1) * horaSlotMs);

    const chogRange = `${formatClock(chogStart, tz)} → ${formatClock(chogEnd, tz)}`;
    const horaRange = `${formatClock(horaStart, tz)} → ${formatClock(horaEnd, tz)}`;

    const choghadiyaTimeline = buildChoghadiyaTimeline(
      period,
      chogSlot,
      observer,
      tz,
      5,
    );
    const nextChog = choghadiyaTimeline[1];
    const horaQuality: TransitQuality = HORA_QUALITY[horaLord] ?? "neutral";
    const nextHoraLord =
      HORA_ORDER[(WEEKDAY_LORD_INDEX[period.weekday] + horaCount + 1) % 7];
    const { verdictText, verdictQuality } = buildPlainVerdict(
      chog.name,
      chog.advice,
      chog.quality,
      horaLord,
      horaQuality,
    );

    const tithiQuality: TransitQuality =
      tithiNum === 4 || tithiNum === 9 || tithiNum === 14
        ? "avoid"
        : tithiNum === 1 || tithiNum === 6 || tithiNum === 8 || tithiNum === 12 || tithiIdx === 29
          ? "neutral"
          : "good";

    const nextTithiIdx = (tithiIdx + 1) % 30;
    const nextTithiName =
      nextTithiIdx === 14
        ? "Purnima"
        : nextTithiIdx === 29
          ? "Amavasya"
          : TITHI_NAMES[nextTithiIdx % 15];

    const items: LiveRunningNowItem[] = [];

    if (tithiStart && tithiEnd) {
      const endWithDate = formatClockAndDate(tithiEnd, tz);
      items.push(
        buildWindowItem(
          {
            id: "tithi",
            label: "Tithi",
            title: tithiName,
            subtitle: `${isShukla ? "Shukla" : "Krishna"} Paksha · ${tithiNum} of 15`,
            badge: isShukla ? "Shukla" : "Krishna",
            badgeSubtext: `till ${endWithDate}`,
            endDateLabel: `till ${endWithDate}`,
            pakshaStep: tithiNum,
            quality: tithiQuality,
            qualityLabel: QUALITY_LABELS[tithiQuality],
            nextUpText: `Next: ${nextTithiName}, from ${endWithDate}`,
            verdictText,
            verdictQuality,
          },
          tithiStart,
          tithiEnd,
          now,
          localMidnightMs,
        ),
      );
    }

    items.push(
      buildWindowItem(
        {
          id: "choghadiya",
          label: "Choghadiya",
          title: chogRange,
          subtitle: `${period.isNight ? "Night" : "Day"} window · ${chog.advice}`,
          badge: chog.name,
          badgeSubtext: chog.meaning,
          timeRange: chogRange,
          quality: chog.quality,
          qualityLabel: QUALITY_LABELS[chog.quality],
          nextUpText: nextChog
            ? `Next: ${nextChog.name} at ${nextChog.startTimeLabel} (${nextChog.quality})`
            : undefined,
          choghadiyaTimeline,
          verdictText,
          verdictQuality,
        },
        chogStart,
        chogEnd,
        now,
        localMidnightMs,
      ),
    );

    items.push(
      buildWindowItem(
        {
          id: "hora",
          label: "Hora",
          title: horaRange,
          subtitle: `${period.isNight ? "Night" : "Day"} planetary hour lord`,
          badge: horaLord,
          badgeSubtext: "Planetary hour",
          timeRange: horaRange,
          quality: horaQuality,
          qualityLabel: QUALITY_LABELS[horaQuality],
          nextUpText: `Next: ${nextHoraLord} at ${formatClock(horaEnd, tz)}`,
          verdictText,
          verdictQuality,
        },
        horaStart,
        horaEnd,
        now,
        localMidnightMs,
      ),
    );

    return items;
  } catch {
    return null;
  }
}
