import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Quote, Star } from "lucide-react";
import Section from "../../../../components/ui/Section";

interface Testimonial {
  name: string;
  city: string;
  service: string;
  quote: string;
  avatar: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Aarav Sharma",
    city: "Jaipur",
    service: "Free Kundli",
    avatar: "/images/reviewers/aarav.jpg",
    quote:
      "Finally an astrology platform that explains planetary houses in plain, grounded language without confusing jargon.",
  },
  {
    name: "Meera Kulkarni",
    city: "Pune",
    service: "Kundli Matching",
    avatar: "/images/reviewers/meera.jpg",
    quote:
      "The 36-Guna breakdown and Mangal Dosha explanation gave both families complete clarity and peace of mind.",
  },
  {
    name: "Rohan Desai",
    city: "Ahmedabad",
    service: "Dasha Calculator",
    avatar: "/images/reviewers/rohan.jpg",
    quote:
      "Seeing my Vimshottari Mahadasha and Antardasha timeline laid out cleanly helped me plan my career transition.",
  },
  {
    name: "Priya Nair",
    city: "Kochi",
    service: "Today's Panchang",
    avatar: "/images/reviewers/priya.jpg",
    quote:
      "I check the live Tithi, Abhijit Muhurat, and Rahu Kaal every morning before scheduling important client calls.",
  },
  {
    name: "Vikramaditya Rao",
    city: "Bengaluru",
    service: "Nakshatra Finder",
    avatar: "/images/reviewers/vikram.jpg",
    quote:
      "Accurate calculations down to the Pada and birth star. Fast, clean, and zero clutter.",
  },
  {
    name: "Ananya Verma",
    city: "New Delhi",
    service: "Numerology Report",
    avatar: "/images/reviewers/ananya.jpg",
    quote:
      "The life-path and name-number insights felt remarkably personal and practical.",
  },
];

function getCircularOffset(
  index: number,
  active: number,
  total: number,
): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function TestimonialsSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const total = TESTIMONIALS.length;

  // 3D pointer tilt for the center glass card
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 220, damping: 22 });
  const tiltY = useSpring(rawTiltY, { stiffness: 220, damping: 22 });

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3800);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, isPaused, total]);

  const step = (delta: -1 | 1) => {
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  const handleStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    didDragRef.current = false;
    setIsPaused(true);
  };

  const handleStagePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const deltaX = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    setIsPaused(false);
    if (Math.abs(deltaX) > 45) {
      didDragRef.current = true;
      step(deltaX < 0 ? 1 : -1);
    }
  };

  const handleStagePointerCancel = () => {
    dragStartXRef.current = null;
    setIsPaused(false);
  };

  const handleCardPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawTiltY.set((px - 0.5) * 14);
    rawTiltX.set((0.5 - py) * 12);
  };

  const resetCardTilt = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  return (
    <Section
      surface="base"
      className="relative overflow-hidden border-b border-(--tone-border) py-10 sm:py-14"
    >
      {/* Floating ambient orbs for glass refraction */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 28, 0], y: [0, -18, 0], scale: [1, 1.08, 1] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-1/3 left-1/4 z-0 h-80 w-80 rounded-full bg-gold/18 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -24, 0], y: [0, 22, 0], scale: [1, 1.1, 1] }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-1/4 bottom-1/4 z-0 h-72 w-72 rounded-full bg-gold/12 blur-3xl"
      />

      <div
        className="relative z-10 mx-auto max-w-7xl px-6"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-(--tone-text) sm:text-5xl">
            Clarity That People Come Back For
          </h2>
          <p className="mt-3 text-base text-(--tone-body)">
            Drag, click, or hover the 3D glass cards to explore real seeker
            experiences.
          </p>
        </div>

        {/* 3D Perspective Coverflow Stage (Drag to Scroll) */}
        <div
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerCancel}
          className="relative mx-auto mt-14 flex h-107.5 max-w-6xl cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing sm:h-105"
          style={{ perspective: "1200px" }}
        >
          {TESTIMONIALS.map((item, idx) => {
            const offset = getCircularOffset(idx, activeIndex, total);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = absOffset <= 2;

            if (!isVisible) return null;

            const translateX = offset * 235;
            const translateZ = -absOffset * 130;
            const rotateY = offset * -18;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.72;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.68 : 0.32;
            const zIndex = 30 - absOffset * 10;

            return (
              <motion.div
                key={item.name}
                style={{
                  zIndex,
                  transformStyle: "preserve-3d",
                  ...(isCenter && !prefersReducedMotion
                    ? { rotateX: tiltX, rotateY: tiltY }
                    : {}),
                }}
                animate={
                  prefersReducedMotion
                    ? {
                        x: isCenter ? 0 : translateX,
                        scale,
                        opacity,
                      }
                    : {
                        x: translateX,
                        z: translateZ,
                        rotateY: isCenter ? undefined : rotateY,
                        scale,
                        opacity,
                      }
                }
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 26,
                }}
                onClick={() => {
                  if (didDragRef.current) {
                    didDragRef.current = false;
                    return;
                  }
                  if (!isCenter) setActiveIndex(idx);
                }}
                onPointerMove={isCenter ? handleCardPointerMove : undefined}
                onPointerLeave={isCenter ? resetCardTilt : undefined}
                className="absolute w-[88vw] max-w-110 select-none sm:w-110"
              >
                {/* Dark Charcoal Card (Night) / Crisp Card (Day) */}
                <div
                  className={`relative overflow-hidden rounded-xl border p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] transition-colors sm:p-8 ${
                    isCenter
                      ? 'border-gold/60 bg-[#1B1917] in-data-[mode="day"]:border-brown/35 in-data-[mode="day"]:bg-white'
                      : 'border-(--tone-border) bg-[#141210] in-data-[mode="day"]:bg-[#FAF7F2]'
                  }`}
                >
                  {/* Top subtle inner glass rim highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/30 to-transparent"
                  />

                  <div className="relative z-20 space-y-5">
                    {/* Reviewer Portrait + Name + Service Pill */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative">
                          <img
                            src={item.avatar}
                            alt={`${item.name} from ${item.city}`}
                            className="h-14 w-14 rounded-2xl object-cover ring-2 ring-gold/70 in-data-[mode='day']:ring-brown/40"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-black shadow"
                          >
                            ★
                          </span>
                        </div>
                        <div>
                          <h3 className="font-heading text-lg font-bold text-(--tone-text)">
                            {item.name}
                          </h3>
                          <p className="text-xs text-(--tone-body)">
                            {item.city}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-md border border-(--tone-border) bg-(--tone-brown-soft)/80 px-2.5 py-1 text-[11px] font-semibold text-(--tone-text) backdrop-blur-sm">
                        {item.service}
                      </span>
                    </div>

                    {/* Quote */}
                    <div className="space-y-3">
                      <Quote
                        className="h-6 w-6 text-gold/80 in-data-[mode='day']:text-brown/80"
                        aria-hidden="true"
                      />
                      <p className="font-heading text-xl leading-relaxed font-medium text-(--tone-text) sm:text-[22px]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    {/* Stars + Index */}
                    <div className="flex items-center justify-between border-t border-(--tone-border)/70 pt-4">
                      <div
                        className="flex items-center gap-1"
                        aria-label="5 out of 5 stars"
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-gold text-gold in-data-[mode='day']:fill-brown in-data-[mode='day']:text-brown"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] font-bold text-(--tone-body)">
                        0{idx + 1} / 0{total}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
