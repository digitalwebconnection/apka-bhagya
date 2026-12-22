import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Sparkles, Sun } from 'lucide-react'
import Section from '../../../components/ui/Section'
import { PATHS } from '../../../routes/paths'

const QUICK_TOOLS = [
  {
    to: PATHS.services.kundli,
    label: 'Free Kundli',
    icon: Sun,
  },
  {
    to: PATHS.services.dailyTithi,
    label: "Today's Panchang",
    icon: CalendarDays,
  },
  {
    to: PATHS.services.dailyHoroscope,
    label: 'Daily Horoscope',
    icon: Sparkles,
  },
] as const

export default function NotFoundContent() {
  return (
    <Section surface="base" className="py-24 sm:py-28 text-center">
      <div className="mx-auto max-w-2xl px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-(--border) bg-(--tone-brown-soft) px-3.5 py-1 text-xs font-semibold text-primary-text">
          404
        </span>
        <h1 className="mt-4 font-heading text-4xl font-bold text-(--tone-text) sm:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-base text-(--tone-body) sm:text-lg">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="mt-8 flex justify-center">
          <Link
            to={PATHS.home}
            className="btn-brand group inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-all"
          >
            <span>Return Home</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <nav aria-label="Popular astrology tools" className="mt-10">
          <p className="text-xs font-semibold tracking-wider uppercase text-(--tone-body)">
            Explore Popular Tools
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {QUICK_TOOLS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="inline-flex items-center gap-2 rounded-full border border-(--border) bg-(--tone-card) px-4 py-2 text-sm font-medium text-(--tone-text) transition-colors hover:border-primary hover:text-primary-text"
                >
                  <Icon className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Section>
  )
}
