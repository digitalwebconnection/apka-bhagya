import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import MagicCard from "../../../components/ui/MagicCard";
import { useTheme } from "../../../hooks/useTheme";
import type { FeatureItem } from "../about.types";

interface FeatureCardProps {
  item: FeatureItem;
  variant?: "service" | "editorial" | "minimal";
}

export default function FeatureCard({
  item,
  variant = "editorial",
}: FeatureCardProps) {
  const { isNight } = useTheme();
  const Icon = item.icon;

  if (variant === "minimal") {
    return (
      <article className="group flex items-start gap-3.5 border-t border-(--tone-border) pt-4 transition-colors duration-200 hover:border-primary/60">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--tone-brown-soft) text-primary-text">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-heading text-base font-semibold text-(--tone-text)">
            {item.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-(--tone-body)">
            {item.description}
          </p>
        </div>
      </article>
    );
  }

  if (variant === "editorial") {
    return (
      <article className="group relative flex flex-col border-t border-(--tone-border) pt-6 transition-colors duration-200 hover:border-primary/70">
        <span
          aria-hidden="true"
          className="absolute -top-px left-0 h-0.5 w-12 bg-linear-to-r from-gold to-secondary transition-all duration-300 group-hover:w-24"
        />
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/30 bg-(--tone-brown-soft) text-primary-text shadow-sm transition-transform duration-200 group-hover:scale-105">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-bold text-(--tone-text)">
          {item.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-(--tone-body)">
          {item.description}
        </p>
      </article>
    );
  }

  const serviceBody = (
    <MagicCard
      className="h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card"
      gradientColor={
        isNight ? "rgba(255, 176, 2, 0.2)" : "rgba(255, 176, 2, 0.16)"
      }
      borderColor="var(--border)"
      surfaceClassName="bg-(--surface)/82 !backdrop-blur-lg p-6 transition-colors duration-300 group-hover:bg-(--surface)"
    >
      <article className="flex h-full flex-col justify-between">
        <div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-(--tone-brown-soft) text-primary-text transition-colors duration-200 group-hover:border-primary/50 group-hover:bg-primary/15">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-heading text-lg font-bold text-(--tone-text)">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
            {item.description}
          </p>
        </div>

        {item.linkLabel && (
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text">
            <span>{item.linkLabel}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        )}
      </article>
    </MagicCard>
  );

  if (item.to) {
    return (
      <Link
        to={item.to}
        className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary"
      >
        {serviceBody}
      </Link>
    );
  }

  return serviceBody;
}
