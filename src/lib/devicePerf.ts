import { useEffect, useState, type RefObject } from "react";

export function isLowEndOrMobile(): boolean {
  if (typeof window === "undefined") return false;
  const isNarrow = window.innerWidth < 768;
  const cores =
    typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined;
  const isLowCore = typeof cores === "number" && cores > 0 && cores <= 4;
  return isNarrow || isLowCore;
}

export function useIsLowEndOrMobile(): boolean {
  const [lowEnd, setLowEnd] = useState<boolean>(isLowEndOrMobile);

  useEffect(() => {
    const onResize = () => {
      setLowEnd(isLowEndOrMobile());
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return lowEnd;
}

export function useInViewport<T extends Element>(
  ref: RefObject<T | null>,
  rootMargin = "160px",
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
