import { Component, type ReactNode } from "react";

export const GOLD = "#FACC15";
export const DEEP_GOLD = "#D97706";
export const BROWN = "#7C4D2B";
export const BROWN_DARK = "#3B2616";
export const CREAM = "#FAF7F2";
export const VIOLET = BROWN;
export const INDIGO = BROWN_DARK;
export const MERGED_GLOW = "#FDE68A";

export class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function canRender3D(): boolean {
  try {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return false;
    if (nav.hardwareConcurrency <= 2 || (nav.deviceMemory ?? 8) <= 2) return false;
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function isLightweightDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
}
