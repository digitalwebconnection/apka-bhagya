import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type MouseEvent,
} from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

export interface AnimatedThemeTogglerProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  duration?: number;
  size?: "sm" | "md";
}

// Percentage coordinates ensure Chrome scales clip-path accurately on fractional DPI displays.
function getCircularClipPaths(
  cx: number,
  cy: number,
  maxRadius: number,
  viewportWidth: number,
  viewportHeight: number,
): [string, string] {
  const toX = (x: number) => `${(x / viewportWidth) * 100}%`;
  const toY = (y: number) => `${(y / viewportHeight) * 100}%`;
  const toRadius = (r: number) =>
    `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;
  const origin = `${toX(cx)} ${toY(cy)}`;

  return [
    `circle(0% at ${origin})`,
    `circle(${toRadius(maxRadius)} at ${origin})`,
  ];
}

export function AnimatedThemeToggler({
  className = "",
  duration = 1500,
  size = "md",
  onClick,
  ...props
}: AnimatedThemeTogglerProps) {
  const { isNight, toggleMode } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);

  const cancelAnim = useCallback(() => {
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  }, []);

  useEffect(() => {
    const iconEl = iconRef.current;
    return () => {
      cancelAnim();
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
        fadeTimeoutRef.current = null;
      }
      iconEl?.style.removeProperty("view-transition-name");
      const root = document.documentElement;
      delete root.dataset.themeFade;
      if (root.dataset.themeVt !== "active") return;
      delete root.dataset.themeVt;
      root.style.removeProperty("--theme-vt-duration");
      root.style.removeProperty("--theme-vt-clip-from");
    };
  }, [cancelAnim]);

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;

      const button = buttonRef.current;
      const root = document.documentElement;
      if (
        !button ||
        isTransitioningRef.current ||
        root.dataset.themeVt === "active"
      ) {
        return;
      }

      const prefersReducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      if (prefersReducedMotion) {
        toggleMode();
        return;
      }

      if (typeof document.startViewTransition !== "function") {
        if (fadeTimeoutRef.current !== null) {
          window.clearTimeout(fadeTimeoutRef.current);
        }
        root.dataset.themeFade = "active";
        toggleMode();
        fadeTimeoutRef.current = window.setTimeout(() => {
          delete root.dataset.themeFade;
          fadeTimeoutRef.current = null;
        }, 380);
        return;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const { top, left, width, height } = button.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;
      const maxRadius = Math.hypot(
        Math.max(x, viewportWidth - x),
        Math.max(y, viewportHeight - y),
      );
      const clipPath = getCircularClipPaths(
        x,
        y,
        maxRadius,
        viewportWidth,
        viewportHeight,
      );

      root.dataset.themeVt = "active";
      root.style.setProperty("--theme-vt-duration", `${duration}ms`);
      // Pin initial clip-path in CSS so the new snapshot never paints unclipped before ready.then().
      root.style.setProperty("--theme-vt-clip-from", clipPath[0]);
      iconRef.current?.style.setProperty(
        "view-transition-name",
        "astro-theme-toggle-icon",
      );

      const cleanup = () => {
        isTransitioningRef.current = false;
        iconRef.current?.style.removeProperty("view-transition-name");
        delete root.dataset.themeVt;
        root.style.removeProperty("--theme-vt-duration");
        root.style.removeProperty("--theme-vt-clip-from");
        cancelAnim();
      };

      isTransitioningRef.current = true;
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          toggleMode();
        });
      });

      if (typeof transition?.finished?.finally === "function") {
        transition.finished.finally(cleanup).catch(() => {});
      } else {
        cleanup();
      }

      const ready = transition?.ready;
      if (ready && typeof ready.then === "function") {
        ready
          .then(() => {
            const anim = document.documentElement.animate(
              { clipPath },
              {
                duration,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "forwards",
                pseudoElement: "::view-transition-new(root)",
              },
            );
            activeAnimRef.current = anim;
          })
          .catch(() => {});
      }
    },
    [cancelAnim, duration, onClick, toggleMode],
  );

  const modeLabel = isNight ? "Switch to Day mode" : "Switch to Night mode";
  const sizeClass = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const toneClass = isNight
    ? "text-gold hover:bg-gold/10"
    : "text-brown hover:bg-(--tone-surface)";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-label={modeLabel}
      title={modeLabel}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-brown/60 bg-(--tone-bg) transition-colors hover:border-gold ${sizeClass} ${toneClass} ${className}`.trim()}
      {...props}
    >
      <span
        ref={iconRef}
        className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center"
      >
        <Sun
          aria-hidden="true"
          className={`absolute h-4 w-4 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isNight
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0"
          }`}
        />
        <Moon
          aria-hidden="true"
          className={`absolute h-4 w-4 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isNight
              ? "scale-0 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100"
          }`}
        />
      </span>
    </button>
  );
}

export default AnimatedThemeToggler;
