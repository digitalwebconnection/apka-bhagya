import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { KundliTabId } from "../types/kundli";

export interface KundliTabMeta {
  id: KundliTabId;
  label: string;
}

export const KUNDLI_TABS: KundliTabMeta[] = [
  { id: "basic", label: "Basic" },
  { id: "kundli", label: "Kundli" },
  { id: "kp", label: "KP" },
  { id: "ashtakvarga", label: "Ashtakvarga" },
  { id: "charts", label: "Charts" },
  { id: "dasha", label: "Dasha" },
];

function parseTab(raw: string | null): KundliTabId {
  if (raw && KUNDLI_TABS.some((t) => t.id === raw)) {
    return raw as KundliTabId;
  }
  return "basic";
}

export function useActiveTab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get("tab"));
  const [announcement, setAnnouncement] = useState("");

  const setActiveTab = useCallback(
    (nextTab: KundliTabId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("tab", nextTab);
          return next;
        },
        { preventScrollReset: true }
      );
      const label = KUNDLI_TABS.find((t) => t.id === nextTab)?.label ?? nextTab;
      setAnnouncement(`${label} tab selected`);
    },
    [setSearchParams]
  );

  useEffect(() => {
    const label = KUNDLI_TABS.find((t) => t.id === activeTab)?.label ?? activeTab;
    setAnnouncement(`${label} section active`);
  }, [activeTab]);

  return {
    activeTab,
    setActiveTab,
    tabs: KUNDLI_TABS,
    announcement,
  };
}
