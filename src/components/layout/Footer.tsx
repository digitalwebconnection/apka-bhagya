import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react'
import { ASTROLOGY_SERVICES } from '../../data/services'
import { CONTACT_INFO } from '../../config/site'
import { PATHS } from '../../routes/paths'
import AnimatedThemeToggler from '../ui/AnimatedThemeToggler'
import AstroLogo from '../ui/AstroLogo'
import SocialTooltipLinks from '../ui/SocialTooltipLinks'

const QUICK_LINKS = [
  { to: PATHS.home, label: 'Home' },
  { to: PATHS.about, label: 'About' },
]

const LEGAL_LINKS = [
  { to: PATHS.privacyPolicy, label: 'Privacy Policy' },
  { to: PATHS.terms, label: 'Terms' },
  { to: PATHS.disclaimer, label: 'Disclaimer' },
]

const MANDALA_SPOKES = Array.from({ length: 12 }, (_, i) => i * 30)

const footerLinkClass =
  'relative inline-block py-0.5 text-sm text-(--text-muted) transition-colors duration-200 hover:text-primary-text after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-primary-text after:transition-transform after:duration-200 hover:after:scale-x-100'

export default function Footer() {
  const prefersReducedMotion = useReducedMotion()

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const columnVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    visible: (delay: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.45,
        delay: prefersReducedMotion ? 0 : delay,
        ease: 'easeOut' as const,
      },
    }),
  }

  return (
    <footer className="relative overflow-hidden bg-(--surface) text-(--text)">
      {/* Thin gold gradient top accent line */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-linear-to-r from-transparent via-primary to-transparent"
      />

      {/* Animated circular celestial mandala in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 flex items-center justify-center opacity-[0.09] sm:-right-20 sm:-bottom-20"
      >
        <svg
          viewBox="0 0 520 520"
          className="orbit-ring-spin h-105 w-105 sm:h-135 sm:w-135"
          fill="none"
        >
          <circle cx="260" cy="260" r="245" stroke="var(--text)" strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="260" cy="260" r="205" stroke="var(--primary-text)" strokeWidth="1.4" />
          <circle cx="260" cy="260" r="155" stroke="var(--text)" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="260" cy="260" r="95" stroke="var(--primary-text)" strokeWidth="1.2" />
          {MANDALA_SPOKES.map((deg) => {
            const rad = (deg * Math.PI) / 180
            const x1 = 260 + Math.cos(rad) * 95
            const y1 = 260 + Math.sin(rad) * 95
            const x2 = 260 + Math.cos(rad) * 245
            const y2 = 260 + Math.sin(rad) * 245
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--text)"
                strokeWidth="0.9"
              />
            )
          })}
          <circle cx="260" cy="15" r="5" fill="var(--primary-text)" />
          <circle cx="465" cy="260" r="4.5" fill="var(--text)" />
          <circle cx="260" cy="415" r="4" fill="var(--primary-text)" />
        </svg>

        <svg
          viewBox="0 0 520 520"
          className="orbit-ring-spin-reverse absolute h-105 w-105 sm:h-135 sm:w-135"
          fill="none"
        >
          <polygon
            points="260,75 420,352 100,352"
            stroke="var(--primary-text)"
            strokeWidth="1.1"
          />
          <polygon
            points="260,445 100,168 420,168"
            stroke="var(--text)"
            strokeWidth="1"
          />
          <circle cx="105" cy="260" r="4.5" fill="var(--primary-text)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pt-10 pb-12">
        {/* Top CTA strip */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-(--border) bg-(--bg) px-6 py-5 shadow-card sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-(--border) text-primary-text">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-heading text-xl font-bold text-(--text) sm:text-2xl">
              Ready to read your birth chart?
            </p>
          </div>

          <Link
            to={PATHS.services.kundli}
            className="btn-brand inline-flex shrink-0 items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold transition-all"
          >
            <span>Get Kundli</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 4-column grid */}
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={columnVariants}
          >
            <AstroLogo tone="dark-ink" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-(--text-muted) mb-13">
              Vedic astrology made simple, clear and accurate.
            </p>

            {/* Social icons */}
            <SocialTooltipLinks />
          </motion.div>

          {/* Column 2: Quick Links */}
          <motion.div
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={columnVariants}
          >
            <h2 className="font-heading text-base font-bold text-(--text)">
              Quick Links
            </h2>
            <nav aria-label="Footer quick links" className="mt-4">
              <ul className="space-y-2.5">
                {QUICK_LINKS.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className={footerLinkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>

          {/* Column 3: Celestial Tools */}
          <motion.div
            custom={0.16}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={columnVariants}
          >
            <h2 className="font-heading text-base font-bold text-(--text)">
              Celestial Tools
            </h2>
            <nav aria-label="Celestial tools" className="mt-4">
              <ul className="space-y-2">
                {ASTROLOGY_SERVICES.map(({ slug, path, name }) => (
                  <li key={slug}>
                    <Link to={path} className={footerLinkClass}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>

          {/* Column 4: Get in touch + Today's Tithi card */}
          <motion.div
            custom={0.24}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={columnVariants}
          >
            <h2 className="font-heading text-base font-bold text-(--text)">
              Get in Touch
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-(--text-muted)">
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-primary-text"
                >
                  <Mail className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-primary-text"
                >
                  <Phone className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-primary-text"
                >
                  <MessageCircle className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  <span>WhatsApp Consultation</span>
                </a>
              </li>
            </ul>

            <div className="mt-5 rounded-2xl border border-(--border) bg-(--bg) p-4 shadow-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-(--text-muted)">
                <CalendarDays className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
                <span>Today&apos;s Tithi</span>
              </div>
              <p className="mt-1 font-heading text-sm font-bold text-(--text)">
                Shukla Paksha Ekadashi
              </p>
              <Link
                to={PATHS.services.kundli}
                className="btn-brand mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all"
              >
                <span>Try your free Kundli</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-(--border) pt-6">
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-(--text-muted) lg:flex-row lg:items-center">
            <p>&copy; 2026 Apka Bhagya. All rights reserved.</p>

            <div className="flex flex-wrap items-center gap-4">
              <nav aria-label="Legal links" className="flex items-center gap-2">
                {LEGAL_LINKS.map(({ to, label }, idx) => (
                  <span key={label} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <Link to={to} className="transition-colors hover:text-primary-text">
                      {label}
                    </Link>
                  </span>
                ))}
              </nav>

              <AnimatedThemeToggler size="sm" />

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                title="Back to top"
                className="btn-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200 hover:-translate-y-0.5"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-(--text-muted)">
            Calculations follow classical Jyotish and Lahiri Ayanamsa principles for personal insight.
          </p>
        </div>
      </div>
    </footer>
  )
}
