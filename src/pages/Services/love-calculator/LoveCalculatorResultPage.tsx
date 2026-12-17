import { useEffect, useMemo, useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, HeartHandshake } from "lucide-react";
import DotPattern from "../../../components/ui/DotPattern";
import { PATHS } from "../../../routes/paths";
import Section from "../../../components/ui/Section";
import { useTheme } from "../../../hooks/useTheme";
import GunMilanCtaSection from "./report/sections/GunMilanCtaSection";
import RelatedToolsSection from "./report/sections/RelatedToolsSection";
import ReportHeroSection from "./report/sections/ReportHeroSection";
import SynastryCompatibilitySection from "./report/sections/SynastryCompatibilitySection";
import {
  computeLoveScore,
  parseLoveQuery,
  serializeLoveQuery,
  type LoveCalculatorInput,
} from "./utils/loveScore";
import {
  loadLoveMatchingHandoff,
  saveLoveMatchingHandoff,
} from "./utils/matchingData";

function detectLowEndOrNoWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return true;
    if (
      typeof nav.hardwareConcurrency === "number" &&
      nav.hardwareConcurrency <= 2
    ) {
      return true;
    }
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      return true;
    }
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !gl;
  } catch {
    return true;
  }
}

export default function LoveReportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isNight } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);
  const [lowEnd] = useState(() => detectLowEndOrNoWebGL());

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const input = useMemo<LoveCalculatorInput | null>(() => {
    const stateInput = (
      location.state as { input?: LoveCalculatorInput } | null
    )?.input;
    if (stateInput?.yourName?.trim() && stateInput?.partnerName?.trim()) {
      return stateInput;
    }
    return parseLoveQuery(searchParams) ?? loadLoveMatchingHandoff();
  }, [location.state, searchParams]);

  const report = useMemo(
    () => (input ? computeLoveScore(input) : null),
    [input],
  );

  useEffect(() => {
    if (!report) return;
    const prevTitle = document.title;
    document.title = `${report.input.yourName} & ${report.input.partnerName} — ${report.score}% Love Score | Apkabhagya`;
    window.scrollTo({ top: 0, behavior: "auto" });
    return () => {
      document.title = prevTitle;
    };
  }, [report]);

  if (!report) {
    return <Navigate to={PATHS.services.loveCalculator} replace />;
  }

  const show3DOrb = !prefersReducedMotion && !isMobile && !lowEnd;

  const handleCheck36Gun = () => {
    saveLoveMatchingHandoff(report.input);
    const query = serializeLoveQuery(report.input);
    navigate(`${PATHS.services.kundliMatch}?${query}`, {
      state: {
        fromLoveCalculator: true,
        loveInput: report.input,
      },
    });
  };

  return (
    <main>
      <Section
        surface="base"
        className="relative overflow-hidden pt-28 pb-28 sm:pt-12 sm:pb-14"
      >
        <DotPattern
          width={24}
          height={24}
          className="text-rose-400/20 mask-[radial-gradient(680px_circle_at_60%_15%,white,transparent)]"
        />

        {/* Romantic Rose + Gold Ambient Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 right-1/4 h-96 w-96 rounded-full bg-rose-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 left-1/4 h-80 w-80 rounded-full bg-gold/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ReportHeroSection
            report={report}
            show3DOrb={show3DOrb}
            isNight={isNight}
          />
          <GunMilanCtaSection report={report} onCheck36Gun={handleCheck36Gun} />
          <SynastryCompatibilitySection
            report={report}
            onCheck36Gun={handleCheck36Gun}
          />
          <RelatedToolsSection />
        </div>

        {/* Sticky Mobile Floating CTA */}
        <div className="fixed inset-x-4 bottom-20 z-40 md:hidden">
          <button
            type="button"
            onClick={handleCheck36Gun}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-rose-500 via-pink-500 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-rose-500/25"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            <span>Check 36 Gun Matching (??/36)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </Section>
    </main>
  );
}
