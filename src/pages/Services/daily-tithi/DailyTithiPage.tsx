import { useEffect, useRef } from "react";
import { useTheme } from "../../../hooks/useTheme";
import HeroSection from "./components/HeroSection";
import GujaratiCalendarSection from "./components/GujaratiCalendarSection";
import InauspiciousSection from "./components/InauspiciousSection";
import PanchangDetailsSection from "./components/PanchangDetailsSection";
import RunningNowSection from "./components/RunningNowSection";
import SectionSubnav from "./components/SectionSubnav";
import { usePanchang } from "./hooks/usePanchang";

export default function PanchangPage() {
  const {
    data,
    selectedDateIso,
    hasPendingChanges,
    isLoading,
    ghatiMode,
    setGhatiMode,
    selectDate,
    stepDate,
    submitQuery,
    vedicClock,
    liveRunningNow,
  } = usePanchang();

  const { mode } = useTheme();
  const isNight = mode === "night";

  const contentRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Today's Panchang — ${data.formattedShortDate} | Apka Bhagya`;

    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content =
      "The Vedic almanac for today: tithi, nakshatra, yoga, karana, shubh muhurat, rahu kaal, planetary positions, and do ghati muhurta.";

    return () => {
      document.title = prevTitle;
    };
  }, [data.formattedShortDate]);

  // Keep sticky subnav offset flush below whichever site <header> is active (mobile vs desktop)
  useEffect(() => {
    const rootEl = contentRootRef.current;
    if (!rootEl) return undefined;

    const syncOffset = () => {
      const headers = Array.from(document.querySelectorAll<HTMLElement>("header"));
      const activeHeader = headers.find((el) => el.offsetHeight > 0);
      if (activeHeader) {
        const height = Math.ceil(activeHeader.getBoundingClientRect().height);
        rootEl.style.setProperty("--panchang-nav-offset", `${height}px`);
      }
    };

    syncOffset();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncOffset)
        : null;
    document.querySelectorAll<HTMLElement>("header").forEach((h) => ro?.observe(h));
    window.addEventListener("resize", syncOffset, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncOffset);
    };
  }, []);

  return (
    <div className="panchang-surface min-h-screen overflow-x-clip">
      {/* 1. HERO */}
      <HeroSection
        data={data}
        selectedDateIso={selectedDateIso}
        hasPendingChanges={hasPendingChanges}
        isLoading={isLoading}
        ghatiMode={ghatiMode}
        vedicClock={vedicClock}
        onSelectDate={selectDate}
        onStepDate={stepDate}
        onSubmitQuery={submitQuery}
        onChangeGhatiMode={setGhatiMode}
      />

      {/* Sticky Section Navigation (scroll-state + scrollspy) */}
      <div className="panchang-content-root" ref={contentRootRef}>
        <SectionSubnav contentRootRef={contentRootRef} />

        {/* Alternating full-bleed bands so each section separates cleanly */}
        <div>
          {/* 2. TODAY'S PANCHANG DETAILS (Crisp White / Obsidian Elevated) */}
          <div
            className={`border-b transition-colors duration-200 ${isNight
                ? "border-[#241C14] bg-[#110D0A]"
                : "border-[#EFE3CF] bg-white"
              }`}
          >
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
              <PanchangDetailsSection data={data} isLoading={isLoading} isNight={isNight} />
            </div>
          </div>
          {/* 5. GUJARATI PANCHANG TEAR-OFF CALENDAR */}
          <div
            className={`transition-colors duration-200 ${isNight ? "bg-[#110D0A]" : "bg-white"
              }`}
          >
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
              <GujaratiCalendarSection
                selectedDateIso={selectedDateIso}
                isNight={isNight}
                onSelectDate={selectDate}
              />
            </div>
          </div>

          {/* 3. INAUSPICIOUS TIMINGS (Soft Warm Rose-Sand Tint / Deep Plum-Obsidian) */}
          <div
            className={`border-b transition-colors duration-200 ${isNight
                ? "border-[#281C18] bg-[#150F0D]"
                : "border-[#F0DDD6] bg-[#FCF4EE]"
              }`}
          >
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
              <InauspiciousSection data={data} isLoading={isLoading} isNight={isNight} />
            </div>
          </div>

          {/* 4. RUNNING RIGHT NOW (Warm Cream / Obsidian Base) */}
          <div
            className={`border-b transition-colors duration-200 ${isNight
                ? "border-[#241C14] bg-black"
                : "border-[#EFE3CF] bg-[#FFFBF4]"
              }`}
          >
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
              <RunningNowSection items={liveRunningNow} isLoading={isLoading} isNight={isNight} />
            </div>
          </div>


        </div>
      </div>
    </div>
  );
}
