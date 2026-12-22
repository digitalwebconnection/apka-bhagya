import { Link } from "react-router-dom";
import { CheckCircle2, Clock, MessageCircle, ShieldCheck } from "lucide-react";
import BlurFade from "../../../components/ui/BlurFade";
import BorderBeam from "../../../components/ui/BorderBeam";
import Ripple from "../../../components/ui/Ripple";
import Section from "../../../components/ui/Section";
import { WE_GOT_YOUR_BACK_DATA } from "../about.data";
import SectionHeading from "../components/SectionHeading";

export default function WeGotYourBack() {
  const { supportCard } = WE_GOT_YOUR_BACK_DATA;

  return (
    <Section
      surface="base"
      aria-labelledby="we-got-your-back-heading"
      className="border-b border-(--border) py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Warm support promise + checklist */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.04}>
              <SectionHeading
                heading={WE_GOT_YOUR_BACK_DATA.heading}
                align="left"
                headingId="we-got-your-back-heading"
              />

              <p className="mt-5 text-base leading-relaxed text-(--tone-body)">
                {WE_GOT_YOUR_BACK_DATA.promiseText}
              </p>

              <ul className="mt-7 space-y-3.5">
                {WE_GOT_YOUR_BACK_DATA.checklist.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium leading-relaxed text-(--tone-text) sm:text-base">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </BlurFade>
          </div>

          {/* Right: Layered Support Sanctuary Card */}
          <div className="lg:col-span-6">
            <BlurFade delay={0.1}>
              <div className="relative overflow-hidden rounded-3xl border border-(--tone-border) bg-(--tone-card)/90 p-7 shadow-card backdrop-blur-md sm:p-9">
                <BorderBeam
                  size={120}
                  duration={9}
                  colorFrom="#FFB002"
                  colorTo="#FF8003"
                />

                <Ripple
                  mainCircleSize={120}
                  mainCircleOpacity={0.12}
                  numCircles={4}
                  className="-right-20 -bottom-20 left-auto top-auto opacity-55"
                />

                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-(--tone-brown-soft) px-3.5 py-1 text-xs font-semibold text-primary-text">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{supportCard.badge}</span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-bold text-(--tone-text) sm:text-3xl">
                    {supportCard.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-(--tone-body)">
                    {supportCard.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-primary-text">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{supportCard.availabilityLabel}</span>
                  </div>

                  <div className="mt-7">
                    <Link
                      to={supportCard.ctaTo}
                      className="btn-brand inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{supportCard.ctaLabel}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </BlurFade>
          </div>
        </div>
      </div>
    </Section>
  );
}
