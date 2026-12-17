import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { DASHA_RESULT_FAQS } from "../data/dashaContent";

export default function DashaResultFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <Section surface="alt" className="py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              Questions
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
              FAQs
            </h2>
          </div>
        </BlurFade>

        <div className="mt-8 divide-y divide-(--tone-border) border-y border-(--tone-border)">
          {DASHA_RESULT_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-heading text-base font-bold text-(--tone-text) sm:text-lg">
                    {item.q}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-gold transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, height: 0 }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 1, height: "auto" }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, height: 0 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.22,
                        ease: "easeOut",
                      }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 text-sm leading-relaxed text-(--tone-body)">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
