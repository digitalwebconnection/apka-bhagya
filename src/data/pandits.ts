export type PanditStatus = "Online" | "Busy" | "Offline";

export interface PanditProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  specialties: string[];
  languages: string[];
  experience: string;
  status: PanditStatus;
  whatsappNumber: string;
  phoneNumber: string;
}

const DEFAULT_WHATSAPP =
  import.meta.env.VITE_PANDIT_WHATSAPP?.trim() || "919999900000";
const DEFAULT_PHONE =
  import.meta.env.VITE_PANDIT_PHONE?.trim() || "+919999900000";

export const PANDIT_CONFIG = {
  /** Toggle to false to hide the Talk to a Pandit section until real pandits are onboarded. */
  enabled: true,
  defaultWhatsAppNumber: DEFAULT_WHATSAPP,
  defaultPhoneNumber: DEFAULT_PHONE,
} as const;

/**
 * Placeholder pandit profiles for the MVP.
 * Replace with verified pandit records and real contact numbers before launch.
 */
export const PANDIT_PROFILES: PanditProfile[] = [
  {
    id: "pandit-placeholder-1",
    name: "Pandit A. (Sample)",
    initials: "PA",
    role: "Vedic Kundli & Dasha",
    specialties: ["Kundli", "Career", "Timing"],
    languages: ["Hindi", "English"],
    experience: "12+ yrs",
    status: "Online",
    whatsappNumber: DEFAULT_WHATSAPP,
    phoneNumber: DEFAULT_PHONE,
  },
  {
    id: "pandit-placeholder-2",
    name: "Acharya B. (Sample)",
    initials: "AB",
    role: "Marriage & Compatibility",
    specialties: ["Marriage", "Kundli", "Guna Milan"],
    languages: ["Hindi", "Gujarati"],
    experience: "15+ yrs",
    status: "Online",
    whatsappNumber: DEFAULT_WHATSAPP,
    phoneNumber: DEFAULT_PHONE,
  },
  {
    id: "pandit-placeholder-3",
    name: "Jyotishi C. (Sample)",
    initials: "JC",
    role: "Vastu & Muhurat",
    specialties: ["Vastu", "Muhurat", "Career"],
    languages: ["Hindi", "English", "Gujarati"],
    experience: "9+ yrs",
    status: "Busy",
    whatsappNumber: DEFAULT_WHATSAPP,
    phoneNumber: DEFAULT_PHONE,
  },
  {
    id: "pandit-placeholder-4",
    name: "Shastri D. (Sample)",
    initials: "SD",
    role: "Panchang & Remedies",
    specialties: ["Kundli", "Marriage", "Vastu"],
    languages: ["Sanskrit", "Hindi", "English"],
    experience: "18+ yrs",
    status: "Offline",
    whatsappNumber: DEFAULT_WHATSAPP,
    phoneNumber: DEFAULT_PHONE,
  },
];

export function getWhatsAppDeepLink(
  whatsappNumber: string,
  panditName?: string,
): string {
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "");
  const greeting = panditName
    ? `Namaste! I would like to consult with ${panditName} regarding my astrology reading.`
    : "Namaste! I would like to chat with a Pandit about my kundli and guidance.";
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(greeting)}`;
}
