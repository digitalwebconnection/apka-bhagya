import * as React from "react";

export interface CanvasSurface {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
}

export function useCanvas(
  ref: React.RefObject<HTMLCanvasElement | null>,
  onResize: () => void,
  options: { maxDpr?: number } = {},
): React.RefObject<CanvasSurface | null> {
  const maxDpr = options.maxDpr ?? 2;
  const surfaceRef = React.useRef<CanvasSurface | null>(null);
  const onResizeRef = React.useRef(onResize);
  onResizeRef.current = onResize;

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const update = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      surfaceRef.current = { context, width, height, dpr };
      onResizeRef.current();
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [ref, maxDpr]);

  return surfaceRef;
}
