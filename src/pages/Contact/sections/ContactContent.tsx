import { Mail } from 'lucide-react'
import Section from '../../../components/ui/Section'

export default function ContactContent() {
  return (
    <Section surface="base" className="py-20 md:pt-28">
      <div className="mx-auto max-w-3xl px-6">
        <span className="inline-block rounded-md border border-brown/60 bg-[var(--tone-brown-soft)] px-3 py-1 text-xs font-semibold text-gold">
          Contact
        </span>
        <h1 className="mt-4 font-heading text-4xl font-bold text-[var(--tone-text)] sm:text-5xl">
          Get in Touch
        </h1>
        <p className="mt-3 text-lg text-[var(--tone-body)]">
          Have a question or ready to schedule your reading? Reach out anytime.
        </p>

        <div className="mt-10 rounded-2xl border border-[var(--tone-border)] bg-[var(--tone-card)] p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 text-gold">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-semibold text-[var(--tone-text)]">
                Booking Inquiries
              </h2>
              <p className="text-sm text-[var(--tone-body)]">hello@astro.example</p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
