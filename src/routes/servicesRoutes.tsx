import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route } from "react-router-dom";
import Loader from "../components/common/Loader";
import { PATHS } from "./paths";

const KundliPage = lazy(() => import("../pages/Services/kundli/KundliPage"));
const KundliResultPage = lazy(
  () => import("../pages/Services/kundli/KundliResultPage"),
);
const KundliMatchPage = lazy(
  () => import("../pages/Services/kundli-match/KundliMatchPage"),
);
const KundliMatchResultPage = lazy(
  () => import("../pages/Services/kundli-match/KundliMatchResultPage"),
);
const DailyTithiPage = lazy(
  () => import("../pages/Services/daily-tithi/DailyTithiPage"),
);
const DashaPage = lazy(() => import("../pages/Services/dasha/DashaPage"));
const DashaResultPage = lazy(
  () => import("../pages/Services/dasha/DashaResultPage"),
);
const DailyHoroscopePage = lazy(
  () => import("../pages/Services/daily-horoscope/DailyHoroscopePage"),
);
const LoveCalculatorPage = lazy(
  () => import("../pages/Services/love-calculator/LoveCalculatorPage"),
);
const LoveCalculatorResultPage = lazy(
  () => import("../pages/Services/love-calculator/LoveCalculatorResultPage"),
);
const BusinessPartnerMatchPage = lazy(
  () =>
    import(
      "../pages/Services/business-partner-match/BusinessPartnerMatchPage"
    ),
);
const BusinessPartnerResultPage = lazy(
  () =>
    import(
      "../pages/Services/business-partner-match/BusinessPartnerResultPage"
    ),
);
const RelocationScorePage = lazy(
  () => import("../pages/Services/relocation-score/RelocationScorePage"),
);
const RelocationResultPage = lazy(
  () => import("../pages/Services/relocation-score/RelocationResultPage"),
);
const LearnPage = lazy(() => import("../pages/Services/learn/LearnPage"));
const LearnGuidePage = lazy(
  () => import("../pages/Services/learn/LearnGuidePage"),
);
const ServiceDetail = lazy(
  () => import("../pages/ServiceDetail/ServiceDetail"),
);

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<Loader variant="page" />}>{node}</Suspense>;
}

export const servicesRoutes = (
  <>
    {/* 1. Kundli */}
    <Route
      path={PATHS.services.kundli}
      element={withSuspense(<KundliPage />)}
    />
    <Route
      path={PATHS.services.kundliResult}
      element={withSuspense(<KundliResultPage />)}
    />

    {/* 2. Kundli Match */}
    <Route
      path={PATHS.services.kundliMatch}
      element={withSuspense(<KundliMatchPage />)}
    />
    <Route
      path={PATHS.services.kundliMatchResult}
      element={withSuspense(<KundliMatchResultPage />)}
    />

    {/* 3. Daily Tithi */}
    <Route
      path={PATHS.services.dailyTithi}
      element={withSuspense(<DailyTithiPage />)}
    />

    {/* 4. Dasha */}
    <Route
      path={PATHS.services.dasha}
      element={withSuspense(<DashaPage />)}
    />
    <Route
      path={PATHS.services.dashaResult}
      element={withSuspense(<DashaResultPage />)}
    />

    {/* 5. Daily Horoscope */}
    <Route
      path={PATHS.services.dailyHoroscope}
      element={withSuspense(<DailyHoroscopePage />)}
    />
    <Route
      path={`${PATHS.services.dailyHoroscope}/:sign`}
      element={withSuspense(<DailyHoroscopePage />)}
    />

    {/* 6. Love Calculator */}
    <Route
      path={PATHS.services.loveCalculator}
      element={withSuspense(<LoveCalculatorPage />)}
    />
    <Route
      path={PATHS.services.loveCalculatorResult}
      element={withSuspense(<LoveCalculatorResultPage />)}
    />

    {/* 7. Business Partner Match */}
    <Route
      path={PATHS.services.businessPartnerMatch}
      element={withSuspense(<BusinessPartnerMatchPage />)}
    />
    <Route
      path={PATHS.services.businessPartnerMatchResult}
      element={withSuspense(<BusinessPartnerResultPage />)}
    />

    {/* 8. Relocation Score */}
    <Route
      path={PATHS.services.relocationScore}
      element={withSuspense(<RelocationScorePage />)}
    />
    <Route
      path={PATHS.services.relocationScoreResult}
      element={withSuspense(<RelocationResultPage />)}
    />

    {/* 9. Learn */}
    <Route
      path={PATHS.services.learn}
      element={withSuspense(<LearnPage />)}
    />
    <Route
      path={`${PATHS.services.learn}/:slug`}
      element={withSuspense(<LearnGuidePage />)}
    />

    {/* Legacy /services/* redirects */}
    <Route
      path="/services/kundli-generator"
      element={<Navigate to={PATHS.services.kundli} replace />}
    />
    <Route
      path="/services/kundli-matching"
      element={<Navigate to={PATHS.services.kundliMatch} replace />}
    />
    <Route
      path="/services/kundli-matching/result"
      element={<Navigate to={PATHS.services.kundliMatchResult} replace />}
    />
    <Route
      path="/services/panchang"
      element={<Navigate to={PATHS.services.dailyTithi} replace />}
    />
    <Route
      path="/services/dasha-calculator"
      element={<Navigate to={PATHS.services.dasha} replace />}
    />
    <Route
      path="/services/dasha-result"
      element={<Navigate to={PATHS.services.dashaResult} replace />}
    />
    <Route
      path="/services/learn-vedic-astrology"
      element={<Navigate to={PATHS.services.learn} replace />}
    />

    <Route path="/services/:slug" element={withSuspense(<ServiceDetail />)} />
  </>
);
