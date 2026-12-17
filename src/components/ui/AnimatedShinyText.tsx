import type { ComponentPropsWithoutRef, CSSProperties } from "react";

export interface AnimatedShinyTextProps extends ComponentPropsWithoutRef<"span"> {
  shimmerWidth?: number;
}

export default function AnimatedShinyText({
  children,
  className = "",
  shimmerWidth = 100,
  ...props
}: AnimatedShinyTextProps) {
  return (
    <span
      style={{ "--shiny-width": `${shimmerWidth}px` } as CSSProperties}
      className={`animate-shiny-text inline-block bg-size-[var(--shiny-width)_100%] bg-clip-text bg-position-[0_0] bg-no-repeat [transition:background-position_1s_cubic-bezier(.6,.6,0,1)_infinite] bg-linear-to-r from-transparent via-current via-50% to-transparent ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
