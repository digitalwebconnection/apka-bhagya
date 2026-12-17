import { useEffect } from "react";
import HowItWorksSection from "./sections/HowItWorksSection";
import KundliFaqSection, { KUNDLI_FAQS } from "./sections/KundliFaqSection";
import KundliHeroFormSection from "./sections/KundliHeroFormSection";
// import WhatYouGetSection from "./sections/WhatYouGetSection";

export default function FreeKundliPage() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Free Kundli Online by Date of Birth | apkabhagya";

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
      "Generate your free Janma Kundli online by date of birth, time, and place. View Lagna, Navamsa, KP, Ashtakvarga, Divisional Charts, and Dasha timelines."
    );
    setMeta("robots", "index,follow");

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}/free-kundli`;

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: KUNDLI_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    };

    let ldScript = document.getElementById("kundli-faq-jsonld") as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement("script");
      ldScript.id = "kundli-faq-jsonld";
      ldScript.type = "application/ld+json";
      document.head.appendChild(ldScript);
    }
    ldScript.text = JSON.stringify(faqSchema);

    return () => {
      document.title = prevTitle;
      ldScript?.remove();
    };
  }, []);

  return (
    <main>
      <KundliHeroFormSection />
      <HowItWorksSection />
      {/* <WhatYouGetSection /> */}
      <KundliFaqSection />
    </main>
  );
}
