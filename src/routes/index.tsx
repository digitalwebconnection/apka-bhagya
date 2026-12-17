import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import About from "../pages/About/About";
import Contact from "../pages/Contact/Contact";
import FAQ from "../pages/FAQ/FAQ";
import Home from "../pages/Home/Home";
import NotFound from "../pages/NotFound/NotFound";
import { PATHS } from "./paths";
import { servicesRoutes } from "./servicesRoutes";

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader variant="page" />}>
      <Routes>
      <Route path={PATHS.home} element={<Home />} />
      <Route path={PATHS.about} element={<About />} />
      <Route path={PATHS.faq} element={<FAQ />} />
      <Route path={PATHS.contact} element={<Contact />} />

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
