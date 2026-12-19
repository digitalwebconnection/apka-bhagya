import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import Section from '../../components/ui/Section'
import SparklesText from '../../components/ui/SparklesText'
import { useTheme } from '../../hooks/useTheme'
import { PATHS } from '../../routes/paths'

export interface LegalSectionItem {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

interface LegalPageLayoutProps {
  titlePrefix?: string
  titleHighlight: string
  metaTitle: string
  metaDescription: string
  badge: string
  icon: LucideIcon
  lastUpdated: string
  intro: string
  sections: LegalSectionItem[]
}

const LEGAL_NAV = [
  { to: PATHS.privacyPolicy, label: 'Privacy Policy' },
  { to: PATHS.terms, label: 'Terms of Service' },
  { to: PATHS.disclaimer, label: 'Disclaimer' },
]

export default function LegalPageLayout({
  titlePrefix,
  titleHighlight,
  metaTitle,
  metaDescription,
  badge,
  icon: Icon,
  lastUpdated,
  intro,
  sections,
}: LegalPageLayoutProps) {
  const { pathname } = useLocation()
  const { isNight } = useTheme()

  useEffect(() => {
    const prevTitle = document.title
    document.title = metaTitle

    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.name = 'description'
      document.head.appendChild(metaDesc)
    }
    metaDesc.content = metaDescription

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${window.location.origin}${pathname}`

    window.scrollTo(0, 0)

    return () => {
      document.title = prevTitle
    }
  }, [metaTitle, metaDescription, pathname])

  return (
    <Section surface="base" className="relative overflow-hidden py-16 md:py-24">
      {/* Ambient theme-aware glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-96 w-3xl -translate-x-1/2 rounded-full bg-radial from-gold/20 via-gold/5 to-transparent blur-3xl dark:from-gold/12"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        {/* Top legal switcher pills */}
        <nav aria-label="Legal pages" className="mb-8 flex flex-wrap items-center gap-2">
          {LEGAL_NAV.map(({ to, label }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-primary bg-(--tone-brown-soft) text-primary-text'
                    : 'border-(--tone-border) bg-(--tone-card) text-(--tone-body) hover:border-primary/60 hover:text-(--tone-text)'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Hero header */}
        <div className="rounded-3xl border border-(--tone-border) bg-(--tone-card) p-7 shadow-card sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-md border border-(--tone-border) bg-(--tone-brown-soft) px-3 py-1 text-xs font-semibold text-primary-text">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{badge}</span>
            </div>

            <span className="text-xs font-medium tracking-wider text-(--tone-body) uppercase">
              Last updated: {lastUpdated}
            </span>
          </div>

          <h1 className="mt-5 font-heading text-4xl leading-[1.08] font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:text-[3.4rem]">
            {titlePrefix ? <>{titlePrefix} </> : null}
            <SparklesText
              sparklesCount={6}
              colors={{
                first: isNight ? '#FACC15' : '#D97706',
                second: isNight ? '#FDE047' : '#FFB002',
              }}
              className="inline-block"
            >
              <span
                className={
                  isNight
                    ? 'bg-linear-to-r from-[#FDE047] via-[#FACC15] to-[#D97706] bg-clip-text italic text-transparent'
                    : 'bg-linear-to-r from-[#D97706] via-[#9A5B25] to-brown bg-clip-text italic text-transparent'
                }
              >
                {titleHighlight}
              </span>
            </SparklesText>
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-(--tone-body) sm:text-lg">
            {intro}
          </p>
        </div>

        {/* Content cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {sections.map((section, idx) => {
            const isLastOdd =
              sections.length % 2 === 1 && idx === sections.length - 1
            return (
              <article
                key={section.id}
                id={section.id}
                className={`rounded-2xl border border-(--tone-border) bg-(--tone-card) p-6 shadow-card transition-colors sm:p-8 ${
                  isLastOdd ? 'md:col-span-2' : ''
                }`}
              >
                <h2 className="font-heading text-xl font-bold text-(--tone-text) sm:text-2xl">
                  <span className="mr-2 text-primary-text">{idx + 1}.</span>
                  {section.title}
                </h2>

                <div className="mt-3 space-y-3 text-sm leading-relaxed text-(--tone-body) sm:text-base">
                  {section.paragraphs.map((text, pIdx) => (
                    <p key={pIdx}>{text}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-(--tone-border) pt-4 text-sm text-(--tone-body) sm:text-base">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-(--tone-border) bg-(--tone-card) p-6 shadow-card sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
              Have questions about these policies?
            </h2>
            <p className="mt-1 text-sm text-(--tone-body)">
              Reach out to our team or explore your free Vedic birth chart.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={PATHS.contact}
              className="inline-flex items-center justify-center rounded-full border border-(--tone-border) bg-(--tone-bg) px-5 py-2.5 text-xs font-semibold text-(--tone-text) transition-colors hover:border-primary"
            >
              Contact Us
            </Link>
            <Link
              to={PATHS.services.kundli}
              className="btn-brand inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold transition-all"
            >
              <span>Try Free Kundli</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}
