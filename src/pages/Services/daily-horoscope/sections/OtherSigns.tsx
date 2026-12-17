import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { HoroscopePeriod } from "../../../../data/horoscope/mockReadings";
import { ZODIAC_SIGNS, type ZodiacSlug } from "../../../../data/horoscope/signs";
import { useTheme } from "../../../../hooks/useTheme";

interface OtherSignsProps {
  activeSign: ZodiacSlug;
  period: HoroscopePeriod;
}

export default function OtherSigns({ activeSign, period }: OtherSignsProps) {
  const { isNight } = useTheme();
  const [hoveredSlug, setHoveredSlug] = useState<ZodiacSlug | null>(null);
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";
  const querySuffix = period !== "today" ? `?period=${period}` : "";

  const previewSign =
    ZODIAC_SIGNS.find((s) => s.slug === (hoveredSlug ?? activeSign)) ??
    ZODIAC_SIGNS[0];

  return (
    <section
      aria-labelledby="other-signs-heading"
      className="border-t border-[var(--tone-border)] pt-12"
      onMouseLeave={() => setHoveredSlug(null)}
    >
      {/* Section Heading */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] uppercase ${goldText}`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            12 Rashis · Interactive 3D Preview
          </span>
          <h2
            id="other-signs-heading"
            className="mt-1 font-heading text-2xl font-bold tracking-tight text-(--tone-text) sm:text-3xl"
          >
            All Zodiac Signs
          </h2>
        </div>
      </div>

      {/* 12-Sign Frosted Glass Showcase Grid (no percentages) */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {ZODIAC_SIGNS.map((sign, idx) => {
          const isActive = sign.slug === activeSign;
          const isPreviewed = sign.slug === previewSign.slug;

          return (
            <li key={sign.slug}>
              <Link
                to={`/services/daily-horoscope/${sign.slug}${querySuffix}`}
                onMouseEnter={() => setHoveredSlug(sign.slug)}
                onFocus={() => setHoveredSlug(sign.slug)}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-4 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                  isActive
                    ? isNight
                      ? "border-[#FACC15]/70 bg-[#FACC15]/12 shadow-[0_12px_30px_-10px_rgba(250,204,21,0.3)]"
                      : "border-[#CA8A04]/70 bg-[#FACC15]/20 shadow-[0_12px_28px_-10px_rgba(202,138,4,0.25)]"
                    : isPreviewed
                      ? isNight
                        ? "border-white/25 bg-white/[0.08]"
                        : "border-[#CA8A04]/45 bg-white/80"
                      : isNight
                        ? "border-white/10 bg-white/[0.03] hover:border-[#FACC15]/45 hover:bg-white/[0.07]"
                        : "border-white/70 bg-white/55 hover:border-[#CA8A04]/50 hover:bg-white/85"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className={`font-serif text-3xl leading-none transition-transform duration-200 group-hover:scale-110 ${
                      isActive || isPreviewed
                        ? goldText
                        : "text-[var(--tone-text)]"
                    }`}
                  >
                    {sign.glyph}
                  </span>

                  {isActive ? (
                    <span
                      className={`text-[10px] font-bold tracking-wider uppercase ${goldText}`}
                    >
                      Now
                    </span>
                  ) : (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--tone-body)] opacity-50 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <h3
                      className={`font-heading text-sm font-bold ${
                        isActive ? goldText : "text-[var(--tone-text)]"
                      }`}
                    >
                      {sign.name}
                    </h3>
                    <span className="font-mono text-[10px] text-[var(--tone-body)] opacity-60">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--tone-body)]">
                    {sign.vedic}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
