import * as React from "react";
import type { RGB } from "./math";

function parseCssColor(raw: string, fallback: RGB): RGB {
  const s = raw.trim();
  if (!s) return fallback;
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (m) {
    return [Math.round(Number(m[1])), Math.round(Number(m[2])), Math.round(Number(m[3]))];
  }
  // Resolve CSS color via temporary element for modern color() / oklch() / var()
  if (typeof document !== "undefined") {
    const probe = document.createElement("span");
    probe.style.color = s;
    probe.style.display = "none";
    document.body.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    document.body.removeChild(probe);
    const cm = computed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
    if (cm) {
      return [Math.round(Number(cm[1])), Math.round(Number(cm[2])), Math.round(Number(cm[3]))];
    }
  }
  return fallback;
}

export function usePalette<T extends readonly string[]>(
  rootRef: React.RefObject<HTMLElement | null>,
  tokens: T,
  onChange: () => void,
): React.RefObject<Record<string, RGB> | null> {
  const paletteRef = React.useRef<Record<string, RGB> | null>(null);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    const read = () => {
      const el = rootRef.current ?? document.documentElement;
      const styles = getComputedStyle(el);
      const out: Record<string, RGB> = {};
      for (const token of tokens) {
        const val = styles.getPropertyValue(token);
        out[token] = parseCssColor(val, [250, 204, 21]);
      }
      out.__dark = document.documentElement.getAttribute("data-mode") === "night" ||
        document.documentElement.classList.contains("dark")
        ? [1, 1, 1]
        : [0, 0, 0];
      paletteRef.current = out;
      onChangeRef.current();
    };

    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-mode", "style"],
    });
    return () => observer.disconnect();
  }, [rootRef, tokens]);

  return paletteRef;
}
