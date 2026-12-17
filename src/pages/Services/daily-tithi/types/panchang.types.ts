export type GhatiMode = "60" | "30";

export type MuhurtaPeriod = "day" | "night";

export type MuhurtaQuality = "favourable" | "avoid";

export type PanchangDetailIconKey =
  | "tithi"
  | "nakshatra"
  | "yoga"
  | "karana"
  | "paksha"
  | "weekday"
  | "shaka"
  | "vikram"
  | "ritu"
  | "amanta"
  | "purnimanta";

export type CelestialIconKey = "sunrise" | "sunset" | "moonrise" | "moonset";

export type EssentialIconKey = "moon" | "compass" | "leaf" | "sun";

export interface PanchangCity {
  id: string;
  name: string;
  state: string;
  country: string;
  displayName: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export interface CelestialTimeItem {
  id: CelestialIconKey;
  label: string;
  time: string;
}

export interface PanchangDetailItem {
  key: string;
  label: string;
  value: string;
  subtext?: string;
  icon: PanchangDetailIconKey;
}

export interface MuhurtaWindow {
  id: string;
  name: string;
  start: string;
  end: string;
  note: string;
  isHero?: boolean;
  startMinutes: number;
  endMinutes: number;
}

export type TransitQuality = "good" | "neutral" | "avoid";

export interface ChoghadiyaSlotItem {
  id: string;
  name: string;
  meaning: string;
  advice: string;
  quality: TransitQuality;
  qualityLabel: string;
  timeRange: string;
  startTimeLabel: string;
  isCurrent: boolean;
  isNight: boolean;
}

export interface RunningNowItem {
  id: "tithi" | "choghadiya" | "hora";
  label: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeSubtext?: string;
  timeRange?: string;
  startMinutes: number;
  endMinutes: number;
  totalMinutes: number;
  remainingMinutes: number;
  remainingSeconds?: number;
  progressPercent: number;
  quality?: TransitQuality;
  qualityLabel?: string;
  nextUpText?: string;
  pakshaStep?: number;
  endDateLabel?: string;
}

export interface LiveRunningNowItem extends RunningNowItem {
  remainingLabel: string;
  heroCountdown?: string;
  heroUnit?: string;
  isUrgent?: boolean;
  choghadiyaTimeline?: ChoghadiyaSlotItem[];
  verdictText?: string;
  verdictQuality?: TransitQuality;
}

export interface PlanetaryPosition {
  id: string;
  abbr: string;
  planet: string;
  rashi: string;
  rashiNumber: number;
  longitude: string;
  nakshatra: string;
  pada: number;
}

export interface DayEssentialItem {
  id: string;
  label: string;
  value: string;
  note: string;
  icon: EssentialIconKey;
}

export interface FestivalItem {
  date: string;
  name: string;
  tag?: string;
}

export interface DoGhatiMuhurtaItem {
  index: number;
  code: string;
  name: string;
  timeRange: string;
  startMinutes: number;
  endMinutes: number;
  quality: MuhurtaQuality;
  specialBadge?: string;
  period: MuhurtaPeriod;
}

export interface VedicClockState {
  formatted: string;
  ghati: number;
  pala: number;
  vipala: number;
  remainingText: string;
  dayProgressPercent: number;
  rahuStartPercent: number;
  rahuWidthPercent: number;
  abhijitStartPercent: number;
  abhijitWidthPercent: number;
  currentMinutes: number;
  modeLabel: string;
}

export interface PanchangData {
  city: PanchangCity;
  dateIso: string;
  formattedLongDate: string;
  formattedShortDate: string;
  sunrise: string;
  sunset: string;
  nextSunrise: string;
  moonrise: string;
  moonset: string;
  sunriseMinutes: number;
  sunsetMinutes: number;
  nextSunriseMinutes: number;
  referenceTimeMinutes: number;
  baseVedicSeconds: number;
  details: PanchangDetailItem[];
  celestialTimes: CelestialTimeItem[];
  auspiciousHero: MuhurtaWindow;
  auspiciousList: MuhurtaWindow[];
  inauspiciousHero: MuhurtaWindow;
  inauspiciousList: MuhurtaWindow[];
  runningNow: RunningNowItem[];
  planets: PlanetaryPosition[];
  lagnaSignNumber: number;
  tarabalam: string[];
  chandrabalam: string[];
  essentials: DayEssentialItem[];
  todayFestivals: FestivalItem[];
  upcomingFestivals: FestivalItem[];
  doGhatiDay: DoGhatiMuhurtaItem[];
  doGhatiNight: DoGhatiMuhurtaItem[];
}
