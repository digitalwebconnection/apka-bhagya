import type { SectionHeadingData } from "../about.types";

interface SectionHeadingProps {
  heading: SectionHeadingData;
  align?: "center" | "left";
  headingId?: string;
  className?: string;
}

export default function SectionHeading({
  heading,
  align = "center",
  headingId,
  className = "",
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={`${isCentered ? "mx-auto max-w-2xl text-center" : "max-w-2xl text-left"} ${className}`.trim()}
    >
      <div
        className={`inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-primary-text ${
          isCentered ? "justify-center" : ""
        }`}
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-primary"
        />
        <span>{heading.eyebrow}</span>
      </div>

      <h2
        id={headingId}
        className="mt-3 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-4xl"
      >
        {heading.title}
      </h2>

      {heading.subtext && (
        <p className="mt-3 text-base leading-relaxed text-(--tone-body)">
          {heading.subtext}
        </p>
      )}
    </div>
  );
}
