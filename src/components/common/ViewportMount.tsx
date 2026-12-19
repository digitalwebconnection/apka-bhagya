import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useInViewport } from "../../lib/devicePerf";

interface ViewportMountProps {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  rootMargin?: string;
  /** Keep mounted after first view instead of unmounting when off-screen. */
  keepMounted?: boolean;
}

export default function ViewportMount({
  children,
  fallback = null,
  className = "",
  rootMargin = "160px",
  keepMounted = false,
}: ViewportMountProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(hostRef, rootMargin);
  const [hasBeenInView, setHasBeenInView] = useState(false);

  useEffect(() => {
    if (inView) {
      setHasBeenInView(true);
    }
  }, [inView]);

  const shouldRender = keepMounted ? hasBeenInView || inView : inView;

  return (
    <div ref={hostRef} className={className}>
      {shouldRender ? (
        <Suspense fallback={fallback}>{children}</Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
