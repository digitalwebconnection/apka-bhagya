import type { LucideIcon } from "lucide-react";

export interface AboutSeoMeta {
  title: string;
  description: string;
}

export interface SectionHeadingData {
  eyebrow: string;
  title: string;
  subtext?: string;
}

export interface AboutCtaLink {
  label: string;
  to: string;
}

export interface HeroFloatingChip {
  id: string;
  label: string;
  icon: LucideIcon;
  position: "top-left" | "top-right" | "bottom-left";
}

export interface HeroTrustItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface AboutHeroData {
  badge: string;
  titleLeading: string;
  titleAccent: string;
  subtext: string;
  primaryCta: AboutCtaLink;
  secondaryCta: AboutCtaLink;
  trustItems: readonly HeroTrustItem[];
  chartAlt: string;
  floatingChips: readonly HeroFloatingChip[];
}

export interface WhoWeAreData {
  heading: SectionHeadingData;
  intro: string;
  chips: readonly {
    id: string;
    label: string;
    icon: LucideIcon;
  }[];
  imageSrc: string;
  imageAlt: string;
}

export interface StoryMilestone {
  id: string;
  step: string;
  phase: string;
  title: string;
  summary: string;
}

export interface OurStoryData {
  heading: SectionHeadingData;
  paragraphs: readonly string[];
  quote: string;
  milestones: readonly StoryMilestone[];
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  to?: string;
  linkLabel?: string;
}

export interface WhatWeDoData {
  heading: SectionHeadingData;
  items: readonly FeatureItem[];
}

export interface MissionVisionItem {
  id: "mission" | "vision";
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface MissionVisionData {
  heading: SectionHeadingData;
  items: readonly MissionVisionItem[];
}

export interface WhyApkaBhagyaData {
  heading: SectionHeadingData;
  items: readonly FeatureItem[];
}

export interface WeGotYourBackData {
  heading: SectionHeadingData;
  promiseText: string;
  checklist: readonly string[];
  supportCard: {
    badge: string;
    title: string;
    description: string;
    availabilityLabel: string;
    ctaLabel: string;
    ctaTo: string;
  };
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoSrc: string;
  photoAlt: string;
}

export interface LifeAtApkaBhagyaData {
  heading: SectionHeadingData;
  team: readonly TeamMember[];
  values: readonly FeatureItem[];
}

export interface AboutFinalCtaData {
  headlinePrefix: string;
  headlineAccent: string;
  description: string;
  primaryCta: AboutCtaLink;
  secondaryCta: AboutCtaLink;
}
