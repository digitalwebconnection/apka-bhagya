import { useEffect } from "react";
import FinalCTA from "../Home/sections/final-cta/FinalCTA";
import { ABOUT_FINAL_CTA_DATA, ABOUT_SEO } from "./about.data";
import AboutHero from "./sections/AboutHero";
import LifeAtApkaBhagya from "./sections/LifeAtApkaBhagya";
import MissionVision from "./sections/MissionVision";
import OurStory from "./sections/OurStory";
import WeGotYourBack from "./sections/WeGotYourBack";
import WhatWeDo from "./sections/WhatWeDo";
import WhoWeAre from "./sections/WhoWeAre";
import WhyApkaBhagya from "./sections/WhyApkaBhagya";

export default function AboutPage() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = ABOUT_SEO.title;

    let metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    const prevDesc = metaDesc?.content;
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = ABOUT_SEO.description;

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc !== undefined) {
        metaDesc.content = prevDesc;
      }
    };
  }, []);

  return (
    <>
      <AboutHero />
      <WhoWeAre />
      <OurStory />
      <WhatWeDo />
      <MissionVision />
      <WhyApkaBhagya />
      <WeGotYourBack />
      <LifeAtApkaBhagya />
      <FinalCTA
        headlinePrefix={ABOUT_FINAL_CTA_DATA.headlinePrefix}
        headlineAccent={ABOUT_FINAL_CTA_DATA.headlineAccent}
        description={ABOUT_FINAL_CTA_DATA.description}
        primaryCtaLabel={ABOUT_FINAL_CTA_DATA.primaryCta.label}
        primaryCtaTo={ABOUT_FINAL_CTA_DATA.primaryCta.to}
        secondaryCtaLabel={ABOUT_FINAL_CTA_DATA.secondaryCta.label}
        secondaryCtaTo={ABOUT_FINAL_CTA_DATA.secondaryCta.to}
        showIntentTabs={false}
      />
    </>
  );
}
