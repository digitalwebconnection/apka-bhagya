import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_CITY,
  buildPanchangForQuery,
  toUtcDate,
} from "../data/panchang.mock";
import { computeLiveRunningNow } from "../engine/liveRunningNow";
import type {
  GhatiMode,
  LiveRunningNowItem,
  MuhurtaPeriod,
  PanchangCity,
  PanchangData,
  VedicClockState,
} from "../types/panchang.types";

function formatTwo(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function addDaysIso(dateIso: string, deltaDays: number): string {
  const d = toUtcDate(dateIso);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function usePanchang() {
  const [initialDateIso] = useState<string>(getTodayIso);
  const [selectedCity, setSelectedCity] = useState<PanchangCity>(DEFAULT_CITY);
  const [selectedDateIso, setSelectedDateIso] =
    useState<string>(initialDateIso);
  const [appliedCity, setAppliedCity] = useState<PanchangCity>(DEFAULT_CITY);
  const [appliedDateIso, setAppliedDateIso] =
    useState<string>(initialDateIso);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [ghatiMode, setGhatiMode] = useState<GhatiMode>("60");
  const [muhurtaPeriod, setMuhurtaPeriod] = useState<MuhurtaPeriod>("day");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [nowTimestamp, setNowTimestamp] = useState<number>(() => Date.now());

  const loadingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setNowTimestamp(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const data: PanchangData = useMemo(
    () => buildPanchangForQuery(appliedCity, appliedDateIso),
    [appliedCity, appliedDateIso],
  );

  const triggerQuery = useCallback(
    (nextCity: PanchangCity, nextDateIso: string) => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
      setIsLoading(true);
      loadingTimerRef.current = window.setTimeout(() => {
        setAppliedCity(nextCity);
        setAppliedDateIso(nextDateIso);
        setElapsedSeconds(0);
        setIsLoading(false);
      }, 380);
    },
    [],
  );

  const submitQuery = useCallback(() => {
    triggerQuery(selectedCity, selectedDateIso);
  }, [selectedCity, selectedDateIso, triggerQuery]);

  const stepDate = useCallback(
    (deltaDays: number) => {
      const nextDate = addDaysIso(selectedDateIso, deltaDays);
      setSelectedDateIso(nextDate);
      triggerQuery(selectedCity, nextDate);
    },
    [selectedCity, selectedDateIso, triggerQuery],
  );

  const selectCity = useCallback((city: PanchangCity) => {
    setSelectedCity(city);
  }, []);

  const selectDate = useCallback((dateIso: string) => {
    setSelectedDateIso(dateIso);
  }, []);

  const vedicClock: VedicClockState = useMemo(() => {
    // 1 solar second = 2.5 vipalas in a 60-ghati Vedic day (86,400s = 216,000 vipalas)
    const vipalaDelta = Math.floor(elapsedSeconds * 2.5);
    const totalBaseVipalas = data.baseVedicSeconds + vipalaDelta;
    const scale = ghatiMode === "60" ? 1 : 0.5;
    const displayUnits = Math.floor(totalBaseVipalas * scale);

    const maxGhati = ghatiMode === "60" ? 60 : 30;
    const ghati = Math.floor(displayUnits / 3600) % maxGhati;
    const pala = Math.floor(displayUnits / 60) % 60;
    const vipala = displayUnits % 60;

    // Reference sunset ghati/pala delta from sunrise (621 solar min = 25g 52p; at 6g 21p elapsed -> 19g 31p left)
    const elapsedPalasFromBase = Math.floor(vipalaDelta / 60);
    const initialPalasToSunset = 19 * 60 + 31;
    const palasToSunset = Math.max(
      0,
      initialPalasToSunset - elapsedPalasFromBase,
    );
    const remGhati = Math.floor(palasToSunset / 60);
    const remPala = palasToSunset % 60;

    const currentMinutes = data.referenceTimeMinutes + elapsedSeconds / 60;
    const totalDaySpan = data.nextSunriseMinutes - data.sunriseMinutes;
    const clampPercent = (val: number) => Math.max(0, Math.min(100, val));

    const dayProgressPercent = clampPercent(
      ((currentMinutes - data.sunriseMinutes) / totalDaySpan) * 100,
    );
    const rahuStartPercent = clampPercent(
      ((data.inauspiciousHero.startMinutes - data.sunriseMinutes) /
        totalDaySpan) *
        100,
    );
    const rahuWidthPercent = clampPercent(
      ((data.inauspiciousHero.endMinutes - data.inauspiciousHero.startMinutes) /
        totalDaySpan) *
        100,
    );
    const abhijitStartPercent = clampPercent(
      ((data.auspiciousHero.startMinutes - data.sunriseMinutes) /
        totalDaySpan) *
        100,
    );
    const abhijitWidthPercent = clampPercent(
      ((data.auspiciousHero.endMinutes - data.auspiciousHero.startMinutes) /
        totalDaySpan) *
        100,
    );

    return {
      formatted: `${formatTwo(ghati)}:${formatTwo(pala)}:${formatTwo(vipala)}`,
      ghati,
      pala,
      vipala,
      remainingText:
        palasToSunset > 0
          ? `Day: ${remGhati} ghati ${formatTwo(remPala)} pala to sunset`
          : "Night phase until next sunrise",
      dayProgressPercent,
      rahuStartPercent,
      rahuWidthPercent,
      abhijitStartPercent,
      abhijitWidthPercent,
      currentMinutes,
      modeLabel: ghatiMode === "60" ? "60 Ghati" : "30 Ghati",
    };
  }, [data, elapsedSeconds, ghatiMode]);

  const liveRunningNow: LiveRunningNowItem[] = useMemo(() => {
    const computed = computeLiveRunningNow(new Date(nowTimestamp), data.city);
    if (computed && computed.length === 3) {
      return computed;
    }

    const elapsedMins = Math.floor(elapsedSeconds / 60);
    return data.runningNow.map((item) => {
      const rem = Math.max(0, item.remainingMinutes - elapsedMins);
      const pct = Math.min(
        100,
        Math.max(
          8,
          Math.round(
            ((item.totalMinutes - rem) / Math.max(1, item.totalMinutes)) * 100,
          ),
        ),
      );
      return {
        ...item,
        remainingMinutes: rem,
        progressPercent: elapsedMins === 0 ? item.progressPercent : pct,
        remainingLabel: rem === 0 ? "Transitioning now" : `${rem} min left`,
      };
    });
  }, [data.city, data.runningNow, elapsedSeconds, nowTimestamp]);

  const activeDoGhatiIndex = useMemo(() => {
    const current = vedicClock.currentMinutes;
    const list = muhurtaPeriod === "day" ? data.doGhatiDay : data.doGhatiNight;
    const match = list.find(
      (m) => current >= m.startMinutes && current < m.endMinutes,
    );
    return match?.index ?? null;
  }, [
    data.doGhatiDay,
    data.doGhatiNight,
    muhurtaPeriod,
    vedicClock.currentMinutes,
  ]);

  const hasPendingChanges =
    selectedCity.id !== appliedCity.id || selectedDateIso !== appliedDateIso;

  return {
    data,
    selectedCity,
    selectedDateIso,
    hasPendingChanges,
    isLoading,
    ghatiMode,
    setGhatiMode,
    muhurtaPeriod,
    setMuhurtaPeriod,
    selectCity,
    selectDate,
    stepDate,
    submitQuery,
    vedicClock,
    liveRunningNow,
    activeDoGhatiIndex,
  };
}
