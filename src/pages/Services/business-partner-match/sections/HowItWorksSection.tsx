import { motion, useReducedMotion } from "framer-motion";
import { ClipboardList, FileBarChart, Orbit } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import { HOW_IT_WORKS_STEPS } from "../data/content";

const ICONS = { form: ClipboardList, planets: Orbit, report: FileBarChart } as const;

export default function HowItWorksSection() {
  const reduced = Boolean(useReducedMotion());

  return (
    <Section surface="base" className="relative overflow-hidden border-t border-(--tone-border)/70 py-14 sm:py-18 lg:py-22">
      {/* Subtle warm ambient glow behind the timeline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial from-gold/8 via-transparent to-transparent"
      />

      {/* Floating golden background sparkles */}
      {[
        "top-12 left-[14%]",
        "top-20 right-[16%]",
        "bottom-14 left-[22%]",
        "bottom-16 right-[18%]",
      ].map((pos, idx) => (
        <motion.span
          key={pos}
          aria-hidden="true"
          className={`pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_rgba(250,204,21,0.8)] ${pos}`}
          animate={reduced ? undefined : { opacity: [0.2, 0.9, 0.2], y: [0, -10, 0], scale: [0.8, 1.3, 0.8] }}
          transition={
            reduced
              ? undefined
              : { duration: 2.8 + idx * 0.5, delay: idx * 0.45, repeat: Infinity, ease: "easeInOut" }
          }
        />
      ))}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <BlurFade>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brown uppercase dark:text-gold">
              <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
              Simple Process
              <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl lg:text-4xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-(--tone-body) sm:text-base">
              Three simple steps to your co-founder report.
            </p>
          </BlurFade>
        </div>

        {/* Box-free horizontal timeline flow */}
        <div className="relative mt-14">
          {/* Connecting golden line + traveling light pulse on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-8 right-[16%] left-[16%] hidden h-px overflow-hidden bg-linear-to-r from-transparent via-gold/45 to-transparent md:block"
          >
            <motion.div
              className="h-full w-28 bg-linear-to-r from-transparent via-gold to-transparent shadow-[0_0_10px_rgba(250,204,21,0.9)]"
              animate={{ x: ["-20%", "420%"] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.6 }}
            />
          </div>

          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {HOW_IT_WORKS_STEPS.map((s, i) => {
              const Icon = ICONS[s.icon];
              return (
                <motion.li
                  key={s.step}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: i * 0.12, ease: "easeOut" }}
                  className="group relative flex flex-col items-center text-center"
                >
                  {/* Circular golden medallion with gentle float & pulsing ring */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3.2,
                      delay: i * 0.55,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    whileHover={{ scale: 1.09 }}
                    className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/55 bg-(--tone-bg) shadow-[0_0_28px_-6px_rgba(250,204,21,0.5)]"
                  >
                    {/* Expanding pulse ring */}
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-gold/50"
                      animate={{ scale: [1, 1.38], opacity: [0.55, 0] }}
                      transition={{
                        duration: 2.6,
                        delay: i * 0.7,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-radial from-gold/25 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <motion.div
                      animate={s.icon === "planets" ? { rotate: 360 } : undefined}
                      transition={
                        s.icon === "planets"
                          ? { duration: 14, repeat: Infinity, ease: "linear" }
                          : undefined
                      }
                    >
                      <Icon className="relative h-6 w-6 text-amber-600 dark:text-gold" aria-hidden="true" />
                    </motion.div>
                    <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-[#FACC15] to-[#D97706] font-heading text-[11px] font-bold text-ink-light shadow-xs">
                      {s.step}
                    </span>
                  </motion.div>

                  {/* Open editorial text directly on the surface */}
                  <h3 className="mt-5 font-heading text-lg font-bold text-(--tone-text) sm:text-xl">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-(--tone-body)">
                    {s.description}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </Section>
  );
}
