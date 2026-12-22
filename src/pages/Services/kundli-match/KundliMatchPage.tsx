import { useEffect } from "react";
import KundliMatchingHeroSection from "./sections/KundliMatchingHeroSection";
import PartnerDetailsFormSection from "./sections/PartnerDetailsFormSection";

export default function KundliMatchingPage() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Kundli Matching Online — 36 Guna Milan | Apka Bhagya";

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.name = name;
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta(
      "description",
      "Check marriage compatibility online with Ashtakoota Guna Milan (36 Guna score), Nadi check, and Manglik analysis for both partners.",
    );

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}/services/kundli-matching`;

    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <>
      <KundliMatchingHeroSection />
      <PartnerDetailsFormSection />
    </>
  );
}
