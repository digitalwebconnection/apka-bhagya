import { useId, type SVGProps } from "react";

export interface StripedPatternProps extends SVGProps<SVGSVGElement> {
  direction?: "left" | "right";
  width?: number;
  height?: number;
}

/**
 * Diagonal SVG stripe texture adapted from Magic UI's StripedPattern.
 */
export default function StripedPattern({
  direction = "left",
  className = "",
  width = 12,
  height = 12,
  ...props
}: StripedPatternProps) {
  const id = useId();
  const w = Number(width) || 12;
  const h = Number(height) || 12;

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full stroke-[0.75] ${className}`.trim()}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
          {direction === "left" ? (
            <>
              <line x1="0" y1={h} x2={w} y2="0" stroke="currentColor" />
              <line x1={-w} y1={h} x2="0" y2="0" stroke="currentColor" />
              <line x1={w} y1={h} x2={w * 2} y2="0" stroke="currentColor" />
            </>
          ) : (
            <>
              <line x1="0" y1="0" x2={w} y2={h} stroke="currentColor" />
              <line x1={-w} y1="0" x2="0" y2={h} stroke="currentColor" />
              <line x1={w} y1="0" x2={w * 2} y2={h} stroke="currentColor" />
            </>
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
