import { motion, useReducedMotion } from "framer-motion";
import dashaScroll3d from "../../../../assets/dasha-scroll-3d.png";

export default function DashaScrollIllustration() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className="relative mx-auto flex h-60 w-65 items-center justify-center select-none sm:h-70 sm:w-77.5">
      {/* Soft Pulsing Golden Platform Aura */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.4, 0.72, 0.4], scale: [0.96, 1.04, 0.96] }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute right-6 bottom-3 left-6 h-14 rounded-full bg-radial from-[#F5C451]/35 via-[#E3A82B]/15 to-transparent blur-xl"
      />

      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative z-10 h-full w-full"
      >
        <img
          src={dashaScroll3d}
          alt="Golden Vedic scroll with embossed Om symbol, feather quill in a brass inkwell, resting on a glowing circular zodiac wheel platform"
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(227,168,43,0.22)]"
        />
      </motion.div>
    </div>
  );
}
