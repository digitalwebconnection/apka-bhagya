import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { HOME_FAQS } from "../../../../data/faqs";
import { PANDIT_CONFIG, PANDIT_PROFILES } from "../../../../data/pandits";
import { useTheme } from "../../../../hooks/useTheme";
import Section from "../../../../components/ui/Section";
import ChatDrawer from "./ChatDrawer";
import FaqItem from "./FaqItem";

export default function FaqSection() {
  const { isNight } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(HOME_FAQS[0]?.id ?? null);
  const [chatOpen, setChatOpen] = useState(false);

  const jsonLd = useMemo(
    () =>
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      }),
    [],
  );

  const goldText = isNight ? "text-[#FACC15]" : "text-[#CA8A04]";

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-b border-(--tone-border) py-20 sm:py-24"
    >
      {/* Subtle celestial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isNight
            ? "radial-gradient(ellipse 55% 55% at 15% 25%, rgba(250, 204, 21, 0.06) 0%, transparent 65%)"
            : "radial-gradient(ellipse 55% 55% at 15% 25%, rgba(250, 204, 21, 0.12) 0%, transparent 65%)",
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column: Editorial Header & Open Support Strip */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              ease: "easeOut",
            }}
            className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
          >
            <div
              className={`inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase ${goldText}`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>FAQ</span>
            </div>

            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-5xl lg:leading-[1.1]">
              Questions, <span className={goldText}>Answered</span>
            </h2>

            <p className="mt-4 max-w-md text-base leading-relaxed text-(--tone-body)">
              Everything you need to know before you start your reading.
            </p>

            {/* Open "Still have questions?" Strip (no outer box) */}
            <div className="mt-10 border-t border-(--tone-border) pt-6">
              <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                Still have questions?
              </h3>
              <p className="mt-1 text-sm text-(--tone-body)">
                Reach out to our team or start a private chat with an
                astrologer.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {PANDIT_CONFIG.enabled && (
                  <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-ink-light shadow-[0_8px_22px_-6px_rgba(250,204,21,0.45)] transition-colors hover:bg-[#EAB308]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Chat with a Pandit</span>
                  </button>
                )}

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-surface) px-5 py-2.5 text-xs font-semibold text-(--tone-text) transition-colors hover:border-[#FACC15]"
                >
                  <span>Contact us</span>
                </Link>
              </div>
            </div>

            <Link
              to="/faq"
              className={`group mt-7 inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:underline ${goldText}`}
            >
              <span>View all FAQs</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          {/* Right Column: Open Numbered Editorial Accordion */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: "easeOut",
            }}
            className="lg:col-span-7"
          >
            {HOME_FAQS.map((item, idx) => (
              <FaqItem
                key={item.id}
                item={item}
                index={idx}
                isOpen={openId === item.id}
                onToggle={() =>
                  setOpenId((prev) => (prev === item.id ? null : item.id))
                }
              />
            ))}
          </motion.div>
        </div>
      </div>

      {PANDIT_CONFIG.enabled && (
        <ChatDrawer
          open={chatOpen}
          pandit={PANDIT_PROFILES[0]}
          onClose={() => setChatOpen(false)}
        />
      )}
    </Section>
  );
}
