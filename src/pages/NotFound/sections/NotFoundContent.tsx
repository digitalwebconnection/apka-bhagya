import { Link } from 'react-router-dom'
import Section from '../../../components/ui/Section'

export default function NotFoundContent() {
  return (
    <Section surface="base" className="py-28 text-center">
      <div className="mx-auto max-w-xl px-6">
        <span className="inline-block rounded-md border border-brown/60 bg-[var(--tone-brown-soft)] px-3 py-1 text-xs font-semibold text-gold">
          404
        </span>
        <h1 className="mt-4 font-heading text-5xl font-bold text-[var(--tone-text)]">
          Page Not Found
        </h1>
        <p className="mt-3 text-[var(--tone-body)]">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-full bg-gold px-7 py-3 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-brown hover:text-white"
        >
          Return Home
        </Link>
      </div>
    </Section>
  )
}
