import { motion, useReducedMotion } from "framer-motion";
import { Coins, MessageSquareText, Scale, ShieldCheck, Sparkles } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { ANALYSE_CARDS } from "../data/content";

const ICONS = {
  trust: ShieldCheck,
  growth: Coins,
  strategy: MessageSquareText,
  execution: Scale,
} as const;

const VEDIC_TAGS: Record<string, string> = {
  trust: "7th House · Jupiter & Moon",
  growth: "2nd & 11th House · Venus",
  strategy: "3rd & 10th House · Mercury",
  execution: "6th House · Saturn & Mars",
};

export default function WhyPartnerMatchSection() {
  const reduced = Boolean(useReducedMotion());

  return (
    <Section surface="alt" className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22">
      {/* Subtle warm radial background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial from-gold/12 via-transparent to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-[#FEF3C7]/80 px-3.5 py-1 text-xs font-semibold text-brown dark:border-gold/35 dark:bg-gold/12 dark:text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Four Vedic Pillars
            </span>
            <h2 className="mt-3 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl lg:text-4xl">
              What We Analyse
            </h2>
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Four pillars that decide whether a business partnership thrives.
            </p>
          </BlurFade>
        </div>

        {/* 4 elevated gold-glass pillars */}
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ANALYSE_CARDS.map((c, i) => {
            const Icon = ICONS[c.icon];
            const tag = VEDIC_TAGS[c.id] ?? "Vedic Alignment";
            return (
              <motion.li
                key={c.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={reduced ? undefined : { y: -6 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.09, ease: "easeOut" }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-gold/35 bg-linear-to-b from-white/95 to-[#FEF9EC]/90 p-6 shadow-[0_14px_34px_-16px_rgba(124,77,43,0.18)] transition-all duration-300 hover:border-gold/75 hover:shadow-[0_22px_44px_-14px_rgba(250,204,21,0.35)] dark:from-(--tone-card) dark:to-[#1A140E]"
              >
                {/* Top animated gold accent bar */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-[#FACC15] via-[#F59E0B] to-brown transition-transform duration-300 group-hover:scale-x-100"
                />

                {/* Watermark step number */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-5 font-heading text-4xl font-bold text-gold/20 transition-colors duration-300 group-hover:text-gold/35"
                >
                  0{i + 1}
                </span>

                {/* Glowing icon medallion */}
                <motion.span
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 3.2,
                    delay: i * 0.45,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="flex h-13 w-13 items-center justify-center rounded-2xl bg-linear-to-br from-[#FACC15] to-[#D97706] text-ink-light shadow-[0_8px_20px_-4px_rgba(250,204,21,0.55)]"
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </motion.span>

                <span className="mt-5 inline-flex w-fit rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-brown uppercase dark:text-gold">
                  {tag}
                </span>

                <h3 className="mt-2.5 font-heading text-lg font-bold text-(--tone-text)">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                  {c.description}
                </p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
