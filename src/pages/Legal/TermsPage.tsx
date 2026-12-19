import { FileText } from 'lucide-react'
import LegalPageLayout, { type LegalSectionItem } from './LegalPageLayout'

const SECTIONS: LegalSectionItem[] = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By accessing or using Apka Bhagya, its Vedic astrology calculators, Panchang, Horoscope readings, or educational guides, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please discontinue using the site.',
    ],
  },
  {
    id: 'service-scope',
    title: 'Scope of Astrology Tools',
    paragraphs: [
      'Apka Bhagya provides automated Vedic astrology calculations based on classical Jyotish and Lahiri Ayanamsa principles, including Janma Kundli, Ashtakoota Guna Milan, Vimshottari Dasha, Daily Tithi, and compatibility reports.',
    ],
    bullets: [
      'Tools are provided for personal insight, reflection, and educational purposes.',
      'Results depend on the accuracy of the birth date, time, and place you enter.',
      'We may update, refine, or discontinue individual tools or features without prior notice.',
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable Use',
    paragraphs: [
      'You agree to use this website lawfully and respectfully. You may not attempt to disrupt, scrape at scale, reverse-engineer, or overload our services or infrastructure.',
    ],
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    paragraphs: [
      'All visual designs, 3D scenes, editorial text, brand marks, and software code on Apka Bhagya are owned by or licensed to Apka Bhagya. You may share links to your personal reports, but you may not republish or commercially redistribute site content without permission.',
    ],
  },
  {
    id: 'limitation-of-liability',
    title: 'Limitation of Liability',
    paragraphs: [
      'Apka Bhagya is provided on an "as is" and "as available" basis without warranties of any kind. To the fullest extent permitted by law, Apka Bhagya shall not be liable for any direct, indirect, or consequential decisions or damages arising from the use of our astrological reports.',
    ],
  },
]

export default function TermsPage() {
  return (
    <LegalPageLayout
      titlePrefix="Terms of"
      titleHighlight="Service"
      metaTitle="Terms of Service | Apka Bhagya"
      metaDescription="Read the Terms of Service governing the use of Apka Bhagya's Vedic astrology calculators, reports, and guides."
      badge="Terms & Conditions"
      icon={FileText}
      lastUpdated="December 2026"
      intro="Please review these terms carefully before using Apka Bhagya’s birth chart generators, compatibility tools, and daily Panchang."
      sections={SECTIONS}
    />
  )
}
