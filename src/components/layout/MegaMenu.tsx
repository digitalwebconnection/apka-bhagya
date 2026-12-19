import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarDays, Sparkles } from "lucide-react";
import dashaBgHouses from "../../assets/dasha-bg-houses.jpg";
import dashaBgSunOrbit from "../../assets/dasha-bg-sun-orbit.jpg";
import dashaBgZodiac from "../../assets/dasha-bg-zodiac.jpg";
import dashaHeroCosmosBg from "../../assets/dasha-hero-cosmos-bg.jpg";
import { ASTROLOGY_SERVICES } from "../../data/services";
import { PATHS } from "../../routes/paths";

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const SERVICE_BG_IMAGES: Record<string, string> = {
  kundli: "/images/pandit-kundli.jpg",
  "kundli-match": "/images/kundli-matching/boy-character.png",
  "daily-tithi": dashaBgSunOrbit,
  dasha: dashaHeroCosmosBg,
  "daily-horoscope": dashaBgZodiac,
  "love-calculator": "/images/life-areas/love.jpg",
  "business-partner-match": "/images/business-partner/hero-visual.webp",
  "relocation-score": dashaBgHouses,
};

export default function MegaMenu({ isOpen, onClose }: MegaMenuProps) {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const dropdownServices = ASTROLOGY_SERVICES.filter(
    (service) => service.slug !== "learn",
  );

  const activeService =
    dropdownServices.find((service) => service.slug === hoveredSlug) ??
    dropdownServices.find(
      (service) =>
        pathname === service.path || pathname.startsWith(`${service.path}/`),
    ) ??
    null;
  const spotlightBg = activeService
    ? SERVICE_BG_IMAGES[activeService.slug]
    : undefined;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="services-mega-menu"
          role="region"
          aria-label="Astrology Tools and Services"
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -10, scale: 0.985 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -6, scale: 0.99 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.2,
            ease: "easeOut",
          }}
          className="relative mt-3 overflow-hidden rounded-3xl border border-(--tone-border) bg-(--tone-card)/96 p-6 text-(--tone-text) shadow-[0_24px_60px_-15px_rgba(124,77,43,0.24)] backdrop-blur-xl dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)]"
        >
          {/* Subtle top golden hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent"
          />

          <div className="grid gap-5 lg:grid-cols-[1fr_250px]">
            {/* Left: 4-column x 2-row grid of 8 services */}
            <div>
              <div className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-brown uppercase dark:text-gold">
                <Sparkles
                  className="h-3.5 w-3.5 text-amber-600 dark:text-gold"
                  aria-hidden="true"
                />
                <span>Celestial Tools</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                {dropdownServices.map(
                  ({ slug, path, name, description, tag, icon: Icon }) => {
                    const bgImage = SERVICE_BG_IMAGES[slug];
                    const isCurrentRoute =
                      pathname === path || pathname.startsWith(`${path}/`);
                    const showBg = hoveredSlug === slug || isCurrentRoute;

                    return (
                      <Link
                        key={slug}
                        to={path}
                        onClick={onClose}
                        onMouseEnter={() => setHoveredSlug(slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                        onFocus={() => setHoveredSlug(slug)}
                        onBlur={() => setHoveredSlug(null)}
                        className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/55 hover:shadow-sm ${isCurrentRoute
                            ? "border-gold/65 bg-(--tone-surface)"
                            : "border-(--tone-border)/55 bg-(--tone-bg)/55 hover:bg-(--tone-surface)"
                          }`}
                      >
                        {bgImage && (
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${showBg ? "opacity-100" : "opacity-0"
                              }`}
                          >
                            <img
                              src={bgImage}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className={`h-full w-full object-cover transition-transform duration-500 ${showBg ? "scale-100" : "scale-110"
                                }`}
                            />
                            <div className="absolute inset-0 bg-(--tone-card)/80 backdrop-blur-[1px] dark:bg-(--tone-card)/75" />
                            <div className="absolute inset-0 bg-linear-to-t from-gold/15 via-transparent to-transparent" />
                          </div>
                        )}

                        <div className="relative z-10">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-amber-700 transition-all duration-200 group-hover:border-gold/70 group-hover:bg-gold group-hover:text-ink-light dark:text-gold">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-amber-600 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-gold"
                              aria-hidden="true"
                            />
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-(--tone-text) transition-colors group-hover:text-amber-700 dark:group-hover:text-gold">
                              {name}
                            </span>
                          </div>

                          <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-(--tone-body)">
                            {description}
                          </p>
                        </div>

                        <span className="relative z-10 mt-2.5 inline-flex w-fit rounded-full border border-gold/25 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-gold">
                          {tag}
                        </span>
                      </Link>
                    );
                  },
                )}
              </div>
            </div>

            {/* Right: Celestial Spotlight Card */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gold/35 bg-linear-to-br from-(--tone-surface) via-(--tone-bg) to-gold/10 p-5">
              {spotlightBg && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                >
                  <img
                    src={spotlightBg}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-25 dark:opacity-30"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-(--tone-card)/95 via-(--tone-card)/75 to-(--tone-card)/60" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full border border-dashed border-gold/25"
              />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/12 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-gold">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {activeService ? activeService.name : "Today's Panchang"}
                  </span>
                </div>

                <p className="mt-3.5 font-heading text-lg font-bold text-(--tone-text)">
                  {activeService ? activeService.tag : "Shukla Paksha Ekadashi"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-(--tone-body)">
                  {activeService
                    ? activeService.description
                    : "Favourable day for clarity, spiritual study, and long-term planning."}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-(--tone-border)/70 pt-3 text-[11px]">
                  <span className="text-(--tone-body)">
                    {activeService ? "Category" : "Abhijit Muhurat"}
                  </span>
                  <span className="font-semibold text-(--tone-text)">
                    {activeService ? activeService.category : "11:48 AM"}
                  </span>
                </div>
              </div>

              <Link
                to={activeService ? activeService.path : PATHS.services.kundli}
                onClick={onClose}
                className="relative z-10 mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#FACC15] to-[#F59E0B] px-4 py-2.5 text-sm font-bold text-ink-light shadow-[0_8px_20px_-6px_rgba(250,204,21,0.55)] transition-transform hover:scale-[1.02]"
              >
                <span>
                  {activeService
                    ? `Open ${activeService.name}`
                    : "Try your free Kundli"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
