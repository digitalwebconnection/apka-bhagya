import { Sparkles } from 'lucide-react'
import Section from '../../../components/ui/Section'

export default function AboutContent() {
  return (
    <Section surface="base" className="py-20 md:pt-28">
      <div className="mx-auto max-w-4xl px-6">
        <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-brown/60 bg-[var(--tone-brown-soft)] px-3 py-1 text-xs font-semibold text-gold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>About Astro</span>
        </div>
        <h1 className="font-heading text-4xl font-bold text-[var(--tone-text)] sm:text-5xl">
          Grounded Astrology for Modern Life
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--tone-body)]">
          We combine classical celestial wisdom with clear, compassionate insight
          so you can make decisions with confidence.
        </p>

        <div className="mt-10 rounded-2xl border border-[var(--tone-border)] bg-[var(--tone-card)] p-8 shadow-sm">
          <h2 className="font-heading text-2xl font-semibold text-[var(--tone-text)]">
            Our Philosophy
          </h2>
          <p className="mt-3 leading-relaxed text-[var(--tone-body)]">
            Astrology is a mirror, not a rigid script. Every consultation focuses
            on agency, self-awareness, and practical timing.
          </p>
        </div>
      </div>
    </Section>
  )
}
