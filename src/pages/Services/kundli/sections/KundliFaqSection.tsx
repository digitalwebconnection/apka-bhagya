import { useState } from "react";
import { ArrowUp, ChevronDown } from "lucide-react";
import Section from "../../../../components/ui/Section";

export const KUNDLI_FAQS = [
  {
    q: "What is a Janma Kundli?",
    a: "A Janma Kundli (Vedic birth chart) is a map of where the Sun, Moon, and planets appeared in the sky at the exact date, time, and place of your birth.",
  },
  {
    q: "Why does exact birth time matter?",
    a: "Your Ascendant (Lagna) and the 12 house cusps shift every few minutes as the Earth rotates. If you don't know your exact time, we use 12:00 noon as an approximate baseline.",
  },
  {
    q: "What is Lagna in a Kundli?",
    a: "Lagna (Ascendant) is the zodiac sign rising on the eastern horizon at your birth moment. It sets the starting point for all 12 houses in your chart.",
  },
  {
    q: "What is Vimshottari Dasha?",
    a: "Vimshottari Dasha is a 120-year planetary period system based on your Moon's Nakshatra at birth, divided into Mahadasha, Antardasha, and Pratyantardasha.",
  },
];

export default function KundliFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const scrollToForm = () => {
    const el = document.getElementById("kundli-form-section");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Section surface="alt" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Open 2-column editorial layout (no outer box) */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Questions
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-(--tone-body)">
              Clear answers about how a Vedic birth chart is read, why birth time matters, and what each section represents.
            </p>
            <button
              type="button"
              onClick={scrollToForm}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-black shadow-md transition-transform hover:scale-[1.02]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Calculate Your Free Kundli</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-(--tone-border) border-y border-(--tone-border)">
              {KUNDLI_FAQS.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left font-medium text-(--tone-text) transition-colors hover:text-gold"
                    >
                      <span className="font-heading text-base font-semibold sm:text-lg">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-gold transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-sm leading-relaxed text-(--tone-body)">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
