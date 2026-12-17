export interface LearnGuide {
  slug: string;
  title: string;
  category: "Foundations" | "Charts & Houses" | "Timing & Transits";
  readTime: string;
  summary: string;
  highlights: string[];
  body: string[];
}
