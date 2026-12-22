import {
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  Compass,
  Eye,
  Flower2,
  Globe2,
  Heart,
  HeartHandshake,
  Hourglass,
  Languages,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Target,
  UserCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { PATHS } from "../../routes/paths";
import type {
  AboutFinalCtaData,
  AboutHeroData,
  AboutSeoMeta,
  LifeAtApkaBhagyaData,
  MissionVisionData,
  OurStoryData,
  WeGotYourBackData,
  WhatWeDoData,
  WhoWeAreData,
  WhyApkaBhagyaData,
} from "./about.types";

export const ABOUT_SEO: AboutSeoMeta = {
  title: "About Apka Bhagya | Ancient Vedic Wisdom, Made Simple",
  description:
    "Learn how Apka Bhagya brings free Vedic Kundli, accurate Dashas, daily Panchang, and verified pandit consultations together in plain, respectful language.",
};

export const ABOUT_HERO_DATA: AboutHeroData = {
  badge: "About Us",
  titleLeading: "Ancient Vedic wisdom,",
  titleAccent: "made simple",
  subtext:
    "Free Kundli, accurate planetary predictions, and guidance from real pundits — all in one calm, trustworthy place.",
  primaryCta: {
    label: "Get Free Kundli",
    to: PATHS.services.kundli,
  },
  secondaryCta: {
    label: "Talk to Pandit",
    to: PATHS.contact,
  },
  trustItems: [
    { id: "trusted", label: "Trusted by Millions", icon: ShieldCheck },
    { id: "pandits", label: "Expert Pandits", icon: Star },
    { id: "insights", label: "Instant Insights", icon: Zap },
  ],
  chartAlt:
    "3D golden Vedic zodiac wheel with glowing Om emblem, twelve colorful zodiac tiles, orbital rings, and circular pedestal",
  floatingChips: [
    {
      id: "accurate-kundli",
      label: "Accurate Kundli",
      icon: Sparkles,
      position: "top-left",
    },
    {
      id: "detailed-reports",
      label: "Detailed Reports",
      icon: BarChart3,
      position: "top-right",
    },
    {
      id: "free-tools",
      label: "Free Tools",
      icon: Flower2,
      position: "bottom-left",
    },
  ],
};

export const WHO_WE_ARE_DATA: WhoWeAreData = {
  heading: {
    eyebrow: "WHO WE ARE",
    title: "A modern home for classical Jyotish",
    subtext:
      "Built for seekers who want honest planetary clarity without fear or clutter.",
  },
  intro:
    "Apka Bhagya is a Vedic astrology platform where traditional Parashari calculations meet clear, everyday language. Whether you are checking today’s Tithi, exploring your birth chart, or consulting a seasoned pandit before a major decision, every tool is designed to be fast, free at its core, and deeply respectful of your privacy.",
  chips: [
    { id: "vedic", label: "Vedic astrology", icon: Sun },
    { id: "free-tools", label: "Free tools", icon: Sparkles },
    { id: "verified-pandits", label: "Verified pandits", icon: UserCheck },
    { id: "multi-language", label: "Multi-language", icon: Languages },
  ],
  imageSrc: "/images/about/who-we-are.svg",
  imageAlt:
    "Sacred golden star geometry and orbital rings representing Apka Bhagya",
};

export const OUR_STORY_DATA: OurStoryData = {
  heading: {
    eyebrow: "OUR STORY",
    title: "Why we started Apka Bhagya",
    subtext:
      "Replacing dense jargon and paywalled charts with clarity and human warmth.",
  },
  paragraphs: [
    "For most people, exploring Vedic astrology feels unnecessarily hard. Online reports are packed with unexplained Sanskrit terms, basic Kundli features are locked behind sudden paywalls, and fear-driven predictions overshadow thoughtful guidance.",
    "Apka Bhagya began with a simple idea: keep astronomical precision uncompromised, explain every house and Dasha in plain words, and connect families with verified pandits who listen with empathy.",
  ],
  quote:
    "“Astrology should illuminate your path with calm—never cloud it with fear.”",
  milestones: [
    {
      id: "idea",
      step: "01",
      phase: "Idea",
      title: "Spotting the clarity gap",
      summary:
        "Interviewed hundreds of seekers frustrated by confusing charts and paid gates.",
    },
    {
      id: "build",
      step: "02",
      phase: "Build",
      title: "Classical math, modern engine",
      summary:
        "Engineered Swiss Ephemeris & Lahiri Ayanamsa calculations with plain-language insights.",
    },
    {
      id: "launch",
      step: "03",
      phase: "Launch",
      title: "Free core tools for everyone",
      summary:
        "Opened Kundli, Kundli Match, Panchang, and Dasha tools to the public at zero cost.",
    },
    {
      id: "growth",
      step: "04",
      phase: "Growth",
      title: "Real pandits, trusted daily",
      summary:
        "Onboarded verified Vedic scholars across languages for private 1-on-1 guidance.",
    },
  ],
};

export const WHAT_WE_DO_DATA: WhatWeDoData = {
  heading: {
    eyebrow: "WHAT WE DO",
    title: "Everything you need, in one place",
    subtext:
      "Explore eight precision Vedic tools crafted for daily timing and life milestones.",
  },
  items: [
    {
      id: "kundli",
      title: "Kundli",
      description:
        "Complete birth chart with Lagna, Navamsa, and planetary degrees.",
      icon: Sun,
      to: PATHS.services.kundli,
      linkLabel: "Open Kundli",
    },
    {
      id: "kundli-match",
      title: "Kundli Match",
      description:
        "Ashtakoota 36-Guna compatibility and Mangal Dosha insights.",
      icon: HeartHandshake,
      to: PATHS.services.kundliMatch,
      linkLabel: "Match Charts",
    },
    {
      id: "daily-horoscope",
      title: "Daily Horoscope",
      description:
        "Daily zodiac guidance aligned with live lunar and solar transits.",
      icon: Sparkles,
      to: PATHS.services.dailyHoroscope,
      linkLabel: "Read Today",
    },
    {
      id: "daily-tithi",
      title: "Daily Tithi",
      description:
        "Live Panchang with Nakshatra, Abhijit Muhurat, and Rahu Kaal.",
      icon: CalendarDays,
      to: PATHS.services.dailyTithi,
      linkLabel: "View Panchang",
    },
    {
      id: "dasha",
      title: "Dasha",
      description:
        "Vimshottari Mahadasha and Antardasha timelines mapped clearly.",
      icon: Hourglass,
      to: PATHS.services.dasha,
      linkLabel: "Check Dasha",
    },
    {
      id: "love-calculator",
      title: "Love Calculator",
      description: "Emotional synergy and compatibility snapshot for couples.",
      icon: Heart,
      to: PATHS.services.loveCalculator,
      linkLabel: "Check Harmony",
    },
    {
      id: "business-partner-match",
      title: "Business Partner Match",
      description:
        "Evaluate co-founder trust, roles, and shared growth cycles.",
      icon: Briefcase,
      to: PATHS.services.businessPartnerMatch,
      linkLabel: "Compare Partners",
    },
    {
      id: "relocation-score",
      title: "Relocation Score",
      description:
        "Find cities aligned with your career, health, and peace of mind.",
      icon: MapPin,
      to: PATHS.services.relocationScore,
      linkLabel: "Score Cities",
    },
  ],
};

export const MISSION_VISION_DATA: MissionVisionData = {
  heading: {
    eyebrow: "MISSION & VISION",
    title: "Guided by purpose and long-term trust",
    subtext: "Every tool and consultation is shaped by two clear commitments.",
  },
  items: [
    {
      id: "mission",
      title: "Our Mission",
      description:
        "Make accurate Vedic astrology accessible to everyone—offering reliable birth charts, daily timings, and clear interpretations without jargon or hidden paywalls.",
      icon: Target,
    },
    {
      id: "vision",
      title: "Our Vision",
      description:
        "Become the most trusted astrology platform in India—recognized for astronomical precision, ethical pandits, and guidance that empowers real-life choices.",
      icon: Eye,
    },
  ],
};

export const WHY_APKA_BHAGYA_DATA: WhyApkaBhagyaData = {
  heading: {
    eyebrow: "WHY APKA BHAGYA",
    title: "Thoughtfully built for clarity and trust",
    subtext:
      "Six standards we uphold across every chart, transit, and consultation.",
  },
  items: [
    {
      id: "accurate-calculations",
      title: "Accurate calculations",
      description:
        "Lahiri Ayanamsa and astronomical ephemeris precision down to the arc-minute.",
      icon: Compass,
    },
    {
      id: "free-core-tools",
      title: "Free core tools",
      description:
        "Generate full Kundlis, Panchang, and Dasha timelines without paywalls.",
      icon: Wallet,
    },
    {
      id: "simple-language",
      title: "Simple language",
      description:
        "Every house, yoga, and transit explained in clear, everyday words.",
      icon: BookOpen,
    },
    {
      id: "verified-astrologers",
      title: "Verified astrologers",
      description:
        "Experienced pandits vetted for classical lineage and ethical counsel.",
      icon: UserCheck,
    },
    {
      id: "privacy-first",
      title: "Privacy-first",
      description:
        "Your birth details and personal questions stay encrypted and confidential.",
      icon: Lock,
    },
    {
      id: "multiple-languages",
      title: "Multiple languages",
      description:
        "Explore insights and consult pandits across Hindi, English, and regional tongues.",
      icon: Languages,
    },
  ],
};

export const WE_GOT_YOUR_BACK_DATA: WeGotYourBackData = {
  heading: {
    eyebrow: "WE GOT YOUR BACK",
    title: "Real guidance whenever you need it",
    subtext:
      "Charts are only half the story—calm, private human support is always within reach.",
  },
  promiseText:
    "Whether you are navigating a career crossroads, planning a wedding muhurat, or simply seeking reassurance during a tough Dasha, our team and pandits stand beside you with patience and respect.",
  checklist: [
    "Pandit guidance via private chat and voice call",
    "Your birth details and questions stay strictly private",
    "Warm, jargon-free help in your preferred language",
    "Always available when important decisions can’t wait",
  ],
  supportCard: {
    badge: "Pandit Support",
    title: "Speak with a verified Vedic scholar",
    description:
      "Get thoughtful, confidential answers tailored to your exact Lagna and Dasha timeline—never rushed, never fear-based.",
    availabilityLabel: "Chat & Call · Daily 7 AM – 11 PM IST",
    ctaLabel: "Talk to Pandit",
    ctaTo: PATHS.contact,
  },
};

export const LIFE_AT_APKA_BHAGYA_DATA: LifeAtApkaBhagyaData = {
  heading: {
    eyebrow: "LIFE AT APKA BHAGYA",
    title: "The people and values behind the charts",
    subtext:
      "Vedic scholars, engineers, and designers united by respect for classical Jyotish.",
  },
  team: [
    {
      id: "pandit-raghav",
      name: "Pandit Raghav Shastri",
      role: "Lead Parashari Scholar · 14 yrs exp",
      bio: "Specializes in career Dashas and turning complex divisional charts into clear steps.",
      photoSrc: "/images/about/pandit-raghav.svg",
      photoAlt: "Portrait of Pandit Raghav Shastri",
    },
    {
      id: "acharya-meera",
      name: "Acharya Meera Joshi",
      role: "Kundli Matching & Family · 11 yrs exp",
      bio: "Guides couples and families through Ashtakoota harmony with empathy and balance.",
      photoSrc: "/images/about/acharya-meera.svg",
      photoAlt: "Portrait of Acharya Meera Joshi",
    },
    {
      id: "pandit-arvind",
      name: "Pandit Arvind Kulkarni",
      role: "Muhurat & Vimshottari · 18 yrs exp",
      bio: "Advises on auspicious timings, business launches, and long-term planetary cycles.",
      photoSrc: "/images/about/pandit-arvind.svg",
      photoAlt: "Portrait of Pandit Arvind Kulkarni",
    },
    {
      id: "jyotishi-kavita",
      name: "Jyotishi Kavita Nair",
      role: "Relocation & Prashna · 9 yrs exp",
      bio: "Helps seekers evaluate new cities, transitions, and practical remedies.",
      photoSrc: "/images/about/jyotishi-kavita.svg",
      photoAlt: "Portrait of Jyotishi Kavita Nair",
    },
  ],
  values: [
    {
      id: "authenticity",
      title: "Authenticity",
      description: "Rooted in classical Vedic texts without superstition.",
      icon: Sparkles,
    },
    {
      id: "accuracy",
      title: "Accuracy",
      description: "Verified astronomical calculations for every chart.",
      icon: ShieldCheck,
    },
    {
      id: "privacy",
      title: "Privacy",
      description: "Your birth details and questions remain strictly yours.",
      icon: Lock,
    },
    {
      id: "accessibility",
      title: "Accessibility",
      description: "Clear guidance built for seekers in every language.",
      icon: Globe2,
    },
  ],
};

export const ABOUT_FINAL_CTA_DATA: AboutFinalCtaData = {
  headlinePrefix: "Start with your ",
  headlineAccent: "free Kundli",
  description:
    "Generate your complete Vedic birth chart in seconds, or talk directly with a verified pandit for personalized clarity.",
  primaryCta: {
    label: "Get Free Kundli",
    to: PATHS.services.kundli,
  },
  secondaryCta: {
    label: "Talk to Pandit",
    to: PATHS.contact,
  },
};
