import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import Loader from "../../../components/common/Loader";
import Section from "../../../components/ui/Section";
import { PATHS } from "../../../routes/paths";
import TabBar from "./components/TabBar";
import { getMockKundli } from "./data/mockKundli";
import { useActiveTab } from "./hooks/useActiveTab";
import {
  loadFormFromSession,
  parseFormFromSearchParams,
  saveFormToSession,
} from "./hooks/useKundliForm";
import ResultSummaryHeader from "./sections/ResultSummaryHeader";
import BasicTab from "./tabs/BasicTab";
import KundliTab from "./tabs/KundliTab";
import type { ChartStyle, KundliFormInput } from "./types/kundli";

const KpTab = lazy(() => import("./tabs/KpTab"));
const AshtakvargaTab = lazy(() => import("./tabs/AshtakvargaTab"));
const ChartsTab = lazy(() => import("./tabs/ChartsTab"));
const DashaTab = lazy(() => import("./tabs/DashaTab"));

const CHART_STYLE_KEY = "astro:kundliChartStyle";

export default function KundliResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { activeTab, setActiveTab, tabs, announcement } = useActiveTab();

  const [chartStyle, setChartStyle] = useState<ChartStyle>(() => {
    try {
      const saved = window.localStorage.getItem(CHART_STYLE_KEY);
      return saved === "south" ? "south" : "north";
    } catch {
      return "north";
    }
  });

  const handleChartStyleChange = (next: ChartStyle) => {
    setChartStyle(next);
    try {
      window.localStorage.setItem(CHART_STYLE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const formInput = useMemo<KundliFormInput | null>(() => {
    const stateInput = (location.state as { input?: KundliFormInput } | null)
      ?.input;
    if (stateInput?.name) return stateInput;
    const fromParams = parseFormFromSearchParams(searchParams);
    if (fromParams) return fromParams;
    return loadFormFromSession();
  }, [location.state, searchParams]);

  const [simulateError, setSimulateError] = useState(
    () => searchParams.get("simulateError") === "1"
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (formInput) {
      saveFormToSession(formInput);
    }
  }, [formInput]);

  // Set noindex on /free-kundli/result
  useEffect(() => {
    const prevTitle = document.title;
    document.title = formInput
      ? `${formInput.name}'s Kundli | Apka Bhagya`
      : "Kundli Report | Apka Bhagya";

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const prevRobots = robots?.content ?? "index,follow";
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex,nofollow";

    return () => {
      document.title = prevTitle;
      if (robots) robots.content = prevRobots;
    };
  }, [formInput]);

  const kundliData = useMemo(
    () => (formInput ? getMockKundli(formInput) : null),
    [formInput],
  );

  if (!formInput || !kundliData) {
    return <Navigate to={PATHS.services.kundli} replace />;
  }

  const handleEdit = () => {
    navigate(PATHS.services.kundli, { state: { editInput: formInput } });
  };

  const handleRetry = () => {
    setIsLoading(true);
    window.setTimeout(() => {
      setSimulateError(false);
      setIsLoading(false);
    }, 350);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-(--tone-bg)">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <ResultSummaryHeader
        result={kundliData}
        formInput={formInput}
        onEdit={handleEdit}
      />

      <TabBar tabs={tabs} activeTab={activeTab} onSelect={setActiveTab} />

      <Section surface="base" className="py-8 sm:py-10">
        <div className="mx-auto min-h-130 max-w-7xl px-4 sm:px-6 lg:px-8">
          {simulateError ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-2xl border border-red-500/40 bg-(--tone-card) p-6 text-center"
            >
              <AlertTriangle
                className="mx-auto h-8 w-8 text-amber-500"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-heading text-xl font-semibold text-(--tone-text)">
                Unable to Load Kundli Report
              </h2>
              <p className="mt-1.5 text-sm text-(--tone-body)">
                Something interrupted the report preview. Please retry.
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-black"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : isLoading ? (
            <Loader variant="section" label="Preparing your chart…" />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                role="tabpanel"
                id={`kundli-panel-${activeTab}`}
                aria-labelledby={`kundli-tab-${activeTab}`}
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              >
                {activeTab === "basic" && <BasicTab data={kundliData} />}
                {activeTab === "kundli" && (
                  <KundliTab
                    data={kundliData}
                    chartStyle={chartStyle}
                    onChartStyleChange={handleChartStyleChange}
                  />
                )}
                {activeTab === "kp" && (
                  <Suspense fallback={<Loader variant="section" label="Loading KP system…" />}>
                    <KpTab
                      data={kundliData}
                      chartStyle={chartStyle}
                      onChartStyleChange={handleChartStyleChange}
                    />
                  </Suspense>
                )}
                {activeTab === "ashtakvarga" && (
                  <Suspense fallback={<Loader variant="section" label="Loading Ashtakvarga…" />}>
                    <AshtakvargaTab
                      data={kundliData}
                      chartStyle={chartStyle}
                      onChartStyleChange={handleChartStyleChange}
                    />
                  </Suspense>
                )}
                {activeTab === "charts" && (
                  <Suspense fallback={<Loader variant="section" label="Loading divisional charts…" />}>
                    <ChartsTab
                      data={kundliData}
                      chartStyle={chartStyle}
                      onChartStyleChange={handleChartStyleChange}
                    />
                  </Suspense>
                )}
                {activeTab === "dasha" && (
                  <Suspense fallback={<Loader variant="section" label="Loading Vimshottari Dasha…" />}>
                    <DashaTab data={kundliData} />
                  </Suspense>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </Section>
    </div>
  );
}
