import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import type { FaqEntry } from "../../../../data/faqs";

interface FaqItemProps {
  item: FaqEntry;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}

export default function FaqItem({
  item,
  index,
  isOpen,
  onToggle,
}: FaqItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const triggerId = `faq-trigger-${item.id}`;
  const panelId = `faq-panel-${item.id}`;
  const num = String(index + 1).padStart(2, "0");

  return (
    <div
      className={`group relative border-t border-[var(--tone-border)] transition-colors last:border-b ${
        isOpen ? "bg-[var(--tone-surface)]/45" : "hover:bg-[var(--tone-surface)]/25"
      }`}
    >
      {/* Active vertical gold bar */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[2px] bg-[#FACC15] transition-opacity duration-200 ${
          isOpen ? "opacity-100" : "opacity-0 group-hover:opacity-40"
        }`}
      />

      <h3>
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-4 py-5 text-left sm:px-6"
        >
          <span className="flex items-baseline gap-4">
            <span className="font-mono text-xs font-bold tracking-wider text-[#CA8A04] dark:text-[#FACC15]">
              {num}
            </span>
            <span className="font-heading text-lg font-semibold text-[var(--tone-text)] transition-colors group-hover:text-[#CA8A04] dark:group-hover:text-[#FACC15] sm:text-xl">
              {item.question}
            </span>
          </span>

          <span
            aria-hidden="true"
            className={`flex h-7 w-7 shrink-0 items-center justify-center text-[var(--tone-body)] transition-transform duration-200 ${
              isOpen
                ? "rotate-180 text-[#CA8A04] dark:text-[#FACC15]"
                : "group-hover:text-[var(--tone-text)]"
            }`}
          >
            {isOpen ? (
              <Minus className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            initial={
              prefersReducedMotion
                ? { opacity: 1, height: "auto" }
                : { opacity: 0, height: 0 }
            }
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="overflow-hidden"
          >
            <p className="pb-6 pl-12 pr-8 text-sm leading-relaxed text-[var(--tone-body)] sm:pl-15 sm:pr-12">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
