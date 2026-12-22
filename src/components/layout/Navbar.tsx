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
    };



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
              Apka Bhagya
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
      <div className="hidden border-b border-(--border) bg-(--bg) md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-(--text-muted)">
          <Link
            to={PATHS.services.dailyTithi}
            className="inline-flex items-center gap-2 font-medium text-(--text) transition-colors hover:text-primary-text"
          >
            <span
              className="inline-flex h-2 w-2 rounded-full bg-primary"
              aria-hidden="true"
            />
            <span>Panchang: Shukla Paksha Panchami</span>
            <span className="text-primary-text" aria-hidden="true">
              ·
            </span>
            <span className="text-(--text-muted)">Abhijit Muhurat 11:48 AM</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to={PATHS.services.dailyHoroscope}
              className="font-medium transition-colors hover:text-primary-text"
            >
              Daily Horoscope
            </Link>
            <span className="text-primary-text" aria-hidden="true">
              ✦
            </span>
            <Link
              to={PATHS.services.kundliMatch}
              className="font-medium transition-colors hover:text-primary-text"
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

          {/* Center: Clean editorial navigation bar with subtle bottom gold underline */}
          <nav
            aria-label="Primary"
            onMouseLeave={() => setHoveredNav(null)}
            className="flex items-center"
          >
            <ul className="flex items-center gap-1">
              {navItems.map(({ to, label, hasMenu }) => {
                const active = isRouteActive(to);
                const isHovered = hoveredNav === to && !active;
                const linkBase = `relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${active
                  ? "text-(--text) font-semibold"
                  : "text-(--text-muted) hover:text-(--text)"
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
                            className="absolute inset-0 -z-20 rounded-lg bg-primary/10"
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
                            className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-xs bg-linear-to-r from-gold to-[#FF8003]"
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
                          className="absolute inset-0 -z-20 rounded-lg bg-primary/10"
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
                          className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-xs bg-linear-to-r from-gold to-[#FF8003]"
                        />
                      )}
                      <span>{label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Night/Day toggle + Editorial Gold CTA */}
          <div className="flex shrink-0 items-center gap-2.5">
            <AnimatedThemeToggler size="md" />

            <Link
              to={PATHS.services.kundli}
              className="btn-brand group inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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

        {/* Scroll progress gold-saffron thread */}
        <motion.div
          aria-hidden="true"
          className="h-0.5 origin-left bg-linear-to-r from-gold via-[#FF8003] to-gold-bright"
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
