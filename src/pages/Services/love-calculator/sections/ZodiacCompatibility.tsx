import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Droplets, Flame, Mountain, Sparkles, Wind } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import DotPattern from "../../../../components/ui/DotPattern";
import MagicCard from "../../../../components/ui/MagicCard";
import Section from "../../../../components/ui/Section";

type ElementKey = "Fire" | "Earth" | "Air" | "Water";

const ELEMENT_CARDS: Array<{
  key: ElementKey;
  title: string;
  signs: string[];
  compatibleWith: string;
  matches: ElementKey[];
  style: string;
  Icon: typeof Flame;
  accentHex: string;
  chipClass: string;
}> = [
    {
      key: "Fire",
      title: "Fire",
      signs: ["Aries", "Leo", "Sagittarius"],
      compatibleWith: "Fire & Air",
      matches: ["Fire", "Air"],
      style: "Passionate, energetic, adventurous, and enthusiastic.",
      Icon: Flame,
      accentHex: "#EF4444",
      chipClass:
        "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30",
    },
    {
      key: "Earth",
      title: "Earth",
      signs: ["Taurus", "Virgo", "Capricorn"],
      compatibleWith: "Earth & Water",
      matches: ["Earth", "Water"],
      style: "Practical, dependable, loyal, and committed.",
      Icon: Mountain,
      accentHex: "#F97316",
      chipClass:
        "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-400 dark:border-orange-500/30",
    },
    {
      key: "Air",
      title: "Air",
      signs: ["Gemini", "Libra", "Aquarius"],
      compatibleWith: "Air & Fire",
      matches: ["Air", "Fire"],
      style: "Intellectual, communicative, social, and curious.",
      Icon: Wind,
      accentHex: "#3B82F6",
      chipClass:
        "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30",
    },
    {
      key: "Water",
      title: "Water",
      signs: ["Cancer", "Scorpio", "Pisces"],
      compatibleWith: "Water & Earth",
      matches: ["Water", "Earth"],
      style: "Emotional, intuitive, caring, and deeply connected.",
      Icon: Droplets,
      accentHex: "#14B8A6",
      chipClass:
        "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-400 dark:border-teal-500/30",
    },
  ];

export default function ZodiacCompatibility() {
  const [selectedElement, setSelectedElement] = useState<ElementKey | null>(null);
  const activeCard =
    ELEMENT_CARDS.find((c) => c.key === selectedElement) ?? null;

  return (
    <Section surface="base" className="relative overflow-hidden py-8 sm:py-14">
      <DotPattern
        width={22}
        height={22}
        className="text-(--tone-border)/60 mask-[radial-gradient(640px_circle_at_50%_15%,white,transparent)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Elemental Harmony</span>
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                Love Compatibility by Zodiac Sign
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--tone-body) sm:text-base">
                Each zodiac sign belongs to one of four elements — Fire, Earth,
                Air, and Water. These elements shape how naturally two people
                connect. For a deeper look, try our{" "}
                <Link
                  to="/services/daily-horoscope"
                  className="font-bold text-gold underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
                >
                  Zodiac Compatibility tool
                </Link>
                .
              </p>
            </div>

            <Link
              to="/services/daily-horoscope"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-(--tone-border) bg-(--tone-surface) px-4 py-2 text-xs font-semibold text-(--tone-text) transition-colors hover:border-gold hover:text-gold lg:self-auto"
            >
              <span>Explore All 12 Signs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </BlurFade>

        {/* Interactive 4-Element MagicCard Bento Grid */}
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ELEMENT_CARDS.map((card, idx) => {
            const Icon = card.Icon;
            const isSelected = card.key === selectedElement;
            const isCompatibleMatch = Boolean(
              activeCard && !isSelected && activeCard.matches.includes(card.key),
            );
            const isDimmed = Boolean(
              activeCard && !isSelected && !isCompatibleMatch,
            );

            return (
              <BlurFade
                key={card.key}
                delay={0.05 + idx * 0.04}
                className="h-full"
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedElement((prev) =>
                      prev === card.key ? null : card.key,
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedElement((prev) =>
                        prev === card.key ? null : card.key,
                      );
                    }
                  }}
                  className={`h-full cursor-pointer rounded-3xl transition-all duration-200 outline-none hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-gold ${
                    isDimmed ? "opacity-75 hover:opacity-100" : ""
                  }`}
                >
                  <MagicCard
                    className="h-full rounded-3xl"
                    surfaceClassName={`p-5 sm:p-6 transition-colors ${
                      isSelected
                        ? "bg-(--tone-surface)"
                        : "bg-(--tone-surface)/85"
                    }`}
                    gradientFrom={card.accentHex}
                    gradientTo="#FACC15"
                    gradientColor={`${card.accentHex}1A`}
                    borderColor={
                      isSelected
                        ? card.accentHex
                        : isCompatibleMatch
                          ? "rgba(250, 204, 21, 0.6)"
                          : "var(--tone-border)"
                    }
                  >
                    <article className="flex h-full flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${card.chipClass}`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>

                          {isCompatibleMatch && (
                            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                              Best Match
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 font-heading text-xl font-bold text-(--tone-text)">
                          {card.title} Element
                        </h3>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {card.signs.map((sign) => (
                            <span
                              key={sign}
                              className="rounded-full border border-(--tone-border) bg-(--tone-card) px-2.5 py-0.5 text-[11px] font-medium text-(--tone-text)"
                            >
                              {sign}
                            </span>
                          ))}
                        </div>

                        <p className="mt-3.5 text-xs leading-relaxed text-(--tone-body)">
                          {card.style}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-(--tone-border)/70 pt-3.5">
                        <div>
                          <span className="block text-[10px] font-semibold tracking-wider text-(--tone-body) uppercase">
                            Compatible With
                          </span>
                          <span className="text-xs font-bold text-(--tone-text)">
                            {card.compatibleWith}
                          </span>
                        </div>

                        <Link
                          to="/services/daily-horoscope"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold transition-colors hover:underline"
                        >
                          <span>View signs</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </MagicCard>
                </div>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
