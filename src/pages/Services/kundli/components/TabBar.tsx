import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Compass,
  Grid3x3,
  LayoutGrid,
  Orbit,
  UserRound,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import type { KundliTabMeta } from "../hooks/useActiveTab";
import type { KundliTabId } from "../types/kundli";

interface TabBarProps {
  tabs: KundliTabMeta[];
  activeTab: KundliTabId;
  onSelect: (tab: KundliTabId) => void;
}

const TAB_ICONS: Record<KundliTabId, ComponentType<{ className?: string }>> = {
  basic: UserRound,
  kundli: Compass,
  kp: Orbit,
  ashtakvarga: Grid3x3,
  charts: LayoutGrid,
  dasha: Clock,
};

export default function TabBar({ tabs, activeTab, onSelect }: TabBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isNight } = useTheme();
  const layoutScope = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [hoveredTab, setHoveredTab] = useState<KundliTabId | null>(null);

  useEffect(() => {
    const activeIdx = tabs.findIndex((t) => t.id === activeTab);
    const el = tabRefs.current[activeIdx];
    el?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeTab, tabs, prefersReducedMotion]);

  const handleKeyDown = (idx: number, key: string) => {
    let nextIdx = idx;
    if (key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (key === "ArrowLeft")
      nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (key === "Home") nextIdx = 0;
    else if (key === "End") nextIdx = tabs.length - 1;
    else return;

    const nextTab = tabs[nextIdx];
    onSelect(nextTab.id);
    tabRefs.current[nextIdx]?.focus();
  };

  const springTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34 };

  return (
    <div className="sticky top-14.25 z-30 border-b border-(--tone-border) bg-(--tone-bg)/95 backdrop-blur-md md:top-17.25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          role="tablist"
          aria-label="Kundli report sections"
          onMouseLeave={() => setHoveredTab(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setHoveredTab(null);
            }
          }}
          className="flex w-full items-center gap-1 overflow-x-auto scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab, idx) => {
            const isActive = tab.id === activeTab;
            const isHovered = hoveredTab === tab.id;
            const Icon = TAB_ICONS[tab.id];

            return (
              <motion.button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`kundli-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`kundli-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => onSelect(tab.id)}
                onMouseEnter={() => setHoveredTab(tab.id)}
                onFocus={() => setHoveredTab(tab.id)}
                onKeyDown={(e) => handleKeyDown(idx, e.key)}
                className={`relative inline-flex min-h-12 flex-1 shrink-0 items-center justify-center gap-2 px-4 py-3 text-center text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none ${isActive
                    ? isNight
                      ? "text-gold"
                      : "text-brown"
                    : "text-(--tone-body) hover:text-(--tone-text)"
                  }`}
              >
                {/* Pointer-following soft hover pill */}
                <AnimatePresence>
                  {isHovered && !isActive && (
                    <motion.span
                      aria-hidden="true"
                      layoutId={
                        prefersReducedMotion
                          ? undefined
                          : `${layoutScope}-hover`
                      }
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: 0, scale: 0.96 }
                      }
                      transition={springTransition}
                      className={`pointer-events-none absolute inset-x-1 inset-y-1.5 rounded-lg ${isNight ? "bg-gold/10" : "bg-brown/8"
                        }`}
                    />
                  )}
                </AnimatePresence>

                {/* Active tab soft background pill */}
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={
                      prefersReducedMotion
                        ? undefined
                        : `${layoutScope}-active-bg`
                    }
                    transition={springTransition}
                    className={`pointer-events-none absolute inset-x-1 inset-y-1.5 rounded-lg ${isNight ? "bg-gold/12" : "bg-brown/10"
                      }`}
                  />
                )}

                {/* Tactile icon micro-motion */}
                <motion.span
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                        scale: isActive ? 1.08 : isHovered ? 1.05 : 1,
                        y: isActive ? -0.5 : 0,
                      }
                  }
                  transition={springTransition}
                  className="relative z-10 inline-flex items-center"
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </motion.span>

                <span className="relative z-10">{tab.label}</span>

                {/* Luminous sliding underline */}
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={
                      prefersReducedMotion
                        ? undefined
                        : `${layoutScope}-underline`
                    }
                    transition={springTransition}
                    className={`pointer-events-none absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full ${isNight
                        ? "bg-linear-to-r from-amber-300 via-gold to-amber-400 shadow-[0_0_12px_rgba(250,204,21,0.55)]"
                        : "bg-linear-to-r from-amber-700 via-brown to-amber-700"
                      }`}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
