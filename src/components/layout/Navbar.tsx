import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, ChevronDown, Sparkles } from "lucide-react";
import AnimatedThemeToggler from "../ui/AnimatedThemeToggler";
import AstroLogo from "../ui/AstroLogo";
import { PATHS } from "../../routes/paths";
import MegaMenu from "./MegaMenu";
import MobileDock from "./MobileDock";

const navItems = [
  { to: PATHS.home, label: "Home" },
  { to: PATHS.about, label: "About" },
  { to: PATHS.services.root, label: "Services", hasMenu: true },
  { to: PATHS.services.learn, label: "Learn" },
];

export default function Navbar() {
  const { pathname, search, hash } = useLocation();
  const routeKey = `${pathname}${search}${hash}`;
  const [megaOpen, setMegaOpen] = useState(false);
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey);
    if (megaOpen) {
      setMegaOpen(false);
    }
  }
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const desktopNavRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  // Close mega menu on outside click or Esc
  useEffect(() => {
    if (!megaOpen) return undefined;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setMegaOpen(false);
      }
    }; 7



    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [megaOpen]);

  const openMega = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 120);
  };

  const isRouteActive = (to: string) => {
    if (to === "/") return pathname === "/";
    if (to === PATHS.services.root) {
      return (
        (pathname === to || pathname.startsWith(`${to}/`)) &&
        !pathname.startsWith(PATHS.services.learn)
      );
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <>
      {/* Mobile slim top bar (logo + Night/Day switch) */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-(--tone-border) bg-(--tone-card)/95 px-5 py-3 backdrop-blur-md md:hidden">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/60 text-gold">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="relative inline-flex items-baseline">
            <span className="font-heading text-xl font-bold tracking-tight text-(--tone-text)">
              apkabhagya
            </span>
            <span
              aria-hidden="true"
              className="ml-0.5 -translate-y-2 text-[10px] text-gold"
            >
              ✦
            </span>
          </span>
        </Link>

        <AnimatedThemeToggler size="sm" />
      </header>

      {/* Top celestial Panchang ribbon (scrolls away naturally above sticky navbar) */}
      <div className="hidden border-b border-(--tone-border) bg-(--tone-surface) md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-(--tone-body)">
          <Link
            to={PATHS.services.dailyTithi}
            className="inline-flex items-center gap-2 font-medium text-(--tone-text) transition-colors hover:text-gold"
          >
            <span
              className="inline-flex h-2 w-2 rounded-full bg-gold"
              aria-hidden="true"
            />
            <span>Panchang: Shukla Paksha Panchami</span>
            <span className="text-brown" aria-hidden="true">
              ·
            </span>
            <span className="text-(--tone-body)">Abhijit Muhurat 11:48 AM</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to={PATHS.services.dailyHoroscope}
              className="font-medium transition-colors hover:text-gold"
            >
              Daily Horoscope
            </Link>
            <span className="text-gold" aria-hidden="true">
              ✦
            </span>
            <Link
              to={PATHS.services.kundliMatch}
              className="font-medium transition-colors hover:text-gold"
            >
              Kundli Matching
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop full-width sticky navbar */}
      <header
        ref={desktopNavRef}
        onMouseLeave={scheduleCloseMega}
        className="sticky top-0 z-50 hidden w-full border-b border-(--tone-border) bg-(--tone-card)/90 text-(--tone-text) shadow-md backdrop-blur-md transition-colors duration-200 md:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
          {/* Left: Orbiting constellation emblem + editorial Astro✦ lockup */}
          <AstroLogo />

          {/* Center: Framed pill rail with hover + active sliding pills */}
          <nav
            aria-label="Primary"
            onMouseLeave={() => setHoveredNav(null)}
            className="rounded-full border border-(--tone-border) bg-(--tone-surface) p-1 shadow-xs"
          >
            <ul className="flex items-center gap-0.5">
              {navItems.map(({ to, label, hasMenu }) => {
                const active = isRouteActive(to);
                const isHovered = hoveredNav === to && !active;
                const linkBase = `relative z-10 inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${active
                  ? "text-black font-semibold"
                  : "text-[var(--tone-body)] hover:text-[var(--tone-text)]"
                  }`;

                if (hasMenu) {
                  return (
                    <li
                      key={to}
                      onMouseEnter={() => {
                        setHoveredNav(to);
                        openMega();
                      }}
                      className="relative"
                    >
                      <button
                        type="button"
                        onClick={() => setMegaOpen((prev) => !prev)}
                        aria-expanded={megaOpen}
                        aria-controls="services-mega-menu"
                        aria-current={active ? "page" : undefined}
                        className={linkBase}
                      >
                        {isHovered && (
                          <motion.span
                            layoutId="navbar-hover-pill"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 34,
                                }
                            }
                            className="absolute inset-0 -z-20 rounded-full border border-brown/40 bg-(--tone-brown-soft)"
                          />
                        )}
                        {active && (
                          <motion.span
                            layoutId="navbar-active-pill"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 32,
                                }
                            }
                            className="absolute inset-0 -z-10 rounded-full bg-gold shadow-xs"
                          />
                        )}
                        <span>{label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${megaOpen ? "rotate-180" : ""
                            }`}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                }

                return (
                  <li
                    key={to}
                    onMouseEnter={() => {
                      setHoveredNav(to);
                      setMegaOpen(false);
                    }}
                    className="relative"
                  >
                    <NavLink to={to} end={to === "/"} className={linkBase}>
                      {isHovered && (
                        <motion.span
                          layoutId="navbar-hover-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 34 }
                          }
                          className="absolute inset-0 -z-20 rounded-full border border-brown/40 bg-(--tone-brown-soft)"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="navbar-active-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 400, damping: 32 }
                          }
                          className="absolute inset-0 -z-10 rounded-full bg-gold shadow-xs"
                        />
                      )}
                      <span>{label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Night/Day toggle + Gold CTA with sparkle badge */}
          <div className="flex shrink-0 items-center gap-2.5">
            <AnimatedThemeToggler size="md" />

            <Link
              to={PATHS.services.kundli}
              className="group inline-flex items-center gap-2 rounded-full bg-gold py-1.5 pr-4 pl-2 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-brown hover:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 text-current">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>Get Kundli</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Mega Menu panel */}
        <div
          onMouseEnter={openMega}
          className="absolute inset-x-0 top-full mx-auto max-w-7xl px-6"
        >
          <MegaMenu isOpen={megaOpen} onClose={() => setMegaOpen(false)} />
        </div>

        {/* Scroll progress gold-brown thread */}
        <motion.div
          aria-hidden="true"
          className="h-0.5 origin-left bg-linear-to-r from-gold via-brown to-gold"
          style={{
            scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
          }}
        />
      </header>

      {/* Mobile floating bottom dock + ToolsSheet */}
      <MobileDock />
    </>
  );
}
