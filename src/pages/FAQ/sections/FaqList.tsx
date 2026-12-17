import { HelpCircle } from 'lucide-react'
import Section from '../../../components/ui/Section'

const faqs = [
  {
    q: 'What birth details do I need for a reading?',
    a: 'Your birth date, exact birth time (if known), and birth city.',
  },
  {
    q: 'Are sessions recorded?',
    a: 'Yes, every live consultation includes a private audio or video recording.',
  },
]

export default function FaqList() {
  return (
    <Section surface="base" className="py-20 md:pt-28">
      <div className="mx-auto max-w-4xl px-6">
        <span className="inline-block rounded-md border border-brown/60 bg-[var(--tone-brown-soft)] px-3 py-1 text-xs font-semibold text-gold">
          FAQ
        </span>
        <h1 className="mt-4 font-heading text-4xl font-bold text-[var(--tone-text)] sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-lg text-[var(--tone-body)]">
          Everything you need to know before booking your session.
        </p>

        <div className="mt-10 space-y-4">
          {faqs.map(({ q, a }) => (
            <article
              key={q}
              className="rounded-2xl border border-[var(--tone-border)] bg-[var(--tone-card)] p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-semibold text-[var(--tone-text)]">
                    {q}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--tone-body)]">
                    {a}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}
