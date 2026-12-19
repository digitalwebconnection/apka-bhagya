import { lazy, useCallback, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import ViewportMount from "../../../../components/common/ViewportMount";
import type { CalendarDayInfo } from "../../../../components/ui/tear-off-calendar";
import { getGujaratiDayPanchang } from "../utils/gujaratiPanchang";
import SectionHeader from "./shared/SectionHeader";

const TearOffCalendar = lazy(() =>
  import("../../../../components/ui/tear-off-calendar").then((m) => ({
    default: m.TearOffCalendar,
  })),
);

interface GujaratiCalendarSectionProps {
  selectedDateIso: string;
  isNight: boolean;
  onSelectDate: (isoDate: string) => void;
}

function CalendarSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading Panchang Calendar"
      className="rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-card"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="panchang-skeleton h-7 w-40 rounded-lg" />
        <div className="flex gap-2">
          <div className="panchang-skeleton h-8 w-8 rounded-lg" />
          <div className="panchang-skeleton h-8 w-16 rounded-lg" />
          <div className="panchang-skeleton h-8 w-8 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="panchang-skeleton h-16 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function GujaratiCalendarSection({
  selectedDateIso,
  isNight,
  onSelectDate,
}: GujaratiCalendarSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [fallbackDate] = useState(() => new Date());
  const dayCacheRef = useRef<Map<string, CalendarDayInfo>>(new Map());

  const todayDate = useMemo(() => {
    const [y, m, d] = selectedDateIso.split("-").map(Number);
    if (!y || !m || !d) return fallbackDate;
    return new Date(y, m - 1, d);
  }, [selectedDateIso, fallbackDate]);

  const getDayInfo = useCallback(
    (dateKey: string): CalendarDayInfo | undefined => {
      const cached = dayCacheRef.current.get(dateKey);
      if (cached) return cached;

      const p = getGujaratiDayPanchang(dateKey);
      const info: CalendarDayInfo = {
        topLabel: p.enTithiShort,
        fullTithi: p.enTithiFull,
        bottomLabel: p.enNakshatra,
        badge: p.enVrat,
        highlight: p.isPurnima
          ? "purnima"
          : p.isAmavasya
            ? "amavasya"
            : p.isEkadashi
              ? "ekadashi"
              : undefined,
        sunrise: p.sunrise,
        sunset: p.sunset,
        gujMonth: p.enMonth,
      };
      dayCacheRef.current.set(dateKey, info);
      return info;
    },
    [],
  );

  return (
    <section
      id="gujarati-calendar"
      aria-labelledby="gujarati-calendar-heading"
      className="scroll-mt-28 overflow-x-clip"
    >
      <SectionHeader
        id="gujarati-calendar-heading"
        icon={CalendarDays}
        eyebrow="Monthly Panchang Calendar"
        title="Panchang Calendar"
        subtitle="Explore monthly Tithi, Nakshatra, Ekadashi, Purnima, Amavasya, and sunrise timings — pull to tear off sheets or click any date for details."
        isNight={isNight}
      />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.4,
          ease: "easeOut",
        }}
        className="mt-8"
      >
        <ViewportMount
          keepMounted
          rootMargin="320px"
          fallback={<CalendarSkeleton />}
        >
          <TearOffCalendar
            defaultMonth={todayDate}
            today={todayDate}
            accent="#FFB002"
            locale="en-US"
            getDayInfo={getDayInfo}
            todayLabel="Today"
            pullHintText="Pull to tear off"
            enableNotes={false}
            onDaySelect={onSelectDate}
          />
        </ViewportMount>
      </motion.div>
    </section>
  );
}
