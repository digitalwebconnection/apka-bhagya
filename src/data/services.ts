import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  Heart,
  HeartHandshake,
  Hourglass,
  Sparkles,
  Sun,
} from 'lucide-react'

import { PATHS } from '../routes/paths'

export type ToolCategory = 'All' | 'Charts' | 'Matching' | 'Daily'

export type ToolPreviewKey =
  | 'kundli'
  | 'matching'
  | 'tithi'
  | 'dasha'
  | 'horoscope'
  | 'love'
  | 'partner'
  | 'relocation'
  | 'learn'

export interface ConstellationPosition {
  x: number
  y: number
}

export interface AstrologyService {
  slug: string
  path: string
  name: string
  description: string
  tag: string
  category: Exclude<ToolCategory, 'All'>
  icon: LucideIcon
  featured: boolean
  previewKey: ToolPreviewKey
  related: string[]
  constellationPos: ConstellationPosition
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  'All',
  'Charts',
  'Matching',
  'Daily',
]

export const ASTROLOGY_SERVICES: AstrologyService[] = [
  {
    slug: 'kundli',
    path: PATHS.services.kundli,
    name: 'Kundli',
    description:
      'Complete Vedic birth chart with Lagna, houses, and planetary degrees.',
    tag: 'Most used',
    category: 'Charts',
    icon: Sun,
    featured: true,
    previewKey: 'kundli',
    related: [
      'kundli-match',
      'dasha',
      'learn',
      'daily-horoscope',
    ],
    constellationPos: { x: 14, y: 26 },
  },
  {
    slug: 'kundli-match',
    path: PATHS.services.kundliMatch,
    name: 'Kundli Match',
    description:
      'Ashtakoota compatibility & 36-Guna score for marriage harmony.',
    tag: '36 Gunas',
    category: 'Matching',
    icon: HeartHandshake,
    featured: true,
    previewKey: 'matching',
    related: ['kundli', 'love-calculator', 'business-partner-match'],
    constellationPos: { x: 32, y: 15 },
  },
  {
    slug: 'daily-tithi',
    path: PATHS.services.dailyTithi,
    name: 'Daily Tithi',
    description:
      'Live Tithi, Moon phase, Nakshatra, and Shubh Muhurat windows.',
    tag: 'Updated daily',
    category: 'Daily',
    icon: Calendar,
    featured: true,
    previewKey: 'tithi',
    related: ['daily-horoscope', 'kundli', 'dasha'],
    constellationPos: { x: 52, y: 27 },
  },
  {
    slug: 'dasha',
    path: PATHS.services.dasha,
    name: 'Dasha',
    description:
      '120-year Vimshottari Mahadasha and Antardasha planetary timeline.',
    tag: 'Life cycles',
    category: 'Charts',
    icon: Hourglass,
    featured: true,
    previewKey: 'dasha',
    related: ['kundli', 'daily-tithi', 'relocation-score'],
    constellationPos: { x: 70, y: 15 },
  },
  {
    slug: 'daily-horoscope',
    path: PATHS.services.dailyHoroscope,
    name: 'Daily Horoscope',
    description:
      'Personalized sign-by-sign transit guidance for your day ahead.',
    tag: 'Daily read',
    category: 'Daily',
    icon: Sparkles,
    featured: true,
    previewKey: 'horoscope',
    related: ['daily-tithi', 'kundli', 'love-calculator'],
    constellationPos: { x: 86, y: 28 },
  },
  {
    slug: 'love-calculator',
    path: PATHS.services.loveCalculator,
    name: 'Love Calculator',
    description: 'Venus, Moon, and Mars synastry score for romantic chemistry.',
    tag: 'Synastry',
    category: 'Matching',
    icon: Heart,
    featured: true,
    previewKey: 'love',
    related: ['kundli-match', 'daily-horoscope', 'business-partner-match'],
    constellationPos: { x: 22, y: 70 },
  },
  {
    slug: 'business-partner-match',
    path: PATHS.services.businessPartnerMatch,
    name: 'Business Partner Match',
    description: 'Mercury and Saturn alignment for co-founders and ventures.',
    tag: 'Ventures',
    category: 'Matching',
    icon: Briefcase,
    featured: false,
    previewKey: 'partner',
    related: ['kundli-match', 'love-calculator', 'relocation-score'],
    constellationPos: { x: 44, y: 76 },
  },
  {
    slug: 'relocation-score',
    path: PATHS.services.relocationScore,
    name: 'Relocation Score',
    description:
      'Astrocartography lines to find your most supportive cities.',
    tag: 'Travel',
    category: 'Charts',
    icon: Compass,
    featured: false,
    previewKey: 'relocation',
    related: [
      'dasha',
      'business-partner-match',
      'learn',
    ],
    constellationPos: { x: 66, y: 66 },
  },
  {
    slug: 'learn',
    path: PATHS.services.learn,
    name: 'Learn',
    description:
      'Plain-language guides to houses, Grahas, Nakshatras, and Yogas.',
    tag: 'Guides',
    category: 'Daily',
    icon: BookOpen,
    featured: false,
    previewKey: 'learn',
    related: ['kundli', 'relocation-score'],
    constellationPos: { x: 84, y: 74 },
  },
]
