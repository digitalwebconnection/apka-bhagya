import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { PATHS } from "../../../routes/paths";
import { buildRelocationResult } from "./data/resultData";
import BestPlacesWatchoutsSection from "./sections/BestPlacesWatchoutsSection";
import ResultHeroSection from "./sections/ResultHeroSection";
import ScoreBreakdownSection from "./sections/ScoreBreakdownSection";
import type { RelocationInput } from "./types/relocation";
import { loadInput, parseInputFromParams, validateAll } from "./utils/validation";

export default function RelocationResultPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const input = useMemo<RelocationInput | null>(() => {
    const fromState = (location.state as { input?: RelocationInput } | null)?.input;
    const candidate = fromState ?? parseInputFromParams(searchParams) ?? loadInput();
    return candidate && validateAll(candidate).isValid ? candidate : null;
  }, [location.state, searchParams]);

  const result = useMemo(
    () => (input ? buildRelocationResult(input) : null),
    [input],
  );

  useEffect(() => {
    const prev = document.title;
    document.title = "Relocation Score Result | Apka Bhagya";
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  if (!result) {
    return (
      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-(--tone-bg) px-4 text-center">
        <h1 className="font-heading text-2xl font-bold text-(--tone-text)">
          No relocation details found
        </h1>
        <p className="text-sm text-(--tone-body)">
          Enter your birth details to see your relocation score report.
        </p>
        <Link
          to={PATHS.services.relocationScore}
          className="inline-flex min-h-12 items-center rounded-full bg-gold px-8 text-sm font-semibold text-black"
        >
          Go to Relocation Score
        </Link>
      </section>
    );
  }

  return (
    <>
      <ResultHeroSection result={result} />
      <ScoreBreakdownSection pillars={result.pillars} bestPlace={result.bestPlace} />
      <BestPlacesWatchoutsSection
        bestPlace={result.bestPlace}
        favourablePlaces={result.favourablePlaces}
        bestTimeToMove={result.bestTimeToMove}
        watchouts={result.watchouts}
      />
    </>
  );
}
