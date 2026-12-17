import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number;
  startValue?: number;
  direction?: "up" | "down";
  delay?: number;
  decimalPlaces?: number;
}

export default function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className = "",
  decimalPlaces = 0,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const motionValue = useMotionValue(direction === "down" ? value : startValue);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  const formatNumber = useCallback(
    (num: number) =>
      Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      }).format(Number(num.toFixed(decimalPlaces))),
    [decimalPlaces],
  );

  useEffect(() => {
    if (prefersReducedMotion) return;
    let timer: ReturnType<typeof setTimeout> | null = null;

    if (isInView) {
      timer = setTimeout(() => {
        motionValue.set(direction === "down" ? startValue : value);
      }, delay * 1000);
    }

    return () => {
      if (timer !== null) clearTimeout(timer);
    };
  }, [
    motionValue,
    isInView,
    delay,
    value,
    direction,
    startValue,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest);
      }
    });
  }, [springValue, formatNumber, prefersReducedMotion]);

  return (
    <span
      ref={ref}
      className={`inline-block tracking-wider tabular-nums ${className}`.trim()}
      {...props}
    >
      {prefersReducedMotion ? formatNumber(value) : formatNumber(startValue)}
    </span>
  );
}
