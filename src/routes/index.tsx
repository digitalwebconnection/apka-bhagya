import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import { PATHS } from "./paths";
import { servicesRoutes } from "./servicesRoutes";

const AboutPage = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact/Contact"));
const Home = lazy(() => import("../pages/Home/Home"));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));
const PrivacyPolicyPage = lazy(
  () => import("../pages/Legal/PrivacyPolicyPage"),
);
const TermsPage = lazy(() => import("../pages/Legal/TermsPage"));
const DisclaimerPage = lazy(() => import("../pages/Legal/DisclaimerPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader variant="page" />}>
      <Routes>
      <Route path={PATHS.home} element={<Home />} />
      <Route path={PATHS.about} element={<AboutPage />} />
      <Route path={PATHS.contact} element={<Contact />} />
      <Route path={PATHS.privacyPolicy} element={<PrivacyPolicyPage />} />
      <Route path={PATHS.terms} element={<TermsPage />} />
      <Route path={PATHS.disclaimer} element={<DisclaimerPage />} />

      {servicesRoutes}

      {/* Legacy root redirects */}
      <Route
        path="/free-kundli"
        element={<Navigate to={PATHS.services.kundli} replace />}
      />
      <Route
        path="/free-kundli/result"
        element={<Navigate to={PATHS.services.kundliResult} replace />}
      />
      <Route
        path="/panchang"
        element={<Navigate to={PATHS.services.dailyTithi} replace />}
      />
      <Route
        path="/love-calculator"
        element={<Navigate to={PATHS.services.loveCalculator} replace />}
      />
      <Route
        path="/love-calculator/report"
        element={<Navigate to={PATHS.services.loveCalculatorResult} replace />}
      />

      {/* Catch-all 404 */}
      <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
