import { Component, type ReactNode } from "react";

export const GOLD = "#FACC15";
export const DEEP_GOLD = "#D97706";
export const VIOLET = "#8B5CF6";
export const VIOLET_DEEP = "#6D28D9";
export const BROWN = "#7C4D2B";
export const EMERALD = "#10B981";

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
