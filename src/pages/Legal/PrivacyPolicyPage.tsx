import { ShieldCheck } from 'lucide-react'
import { BRAND_NAME, CONTACT_INFO } from '../../config/site'
import LegalPageLayout, { type LegalSectionItem } from './LegalPageLayout'

const SECTIONS: LegalSectionItem[] = [
  {
    id: 'information-we-collect',
    title: 'Information You Provide',
    paragraphs: [
      'When you use our Vedic astrology calculators (such as Janma Kundli, Kundli Matching, Vimshottari Dasha, Love Calculator, Business Partner Match, or Relocation Score), you may enter birth details including name, date of birth, birth time, and birth location.',
      'We only request the details strictly required to compute planetary positions, Nakshatras, and astrological charts.',
    ],
    bullets: [
      'Birth date, time, and city coordinates for ephemeris and Lagna calculations.',
      'Optional theme preference (Day or Night mode) stored locally in your browser.',
      'Contact details only if you voluntarily reach out via email or WhatsApp.',
    ],
  },
  {
    id: 'local-processing',
    title: 'Browser-First Processing & Storage',
    paragraphs: [
      'Apka Bhagya performs astrological calculations directly in your browser using astronomical ephemeris models. Your birth chart inputs may be temporarily saved in your browser’s localStorage or sessionStorage so your report remains available if you refresh the page.',
      'We do not sell, rent, or trade your personal birth details or compatibility reports to third-party advertisers or data brokers.',
    ],
  },
  {
    id: 'cookies-and-preferences',
    title: 'Cookies & Local Preferences',
    paragraphs: [
      'We use minimal browser storage (such as the astro-theme-mode key) to remember your preferred Day (light) or Night (dark) display mode and recent calculator inputs.',
      'You can clear your browser storage at any time to remove saved chart inputs and preferences.',
    ],
  },
  {
    id: 'third-party-services',
    title: 'Third-Party Links & Resources',
    paragraphs: [
      'Our website may load typography (such as Google Fonts) or link to external communication channels like WhatsApp or email. Those third-party services operate under their own respective privacy policies.',
    ],
  },
  {
    id: 'your-rights',
    title: 'Your Control & Contact',
    paragraphs: [
      `You can clear locally stored birth details from your browser at any time. If you have questions about how your information is handled or wish to request deletion of any correspondence, please contact us at ${CONTACT_INFO.email}.`,
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      titlePrefix="Privacy"
      titleHighlight="Policy"
      metaTitle={`Privacy Policy | ${BRAND_NAME}`}
      metaDescription="Learn how Apka Bhagya handles your birth details, browser storage, theme preferences, and personal privacy."
      badge="Privacy & Data Care"
      icon={ShieldCheck}
      lastUpdated="December 2026"
      intro="Your birth details are personal. Here is how Apka Bhagya collects, processes, and protects your information across all Vedic astrology tools."
      sections={SECTIONS}
    />
  )
}
