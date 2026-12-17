import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import { motion, useReducedMotion } from "framer-motion";
import { Check, RotateCcw, Share2 } from "lucide-react";
import BlurFade from "../../../../components/ui/BlurFade";
import Section from "../../../../components/ui/Section";
import type { DashaFormInput } from "../types/dasha.types";

interface RecalculateSectionProps {
  input: DashaFormInput;
}

export default function RecalculateSection({ input }: RecalculateSectionProps) {
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [copied, setCopied] = useState(false);

  const handleCalculateAgain = () => {
    navigate(PATHS.services.dasha, {
      state: { editInput: input },
    });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${input.name}'s Vimshottari Dasha Report`,
          text: "View my Vimshottari Dasha planetary timeline on Apkabhagya.",
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <Section surface="base" className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <BlurFade delay={0.04}>
          <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
            Recalculate
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
            Check Another Birth Chart or Share
          </h2>
          <p className="mt-2 text-sm text-(--tone-body)">
            Want to test another birth time or check a family member&apos;s
            Dasha timeline?
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <motion.button
              type="button"
              onClick={handleCalculateAgain}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-black shadow-md"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Calculate Again</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleShare}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-surface) px-7 py-3 text-sm font-bold text-(--tone-text) transition-colors hover:border-gold"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>Share Report</span>
                </>
              )}
            </motion.button>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
