import { useCallback, useEffect, useRef, useState } from "react";

export interface UseLoadingOptions {
  /** Wait this long before showing the loader so instant operations never flicker. */
  delayMs?: number;
  /** Once shown, keep the loader visible for at least this long. */
  minDurationMs?: number;
}

export function useLoading({
  delayMs = 150,
  minDurationMs = 400,
}: UseLoadingOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);

  const delayTimerRef = useRef<number | null>(null);
  const minTimerRef = useRef<number | null>(null);
  const shownAtRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (minTimerRef.current !== null) {
      window.clearTimeout(minTimerRef.current);
      minTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startLoading = useCallback(() => {
    clearTimers();
    setIsLoading(true);
    if (delayMs <= 0) {
      shownAtRef.current = Date.now();
      setShowLoader(true);
      return;
    }
    delayTimerRef.current = window.setTimeout(() => {
      delayTimerRef.current = null;
      shownAtRef.current = Date.now();
      setShowLoader(true);
    }, delayMs);
  }, [clearTimers, delayMs]);

  const stopLoading = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    setIsLoading(false);

    if (shownAtRef.current === null) {
      setShowLoader(false);
      return;
    }

    const elapsed = Date.now() - shownAtRef.current;
    const remaining = Math.max(0, minDurationMs - elapsed);
    if (remaining === 0) {
      shownAtRef.current = null;
      setShowLoader(false);
      return;
    }

    minTimerRef.current = window.setTimeout(() => {
      minTimerRef.current = null;
      shownAtRef.current = null;
      setShowLoader(false);
    }, remaining);
  }, [minDurationMs]);

  const withLoading = useCallback(
    async <T,>(task: () => Promise<T>): Promise<T> => {
      startLoading();
      try {
        return await task();
      } finally {
        stopLoading();
      }
    },
    [startLoading, stopLoading],
  );

  return {
    isLoading,
    showLoader,
    startLoading,
    stopLoading,
    withLoading,
  };
}
