import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import Section from "../../../components/ui/Section";
import { PATHS } from "../../../routes/paths";
import {
  calculateVimshottariDasha,
  loadDashaInputFromSession,
  parseDashaInputFromQuery,
  saveDashaInputToSession,
} from "./utils/dashaCalculator";
import type { DashaFormInput } from "./types/dasha.types";
import DashaResultFaqSection from "./sections/DashaResultFaqSection";
import DashaSnapshotSection from "./sections/DashaSnapshotSection";
import DashaSummarySection from "./sections/DashaSummarySection";
import ExploreMoreToolsSection from "./sections/ExploreMoreToolsSection";
import FavourableDashaSection from "./sections/FavourableDashaSection";
import LifeTimelineSection from "./sections/LifeTimelineSection";
import NextStepsSection from "./sections/NextStepsSection";
import RecalculateSection from "./sections/RecalculateSection";
import RemediesSection from "./sections/RemediesSection";
import SubPeriodsBreakdownSection from "./sections/SubPeriodsBreakdownSection";
import WhatEachDashaBringsSection from "./sections/WhatEachDashaBringsSection";

export default function DashaResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(4);

  const formInput = useMemo<DashaFormInput | null>(() => {
    const stateInput = (location.state as { input?: DashaFormInput } | null)
      ?.input;
    if (stateInput?.name && stateInput?.birthDate && stateInput?.birthPlace) {
      return stateInput;
    }
    const fromQuery = parseDashaInputFromQuery(searchParams);
    if (fromQuery) return fromQuery;
    return loadDashaInputFromSession();
  }, [location.state, searchParams]);

  useEffect(() => {
    if (formInput) {
      saveDashaInputToSession(formInput);
    }
  }, [formInput]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = formInput
      ? `${formInput.name}'s Vimshottari Dasha Report | Apkabhagya`
      : "Dasha Report | Apkabhagya";
    return () => {
      document.title = prevTitle;
    };
  }, [formInput]);

  // Friendly auto-redirect when opened without birth details
  useEffect(() => {
    if (formInput) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          navigate(PATHS.services.dasha, { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [formInput, navigate]);

  const result = useMemo(() => {
    if (!formInput) return null;
    return calculateVimshottariDasha(formInput);
  }, [formInput]);

  if (!result) {
    return (
      <main>
        <Section
          surface="base"
          className="flex min-h-[70vh] items-center justify-center pt-28 pb-20"
        >
          <div className="mx-auto max-w-lg px-4 text-center">
            <div className="rounded-3xl border border-(--tone-border) bg-(--tone-surface) p-8 shadow-sm">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-4 font-heading text-2xl font-bold text-(--tone-text)">
                Birth Details Needed First
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-(--tone-body)">
                To calculate your Vimshottari Dasha timeline, please enter your
                birth date, time, and birthplace. Redirecting you to the Dasha
                Calculator in {countdown}s...
              </p>
              <Link
                to={PATHS.services.dasha}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-black shadow-md"
              >
                <span>Go to Dasha Calculator</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Section>
      </main>
    );
  }

  return (
    <main>
      <DashaSnapshotSection result={result} />
      <LifeTimelineSection mahadashas={result.mahadashas} />
      <SubPeriodsBreakdownSection currentMahadasha={result.currentMahadasha} />
      <DashaSummarySection result={result} />
      <FavourableDashaSection />
      <WhatEachDashaBringsSection
        currentPlanet={result.currentMahadasha.planet}
      />



    </main>
  );
}
