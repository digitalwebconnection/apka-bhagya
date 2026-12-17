import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle, Sun } from "lucide-react";
import { PATHS } from "../../../../routes/paths";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";

export default function NextStepsSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <Section surface="alt" className="py-14 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="rounded-3xl border border-gold/40 bg-(--tone-card) p-8 text-center shadow-sm sm:p-10">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              Deeper Guidance
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              Next Steps
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-(--tone-body) sm:text-base">
              Pair your Vimshottari Dasha timeline with your full Janma Kundli
              or speak directly with an experienced Vedic astrologer.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              >
                <Link
                  to={PATHS.services.kundli}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-black shadow-md"
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Get Free Kundli</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              >
                <Link
                  to="/contact"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-surface) px-7 py-3 text-sm font-bold text-(--tone-text) transition-colors hover:border-gold"
                >
                  <MessageCircle
                    className="h-4 w-4 text-gold"
                    aria-hidden="true"
                  />
                  <span>Talk to Pandit</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
