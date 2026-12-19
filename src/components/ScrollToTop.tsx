import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { getLenis } from "../lib/lenisRegistry";

function scrollToHashTarget(hash: string): boolean {
  const id = decodeURIComponent(hash.slice(1));
  if (!id) return false;

  const target = document.getElementById(id);
  if (!target) return false;

  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { immediate: true });
  } else {
    target.scrollIntoView({ behavior: "instant" });
  }
  return true;
}

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const prevPathnameRef = useRef<string | null>(null);
  const prevHashRef = useRef<string>("");

  useLayoutEffect(() => {
    const isInitialMount = prevPathnameRef.current === null;
    const pathnameChanged = prevPathnameRef.current !== pathname;
    const hashChanged = prevHashRef.current !== hash;

    prevPathnameRef.current = pathname;
    prevHashRef.current = hash;

    // Only scroll on initial mount, pathname changes, or when navigating to a #hash.
    // Query-only / tab-only changes on the same pathname do not trigger a scroll.
    if (!isInitialMount && !pathnameChanged && !(hashChanged && hash)) {
      return;
    }

    if (hash && scrollToHashTarget(hash)) {
      return;
    }

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    // If a lazy-loaded route is still resolving Suspense, scroll to the #hash target
    // once its element mounts into the DOM (without touching query-only updates).
    if (!hash) return undefined;

    let cancelled = false;
    const observer = new MutationObserver(() => {
      if (cancelled) return;
      if (scrollToHashTarget(hash)) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    const timeoutId = window.setTimeout(() => observer.disconnect(), 3000);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.clearTimeout(timeoutId);
    };
  }, [pathname, hash]);

  return null;
}
