import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { PANDIT_CONFIG } from "../../../../data/pandits";
import { useTheme } from "../../../../hooks/useTheme";
import { PATHS } from "../../../../routes/paths";

export default function BottomCta() {
  const { isNight } = useTheme();
  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  return (
    <section
      aria-labelledby="horoscope-bottom-cta"
      className="border-t border-[var(--tone-border)] pt-12"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] uppercase ${goldText}`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Personalized Birth Chart</span>
          </span>
          <h2
            id="horoscope-bottom-cta"
            className="mt-2 font-heading text-2xl font-bold text-[var(--tone-text)] sm:text-3xl"
          >
            Want a reading made for your exact birth time?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--tone-body)]">
            Generate your complete Vedic Kundli with Lagna, houses, and Dasha
            timings in seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={PATHS.services.kundli}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FACC15] px-6 py-3 text-sm font-semibold text-[#1C1510] shadow-[0_10px_28px_-6px_rgba(250,204,21,0.45)] transition-colors hover:bg-[#EAB308]"
          >
            <span>Get your free Kundli</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {PANDIT_CONFIG.enabled && (
            <Link
              to="/#talk-to-pandit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--tone-border)] bg-[var(--tone-card)] px-5 py-3 text-sm font-semibold text-[var(--tone-text)] transition-colors hover:border-[#FACC15]"
            >
              <MessageCircle className={`h-4 w-4 ${goldText}`} aria-hidden="true" />
              <span>Talk to a Pandit</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
