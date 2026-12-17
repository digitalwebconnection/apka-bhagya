import { AnimatePresence, motion } from "framer-motion";
import type { ScrollSlide } from "./scrollTextures";

export interface PanchangScrollStaticProps {
  slides: ScrollSlide[];
  activeIndex: number;
  isNight: boolean;
  reducedMotion: boolean;
}

export default function PanchangScrollStatic({
  slides,
  activeIndex,
  isNight,
  reducedMotion,
}: PanchangScrollStaticProps) {
  const slide = slides[activeIndex] ?? slides[0];
  if (!slide) return null;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center px-3 py-2 select-none"
      aria-hidden="true"
    >
      {/* Subtle brass zodiac wheel peeking on the right, matching the reference image */}
      <div
        className={`pointer-events-none absolute right-2 top-1/2 hidden h-56 w-56 -translate-y-1/2 rounded-full border-4 bg-radial shadow-inner sm:block ${
          isNight
            ? "border-[#FACC15]/40 from-amber-400/30 via-amber-700/25 to-amber-950/40"
            : "border-amber-700/35 from-amber-300/35 via-amber-500/25 to-amber-800/30"
        }`}
      >
        <div className="absolute inset-4 rounded-full border border-dashed border-amber-900/30" />
        <div className="absolute inset-11 rounded-full border border-amber-900/25" />
      </div>

      {/* Hanging Scroll Assembly */}
      <div className="relative z-10 flex w-full max-w-[270px] flex-col items-center sm:max-w-[295px]">
        {/* Top Wooden Rod + Turned Brass Finials */}
        <div className="relative z-20 flex w-[116%] items-center justify-center">
          {/* Left finial */}
          <div className="h-3 w-4 rounded-l-full bg-linear-to-b from-amber-300 via-amber-600 to-amber-900 shadow-sm" />
          <div className="h-4.5 w-2 rounded-xs bg-linear-to-b from-amber-200 via-amber-500 to-amber-800" />
          {/* Wooden rod + rolled parchment top cylinder */}
          <div className="relative flex h-6 flex-1 items-center justify-center rounded-full border border-[#5D3313]/60 bg-linear-to-b from-[#6B3B16] via-[#4A270D] to-[#2F1606] shadow-md">
            <div className="h-7 w-[88%] rounded-full border border-[#8E5624]/50 bg-linear-to-b from-[#F5E0AD] via-[#D8A559] to-[#8C5421] shadow-[0_6px_12px_-3px_rgba(66,30,6,0.45)]" />
          </div>
          {/* Right finial */}
          <div className="h-4.5 w-2 rounded-xs bg-linear-to-b from-amber-200 via-amber-500 to-amber-800" />
          <div className="h-3 w-4 rounded-r-full bg-linear-to-b from-amber-300 via-amber-600 to-amber-900 shadow-sm" />
        </div>

        {/* Parchment Body */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0.4, scaleY: 0.12 }
            }
            animate={{ opacity: 1, scaleY: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0.85 }
                : { opacity: 0.4, scaleY: 0.12 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "top center" }}
            className={`relative -mt-1.5 flex min-h-[258px] w-[88%] flex-col items-center justify-center overflow-hidden rounded-b-lg border border-[#965924]/50 bg-radial from-[#F7E5B8] via-[#E3BD76] to-[#B77C37] px-5 py-6 text-center sm:min-h-[285px] ${
              isNight
                ? "shadow-[0_24px_48px_-12px_rgba(0,0,0,0.85),0_0_28px_-6px_rgba(250,204,21,0.25),inset_0_12px_18px_-10px_rgba(58,26,6,0.45)]"
                : "shadow-[0_18px_36px_-14px_rgba(74,36,8,0.45),inset_0_12px_18px_-10px_rgba(58,26,6,0.45)]"
            }`}
          >
            {/* Inner subtle vintage border */}
            <div className="pointer-events-none absolute inset-2.5 rounded-sm border border-[#7A4418]/25" />

            {slide.kind === "title" && (
              <div className="relative z-10 flex flex-col items-center">
                <span className="text-xs font-bold tracking-widest text-[#8C3311]">
                  ✦ ॐ ✦
                </span>
                <div
                  className="mt-2 leading-[1.06] font-bold text-[#1A0D05]"
                  style={{
                    fontFamily:
                      '"Noto Serif Devanagari", Georgia, serif',
                  }}
                >
                  <div className="text-4xl sm:text-[42px]">आज</div>
                  <div className="text-4xl sm:text-[42px]">का</div>
                  <div className="text-3xl sm:text-[38px]">पंचांग</div>
                </div>
                <p className="mt-3 text-[11px] font-semibold text-[#4B2B13]">
                  {slide.shortDate}
                </p>
                <span className="mt-2 font-heading text-xs font-bold text-[#7C2D12]">
                  ◆ Tithi: {slide.tithi} ◆
                </span>
              </div>
            )}

            {slide.kind === "core" && (
              <div className="relative z-10 w-full divide-y divide-[#7A4418]/25">
                <p className="pb-2 text-[10px] font-bold tracking-wider text-[#8C3311] uppercase">
                  {slide.eyebrow}
                </p>
                <div className="py-2">
                  <span className="block text-[9px] font-bold tracking-widest text-[#8A4618] uppercase">
                    Tithi
                  </span>
                  <span className="font-heading text-base font-bold text-[#160903]">
                    {slide.tithi}
                  </span>
                </div>
                <div className="py-2">
                  <span className="block text-[9px] font-bold tracking-widest text-[#8A4618] uppercase">
                    Nakshatra
                  </span>
                  <span className="font-heading text-base font-bold text-[#160903]">
                    {slide.nakshatra}
                  </span>
                </div>
                <div className="pt-2">
                  <span className="block text-[9px] font-bold tracking-widest text-[#8A4618] uppercase">
                    Yoga • Karana
                  </span>
                  <span className="font-heading text-sm font-bold text-[#160903]">
                    {slide.yogaKarana}
                  </span>
                </div>
              </div>
            )}

            {slide.kind === "muhurat" && (
              <div className="relative z-10 w-full space-y-3">
                <p className="text-[10px] font-bold tracking-wider text-[#8C3311] uppercase">
                  {slide.eyebrow}
                </p>
                <div className="border-b border-[#7A4418]/25 pb-3">
                  <span className="block text-[10px] font-bold text-[#0F4D2E] uppercase">
                    ✦ Abhijit Muhurat
                  </span>
                  <span className="mt-0.5 block font-heading text-base font-bold text-[#0A3820]">
                    {slide.abhijitWindow}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-[#8F1D14] uppercase">
                    ◆ Rahu Kaal
                  </span>
                  <span className="mt-0.5 block font-heading text-base font-bold text-[#6B0F09]">
                    {slide.rahuWindow}
                  </span>
                </div>
              </div>
            )}

            {slide.kind === "celestial" && (
              <div className="relative z-10 w-full space-y-2.5">
                <p className="text-[10px] font-bold tracking-wider text-[#8C3311] uppercase">
                  {slide.eyebrow}
                </p>
                <div className="grid grid-cols-2 divide-x divide-y divide-[#7A4418]/25 border-t border-[#7A4418]/25">
                  {[
                    { k: "Sunrise", v: slide.sunrise },
                    { k: "Sunset", v: slide.sunset },
                    { k: "Paksha", v: slide.paksha },
                    { k: "Vikram", v: slide.vikramYear },
                  ].map((item) => (
                    <div key={item.k} className="px-2 py-2.5">
                      <span className="block text-[9px] font-bold tracking-wider text-[#8A4618] uppercase">
                        {item.k}
                      </span>
                      <span className="font-heading text-sm font-bold text-[#160903]">
                        {item.v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
