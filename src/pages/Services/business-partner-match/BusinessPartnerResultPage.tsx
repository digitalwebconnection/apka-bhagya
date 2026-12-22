import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { PATHS } from "../../../routes/paths";
import { loadInput, parseInputFromParams, validateAll } from "./utils/validation";
import type { BusinessMatchInput } from "./types/partner";
import { buildResult } from "./data/resultData";
import PartnerProfilesRolesSection from "./sections/PartnerProfilesRolesSection";
import ResultHeroSection from "./sections/ResultHeroSection";
import ScoreBreakdownSection from "./sections/ScoreBreakdownSection";
import StrengthsWatchoutsSection from "./sections/StrengthsWatchoutsSection";

export default function BusinessPartnerResultPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const input = useMemo<BusinessMatchInput | null>(() => {
    const fromState = (location.state as { input?: BusinessMatchInput } | null)?.input;
    const candidate = fromState ?? parseInputFromParams(searchParams) ?? loadInput();
    return candidate && validateAll(candidate).isValid ? candidate : null;
  }, [location.state, searchParams]);

  const result = useMemo(() => (input ? buildResult(input) : null), [input]);

  useEffect(() => {
    const prev = document.title;
    document.title = "Business Partner Match Result | Apka Bhagya";
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  if (!result) {
    return (
      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-(--tone-bg) px-4 text-center">
        <h1 className="font-heading text-2xl font-bold text-(--tone-text)">No partner details found</h1>
        <p className="text-sm text-(--tone-body)">Enter both partners' birth details to see your report.</p>
        <Link
          to={PATHS.services.businessPartnerMatch}
          className="inline-flex min-h-12 items-center rounded-full bg-gold px-8 text-sm font-semibold text-black"
        >
          Go to Business Partner Match
        </Link>
      </section>
    );
  }

  return (
    <>
      <ResultHeroSection result={result} />
      <PartnerProfilesRolesSection result={result} />
      <ScoreBreakdownSection
        pillars={result.pillars}
        partner1Name={result.partner1.name}
        partner2Name={result.partner2.name}
      />
      <StrengthsWatchoutsSection
        strengths={result.strengths}
        watchouts={result.watchouts}
        partner1Name={result.partner1.name}
        partner2Name={result.partner2.name}
      />
    </>
  );
}
