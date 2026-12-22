import { useEffect, useRef, useState, type RefObject } from "react";

const SECTION_NAV_ITEMS = [
  { id: "panchang-details", label: "Details" },
  { id: "inauspicious-timings", label: "Inauspicious" },
  { id: "running-now", label: "Running Now" },
  { id: "gujarati-calendar", label: "Calendar" },
] as const;

interface SectionSubnavProps {
  contentRootRef: RefObject<HTMLDivElement | null>;
}

/**
 * Sticky Panchang section sub-navigation with native CSS scroll-target-group
 * scrollspy and IntersectionObserver fallback.
 */
export default function SectionSubnav({ contentRootRef }: SectionSubnavProps) {
  const subnavRef = useRef<HTMLElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const stickyObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < 120);
        }
      },
      { threshold: 0 },
    );

    stickyObserver.observe(sentinel);
    return () => stickyObserver.disconnect();
  }, []);

  useEffect(() => {
    const navEl = subnavRef.current;
    const rootEl = contentRootRef.current;
    if (!navEl || !rootEl) return undefined;

    const links = Array.from(
      navEl.querySelectorAll<HTMLAnchorElement>("a[href^='#']"),
    );
    const sections = Array.from(
      rootEl.querySelectorAll<HTMLElement>("section[id]"),
    );

    const supportsScrollTargetGroup =
      typeof CSS !== "undefined" &&
      CSS.supports("scroll-target-group", "auto");

    if (supportsScrollTargetGroup) {
      const syncAriaCurrent = () => {
        const currentLink = navEl.querySelector("a:target-current");
        links.forEach((link) => {
          link.setAttribute(
            "aria-current",
            link === currentLink ? "true" : "false",
          );
        });
      };

      syncAriaCurrent();
      document.addEventListener("scrollend", syncAriaCurrent, { passive: true });
      return () => {
        document.removeEventListener("scrollend", syncAriaCurrent);
      };
    }

    const setActiveId = (activeId: string) => {
      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("target-current", isActive);
        link.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    if (sections.length > 0) {
      setActiveId(sections[0].id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-42% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [contentRootRef]);

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none h-px w-full"
      />
      <div className={`panchang-subnav-shell ${isStuck ? "is-stuck" : ""}`}>
      <div className="panchang-subnav-inner">
        <nav
          ref={subnavRef}
          aria-label="Panchang sections"
          className="panchang-subnav-links mx-auto flex max-w-7xl       justify-center items-center gap-1.5  overflow-x-auto px-4 py-2.5 sm:px-6"
        >
          {SECTION_NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="panchang-subnav-link inline-flex  shrink-0 items-center  rounded-full border border-transparent px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]"
            >
              <span
                className="panchang-subnav-dot h-1.5 w-1.5 scale-0 rounded-full opacity-0 transition-all"
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
    </>
  );
}
