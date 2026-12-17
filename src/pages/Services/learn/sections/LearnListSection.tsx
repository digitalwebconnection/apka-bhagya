import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import Section from "../../../../components/ui/Section";
import { PATHS } from "../../../../routes/paths";
import { LEARN_GUIDES } from "../data/guides";

export default function LearnListSection() {
  return (
    <Section surface="base" className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-brown/60 bg-(--tone-brown-soft) px-3 py-1 text-xs font-semibold text-gold">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Vedic Astrology Guides
        </span>
        <h1 className="mt-4 font-heading text-4xl font-bold text-(--tone-text) sm:text-5xl">
          Learn Vedic Astrology
        </h1>
        <p className="mt-3 max-w-2xl text-base text-(--tone-body) sm:text-lg">
          Plain-language guides to houses, Grahas, Nakshatras, Dashas, and compatibility.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {LEARN_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-2xl border border-(--tone-border) bg-(--tone-card) p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-gold/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 font-semibold text-brown dark:text-gold">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-(--tone-body)">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {guide.readTime}
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-xl font-bold text-(--tone-text)">
                  {guide.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                  {guide.summary}
                </p>
              </div>
              <Link
                to={PATHS.services.learnGuide(guide.slug)}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 transition-colors hover:text-(--tone-text) dark:text-gold"
              >
                <span>Read guide</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
