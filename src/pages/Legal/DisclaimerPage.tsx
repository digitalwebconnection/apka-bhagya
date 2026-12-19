import { AlertTriangle } from 'lucide-react'
import LegalPageLayout, { type LegalSectionItem } from './LegalPageLayout'

const SECTIONS: LegalSectionItem[] = [
  {
    id: 'informational-purpose',
    title: 'For Personal Insight & Spiritual Reflection',
    paragraphs: [
      'All Kundli charts, Guna Milan scores, Dasha timelines, daily horoscopes, love compatibility scores, business partner analyses, and relocation scores on Apka Bhagya are intended solely for personal reflection, cultural education, and spiritual guidance.',
      'Astrology is an interpretive tradition—it is not an exact predictive science and should never replace your own judgment and free will.',
    ],
  },
  {
    id: 'no-professional-advice',
    title: 'Not Medical, Legal, or Financial Advice',
    paragraphs: [
      'Nothing on this website constitutes professional medical, psychological, legal, financial, or investment advice.',
    ],
    bullets: [
      'Always consult a qualified physician or healthcare provider for medical or mental health concerns.',
      'Always consult a licensed financial advisor or attorney before making major business, legal, or relocation commitments.',
      'Compatibility scores (such as 36-Guna Milan or Love Score) are traditional indicators and should not be the sole basis for major life decisions.',
    ],
  },
  {
    id: 'calculation-accuracy',
    title: 'Accuracy of Astronomical & Jyotish Data',
    paragraphs: [
      'While we strive for precision using astronomical calculations and Lahiri Ayanamsa conventions, minor variations can occur depending on historical timezone rules, daylight saving adjustments, or approximate birth times.',
      'Even a few minutes of difference in birth time can shift the Ascendant (Lagna) or Divisional (Varga) charts.',
    ],
  },
  {
    id: 'personal-responsibility',
    title: 'Your Responsibility',
    paragraphs: [
      'By using Apka Bhagya, you acknowledge that all actions and life choices you make are entirely your own responsibility.',
    ],
  },
]

export default function DisclaimerPage() {
  return (
    <LegalPageLayout
      titlePrefix="Astrology"
      titleHighlight="Disclaimer"
      metaTitle="Disclaimer | Apka Bhagya"
      metaDescription="Important disclaimer regarding Vedic astrology readings, compatibility scores, and calculation accuracy on Apka Bhagya."
      badge="Important Notice"
      icon={AlertTriangle}
      lastUpdated="December 2026"
      intro="Astrology offers perspective, not certainty. Please read this disclaimer to understand the scope and limitations of our Vedic astrology tools."
      sections={SECTIONS}
    />
  )
}
