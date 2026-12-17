import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";

export interface TiltGlowCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  as?: "article" | "section" | "div" | "aside";
  headingLevel?: 2 | 3 | 4;
  padding?: "none" | "sm" | "md" | "lg";
  contentClassName?: string;
  maxTilt?: number;
  perspective?: number;
  scale?: number;
  glowSize?: number;
  glowColor?: string;
  accentColor?: string;
  disableTilt?: boolean;
  disableGlow?: boolean;
}

const PADDING: Record<NonNullable<TiltGlowCardProps["padding"]>, string> = {
  none: "",
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

const TILT_EASING = 0.14;
const GLOW_EASING = 0.22;

const mix = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

export const TiltGlowCard = forwardRef<HTMLElement, TiltGlowCardProps>(
  function TiltGlowCard(
    {
      title,
      subtitle,
      icon,
      badge,
      footer,
      children,
      as = "article",
      headingLevel = 3,
      padding = "md",
      className = "",
      contentClassName = "",
      maxTilt = 7,
      perspective = 1000,
      scale = 1.015,
      glowSize = 320,
      glowColor = "#FACC15",
      accentColor,
      disableTilt = false,
      disableGlow = false,
      style,
      onFocus,
      onBlur,
      ...rest
    },
    forwardedRef,
  ) {
    const [active, setActive] = useState(false);
    const [focused, setFocused] = useState(false);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLElement | null>(null);
    const titleId = useId();
    const reduceMotion = Boolean(useReducedMotion());
    const reduceRef = useRef(reduceMotion);

    const motionState = useRef({
      rx: 0,
      ry: 0,
      scale: 1,
      mx: 0,
      my: 0,
      targetRx: 0,
      targetRy: 0,
      targetScale: 1,
      targetMx: 0,
      targetMy: 0,
      hover: false,
      frame: 0,
    });

    useEffect(() => {
      reduceRef.current = reduceMotion;
    }, [reduceMotion]);

    const setCardRef = useCallback(
      (node: HTMLElement | null) => {
        cardRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const tick = useCallback(() => {
      const card = cardRef.current;
      const m = motionState.current;
      if (!card) {
        m.frame = 0;
        return;
      }

      const snap = reduceRef.current;
      const tiltK = snap ? 1 : TILT_EASING;
      const glowK = snap ? 1 : GLOW_EASING;

      m.rx += (m.targetRx - m.rx) * tiltK;
      m.ry += (m.targetRy - m.ry) * tiltK;
      m.scale += (m.targetScale - m.scale) * tiltK;
      m.mx += (m.targetMx - m.mx) * glowK;
      m.my += (m.targetMy - m.my) * glowK;

      card.style.setProperty("--rx", m.rx.toFixed(3));
      card.style.setProperty("--ry", m.ry.toFixed(3));
      card.style.setProperty("--s", m.scale.toFixed(4));
      card.style.setProperty("--mx", m.mx.toFixed(2));
      card.style.setProperty("--my", m.my.toFixed(2));

      const settled =
        Math.abs(m.targetRx - m.rx) < 0.01 &&
        Math.abs(m.targetRy - m.ry) < 0.01 &&
        Math.abs(m.targetScale - m.scale) < 0.0005 &&
        Math.abs(m.targetMx - m.mx) < 0.1 &&
        Math.abs(m.targetMy - m.my) < 0.1;

      m.frame = settled && !m.hover ? 0 : requestAnimationFrame(tick);
    }, []);

    const start = useCallback(() => {
      if (!motionState.current.frame) {
        motionState.current.frame = requestAnimationFrame(tick);
      }
    }, [tick]);

    useEffect(() => {
      const m = motionState.current;
      return () => cancelAnimationFrame(m.frame);
    }, []);

    const canTilt = (e: ReactPointerEvent<HTMLDivElement>) =>
      !disableTilt && !reduceRef.current && e.pointerType !== "touch";

    const aim = (e: ReactPointerEvent<HTMLDivElement>) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const m = motionState.current;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      m.targetMx = x;
      m.targetMy = y;

      if (canTilt(e)) {
        m.targetRy = (x / rect.width - 0.5) * 2 * maxTilt;
        m.targetRx = -(y / rect.height - 0.5) * 2 * maxTilt;
        m.targetScale = scale;
      }
      start();
    };

    const handlePointerEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      const m = motionState.current;
      m.hover = true;

      if (rect) {
        m.mx = m.targetMx = e.clientX - rect.left;
        m.my = m.targetMy = e.clientY - rect.top;
      }
      setActive(true);
      aim(e);
    };

    const handlePointerLeave = () => {
      const m = motionState.current;
      m.hover = false;
      m.targetRx = 0;
      m.targetRy = 0;
      m.targetScale = 1;
      setActive(false);
      start();
    };

    const handleFocus = (e: FocusEvent<HTMLElement>) => {
      onFocus?.(e);
      const rect = wrapperRef.current?.getBoundingClientRect();
      const m = motionState.current;
      if (rect && !m.hover) {
        m.targetMx = rect.width / 2;
        m.targetMy = rect.height * 0.3;
        m.mx = m.targetMx;
        m.my = m.targetMy;
        start();
      }
      setFocused(true);
    };

    const handleBlur = (e: FocusEvent<HTMLElement>) => {
      onBlur?.(e);
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setFocused(false);
      }
    };

    const glowVisible = !disableGlow && (active || focused);
    const tiltActive = active && !disableTilt && !reduceMotion;
    const Tag = as as ElementType;
    const Heading = `h${headingLevel}` as ElementType;
    const hasHeader = Boolean(title || subtitle || icon || badge);

    const lift = (px: number): CSSProperties => ({
      transform: `translateZ(${tiltActive ? px : 0}px)`,
      transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
    });

    const spotlight = accentColor
      ? `radial-gradient(circle at 42% 42%, ${mix(glowColor, 20)}, transparent 62%), radial-gradient(circle at 66% 66%, ${mix(accentColor, 16)}, transparent 60%)`
      : `radial-gradient(circle, ${mix(glowColor, 18)}, transparent 68%)`;

    const edgeLight = accentColor
      ? `radial-gradient(circle at 45% 45%, ${mix(glowColor, 90)}, ${mix(accentColor, 65)} 45%, transparent 70%)`
      : `radial-gradient(circle, ${mix(glowColor, 90)}, transparent 70%)`;

    const followCursor =
      "translate3d(calc(var(--mx, 0) * 1px - 50%), calc(var(--my, 0) * 1px - 50%), 0)";

    const cardStyle: CSSProperties = {
      transform: ``,
      boxShadow:
        "",
      ...style,
    };

    return (
      <div
        ref={wrapperRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={aim}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className={`relative ${className}`.trim()}
      >
        <Tag
          ref={setCardRef}
          aria-labelledby={title ? titleId : undefined}
          {...rest}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={cardStyle}
          className={`relative isolate h-full w-full  text-(--tone-text) outline-none transform-3d ${active ? "will-change-transform" : ""
            }`.trim()}
        >
          {/* Frosted surface */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] "
          >
            {!disableGlow && (
              <div
                className="absolute top-0 left-0 rounded-full transition-opacity duration-500 ease-out"
                
              />
            )}
          </div>

          {/* Cursor-following border glow */}
          {!disableGlow && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit] p-[1.5px] transition-opacity duration-500 ease-out"
              style={{
                opacity: glowVisible ? 1 : 0,
                WebkitMask:
                  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
              }}
            >
              <span
                className="absolute top-0 left-0 block rounded-full"
                style={{
                  width: glowSize * 0.85,
                  height: glowSize * 0.85,
                  transform: followCursor,
                  background: edgeLight,
                }}
              />
            </span>
          )}

          {/* Content */}
          <div
            className={`relative flex h-full flex-col transform-3d ${PADDING[padding]} ${contentClassName}`.trim()}
          >
            {hasHeader && (
              <header className="mb-4 min-w-0" style={lift(24)}>
                {(icon || badge) && (
                  <div className="mb-3 flex items-start justify-between gap-3">
                    {icon ? (
                      <span aria-hidden="true">{icon}</span>
                    ) : (
                      <span />
                    )}
                    {badge && <span>{badge}</span>}
                  </div>
                )}
                {title && (
                  <Heading
                    id={titleId}
                    className="font-heading text-lg font-bold text-(--tone-text)"
                  >
                    {title}
                  </Heading>
                )}
                {subtitle && (
                  <p className="mt-1 text-xs text-(--tone-body)">{subtitle}</p>
                )}
              </header>
            )}

            {children && (
              <div className="min-w-0 flex-1" style={lift(16)}>
                {children}
              </div>
            )}

            {footer && (
              <footer
                className="mt-5 border-t border-(--tone-border) pt-4"
                style={lift(20)}
              >
                {footer}
              </footer>
            )}
          </div>
        </Tag>
      </div>
    );
  },
);

export default TiltGlowCard;
