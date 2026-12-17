import * as React from "react";

export interface Spring {
  position: number;
  velocity: number;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(prefersReducedMotion);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function useLazyRef<T>(init: () => T): React.RefObject<T> {
  const ref = React.useRef<T | null>(null);
  if (ref.current === null) {
    ref.current = init();
  }
  return ref as React.RefObject<T>;
}

export function springStep(
  spring: Spring,
  target: number,
  delta: number,
  stiffness = 180,
  damping = 0.82,
): void {
  const dt = Math.min(delta, 0.05);
  const c = damping * 2 * Math.sqrt(stiffness);
  const force = (target - spring.position) * stiffness;
  spring.velocity = (spring.velocity + force * dt) * Math.max(0, 1 - c * dt * 0.15);
  spring.position += spring.velocity * dt;
}

export function useAnimationLoop(
  containerRef: React.RefObject<HTMLElement | null>,
  step: (time: number, delta: number) => boolean,
): { kick: () => void } {
  const stepRef = React.useRef(step);
  stepRef.current = step;
  const rafRef = React.useRef<number | null>(null);
  const lastRef = React.useRef<number>(0);

  const tick = React.useCallback((now: number) => {
    rafRef.current = null;
    const prev = lastRef.current || now;
    lastRef.current = now;
    const delta = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    const keepGoing = stepRef.current(now / 1000, delta);
    if (keepGoing) {
      rafRef.current = window.requestAnimationFrame(tick);
    } else {
      lastRef.current = 0;
    }
  }, []);

  const kick = React.useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  }, [tick]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) kick();
      },
      { rootMargin: "120px" },
    );
    observer.observe(el);
    kick();
    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [containerRef, kick]);

  return React.useMemo(() => ({ kick }), [kick]);
}

export function useInView(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = "0px",
): boolean {
  const [inView, setInView] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

export function useInterval(
  callback: () => void,
  delayMs: number,
  active = true,
): void {
  const saved = React.useRef(callback);
  saved.current = callback;
  React.useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => saved.current(), delayMs);
    return () => window.clearInterval(id);
  }, [delayMs, active]);
}
