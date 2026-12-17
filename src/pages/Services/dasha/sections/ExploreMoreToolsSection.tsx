import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { RELATED_CALCULATORS } from "../data/dashaContent";

export default function ExploreMoreToolsSection() {
  return (
    <Section surface="base" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                Continue Exploring
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                Explore More Tools
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--tone-text) underline decoration-gold decoration-2 underline-offset-4 hover:text-gold"
            >
              <span>All astrology tools</span>
              <ArrowRight className="h-4 w-4 text-gold" aria-hidden="true" />
            </Link>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RELATED_CALCULATORS.map((tool, idx) => (
            <BlurFade key={tool.title} delay={0.05 + idx * 0.05}>
              <Link
                to={tool.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-(--tone-border) bg-(--tone-surface) p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60"
              >
                <div>
                  <span className="inline-block rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-bold text-(--tone-text)">
                    {tool.tag}
                  </span>
                  <h3 className="mt-3 font-heading text-lg font-bold text-(--tone-text) group-hover:text-gold">
                    {tool.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-(--tone-text)">
                  <span>Open calculator</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
