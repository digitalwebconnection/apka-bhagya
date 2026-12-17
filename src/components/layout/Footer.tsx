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
import { PATHS } from '../../routes/paths'
import AnimatedThemeToggler from '../ui/AnimatedThemeToggler'
import AstroLogo from '../ui/AstroLogo'

const QUICK_LINKS = [
  { to: PATHS.home, label: 'Home' },
  { to: PATHS.about, label: 'About' },
  { to: PATHS.faq, label: 'FAQ' },
  { to: PATHS.contact, label: 'Contact' },
]

const LEGAL_LINKS = [
  { to: PATHS.faq, label: 'Privacy Policy' },
  { to: PATHS.faq, label: 'Terms' },
  { to: PATHS.faq, label: 'Disclaimer' },
]

const MANDALA_SPOKES = Array.from({ length: 12 }, (_, i) => i * 30)

const footerLinkClass =
  'relative inline-block py-0.5 text-sm text-[#6B6455] transition-colors duration-200 hover:text-gold after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-200 hover:after:scale-x-100'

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
    <footer className="relative overflow-hidden bg-[#FBF6E9] text-[#14110C]">
      {/* Soft curved/arc divider for smooth dark-to-light transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none w-full overflow-hidden bg-(--tone-bg) leading-none"
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="block h-8 w-full sm:h-12"
        >
          <path
            d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z"
            fill="#FBF6E9"
          />
        </svg>
      </div>

      {/* Thin gold gradient top accent line */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-linear-to-r from-transparent via-gold to-transparent"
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
          <circle cx="260" cy="260" r="245" stroke="#14110C" strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="260" cy="260" r="205" stroke="var(--color-gold)" strokeWidth="1.4" />
          <circle cx="260" cy="260" r="155" stroke="#14110C" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="260" cy="260" r="95" stroke="var(--color-gold)" strokeWidth="1.2" />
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
                stroke="#14110C"
                strokeWidth="0.9"
              />
            )
          })}
          <circle cx="260" cy="15" r="5" fill="var(--color-gold)" />
          <circle cx="465" cy="260" r="4.5" fill="#14110C" />
          <circle cx="260" cy="415" r="4" fill="var(--color-gold)" />
        </svg>

        <svg
          viewBox="0 0 520 520"
          className="orbit-ring-spin-reverse absolute h-105 w-105 sm:h-135 sm:w-135"
          fill="none"
        >
          <polygon
            points="260,75 420,352 100,352"
            stroke="var(--color-gold)"
            strokeWidth="1.1"
          />
          <polygon
            points="260,445 100,168 420,168"
            stroke="#14110C"
            strokeWidth="1"
          />
          <circle cx="105" cy="260" r="4.5" fill="var(--color-gold)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pt-10 pb-12">
        {/* Top CTA strip */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/30 bg-[#FFFDF7] px-6 py-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-heading text-xl font-bold text-[#14110C] sm:text-2xl">
              Ready to read your birth chart?
            </p>
          </div>

          <Link
            to={PATHS.services.kundli}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-[#14110C] shadow-xs transition-colors hover:bg-[#14110C] hover:text-[#FBF6E9]"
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
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6B6455]">
              Vedic astrology made simple, clear and accurate.
            </p>

            {/* Social icons */}
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astro on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14110C]/20 text-[#14110C] transition-colors hover:border-gold hover:bg-gold hover:text-[#14110C]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astro on YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14110C]/20 text-[#14110C] transition-colors hover:border-gold hover:bg-gold hover:text-[#14110C]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astro on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14110C]/20 text-[#14110C] transition-colors hover:border-gold hover:bg-gold hover:text-[#14110C]"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://wa.me/919820012345"
                target="_blank"
                rel="noreferrer"
                aria-label="Astro on WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14110C]/20 text-[#14110C] transition-colors hover:border-gold hover:bg-gold hover:text-[#14110C]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Column 2: Quick Links */}
          <motion.div
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={columnVariants}
          >
            <h2 className="font-heading text-base font-bold text-[#14110C]">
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
            <h2 className="font-heading text-base font-bold text-[#14110C]">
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
            <h2 className="font-heading text-base font-bold text-[#14110C]">
              Get in Touch
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6B6455]">
              <li>
                <a
                  href="mailto:hello@astrostudio.example"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold"
                >
                  <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>hello@astrostudio.example</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919820012345"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold"
                >
                  <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>+91 98200 12345</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/919820012345"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold"
                >
                  <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>WhatsApp Consultation</span>
                </a>
              </li>
            </ul>

            <div className="mt-5 rounded-2xl border border-gold/40 bg-[#FFFDF7] p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#6B6455]">
                <CalendarDays className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Today&apos;s Tithi</span>
              </div>
              <p className="mt-1 font-heading text-sm font-bold text-[#14110C]">
                Shukla Paksha Ekadashi
              </p>
              <Link
                to={PATHS.services.kundli}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#14110C] px-4 py-2 text-xs font-semibold text-[#FBF6E9] transition-colors hover:bg-gold hover:text-[#14110C]"
              >
                <span>Try your free Kundli</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-gold/25 pt-6">
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-[#6B6455] lg:flex-row lg:items-center">
            <p>&copy; 2026 Astro Celestial Studio. All rights reserved.</p>

            <div className="flex flex-wrap items-center gap-4">
              <nav aria-label="Legal links" className="flex items-center gap-2">
                {LEGAL_LINKS.map(({ to, label }, idx) => (
                  <span key={label} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <Link to={to} className="transition-colors hover:text-gold">
                      {label}
                    </Link>
                  </span>
                ))}
              </nav>

              <AnimatedThemeToggler
                size="sm"
                className="border-[#14110C]/15 bg-[#FFFDF7] text-[#14110C] hover:border-gold hover:bg-gold/15"
              />

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                title="Back to top"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-[#14110C] shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#14110C] hover:text-gold"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[#6B6455]/90">
            Calculations follow classical Jyotish and Lahiri Ayanamsa principles for personal insight.
          </p>
        </div>
      </div>
    </footer>
  )
}
