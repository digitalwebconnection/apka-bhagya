import { useEffect, useMemo } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { PATHS } from "../../../routes/paths";
import type { MatchingFormState } from "./types/matching";
import AshtakootaDetailsSection from "./sections/AshtakootaDetailsSection";
import ManglikDoshaSection from "./sections/ManglikDoshaSection";
import ResultHeaderSection from "./sections/ResultHeaderSection";
import { calculateMatch } from "./utils/calculateMatch";
import { parseMatchingFromSearchParams } from "./utils/urlParams";
import { clearLoveMatchingHandoff } from "../love-calculator/utils/matchingData";

export default function KundliMatchingResultPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const matchInput = useMemo<MatchingFormState | null>(() => {
    const stateInput = (
      location.state as { input?: MatchingFormState } | null
    )?.input;
    if (
      stateInput?.boy?.name &&
      stateInput?.girl?.name &&
      stateInput.boy.place &&
      stateInput.girl.place
    ) {
      return stateInput;
    }
    return parseMatchingFromSearchParams(searchParams);
  }, [location.state, searchParams]);

  const result = useMemo(
    () => (matchInput ? calculateMatch(matchInput) : null),
    [matchInput],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    if (result) {
      clearLoveMatchingHandoff();
    }
  }, [result]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = result
      ? `${result.boy.name} & ${result.girl.name} Kundli Matching Report | Apka Bhagya`
      : "Kundli Matching Report | Apka Bhagya";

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
  }, [result]);

  if (!matchInput || !result) {
    return <Navigate to={PATHS.services.kundliMatch} replace />;
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-(--tone-bg)">
      <ResultHeaderSection data={result} />

      <AshtakootaDetailsSection
        kootas={result.kootas}
        totalScore={result.totalScore}
        boyName={result.boy.name}
        girlName={result.girl.name}
      />

      <ManglikDoshaSection
        boy={result.boy}
        girl={result.girl}
        verdict={result.manglikVerdict}
        compatible={result.manglikCompatible}
      />
    </div>
  );
}
