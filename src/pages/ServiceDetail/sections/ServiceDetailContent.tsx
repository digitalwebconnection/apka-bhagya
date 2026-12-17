import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import Section from '../../../components/ui/Section'

export default function ServiceDetailContent() {
  const { slug } = useParams<{ slug: string }>()

  return (
    <Section surface="base" className="py-20 md:pt-28">
      <div className="mx-auto max-w-4xl px-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--tone-body)] transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Services</span>
        </Link>

        <div className="mt-8 rounded-2xl border border-[var(--tone-border)] bg-[var(--tone-card)] p-8 shadow-sm sm:p-10">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 text-gold">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-[var(--tone-text)] capitalize sm:text-4xl">
            {slug?.replace(/-/g, ' ') ?? 'Service'}
          </h1>
          <p className="mt-4 leading-relaxed text-[var(--tone-body)]">
            Detailed session overview for{' '}
            <span className="font-medium text-gold">{slug}</span>. Includes live
            1-on-1 discussion, chart preparation, and a recording to revisit anytime.
          </p>
          <div className="mt-8">
            <Link
              to="/contact"
              className="inline-flex items-center rounded-full bg-gold px-7 py-3 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-brown hover:text-white"
            >
              Book This Reading
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}
