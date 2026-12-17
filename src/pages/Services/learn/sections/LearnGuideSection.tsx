import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import Section from "../../../../components/ui/Section";
import { PATHS } from "../../../../routes/paths";
import { getGuideBySlug } from "../data/guides";

export default function LearnGuideSection() {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return (
      <Section surface="base" className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h1 className="font-heading text-3xl font-bold text-(--tone-text)">Guide not found</h1>
          <p className="mt-2 text-sm text-(--tone-body)">
            Choose another topic from our Vedic astrology library.
          </p>
          <Link
            to={PATHS.services.learn}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-black"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Learn</span>
          </Link>
        </div>
      </Section>
    );
  }

  return (
    <Section surface="base" className="py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <Link
          to={PATHS.services.learn}
          className="inline-flex items-center gap-2 text-sm font-medium text-(--tone-body) transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all guides</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-(--tone-border) bg-(--tone-card) p-7 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 font-semibold text-brown dark:text-gold">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 text-(--tone-body)">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {guide.readTime}
            </span>
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold text-(--tone-text) sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-base text-(--tone-body)">{guide.summary}</p>

          <ul className="mt-6 space-y-2.5 rounded-2xl border border-gold/30 bg-gold/8 p-5">
            {guide.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-(--tone-text)">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-gold" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-(--tone-body) sm:text-base">
            {guide.body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
