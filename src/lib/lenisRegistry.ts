import { useEffect } from "react";
import type Lenis from "lenis";

let activeLenis: Lenis | null = null;
let lockCount = 0;

export function setActiveLenis(instance: Lenis | null): void {
  activeLenis = instance;
  if (instance && lockCount > 0) {
    instance.stop();
  }
}

export function getLenis(): Lenis | null {
  return activeLenis;
}

export function useLenisLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return undefined;
    lockCount += 1;
    activeLenis?.stop();

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        activeLenis?.start();
      }
    };
  }, [isLocked]);
}
