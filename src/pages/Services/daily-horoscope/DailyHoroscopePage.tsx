import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { HoroscopePeriod } from "../../../data/horoscope/mockReadings";
import {
  getSignBySlug,
  isZodiacSlug,
  type ZodiacSlug,
} from "../../../data/horoscope/signs";
import { getHoroscope, type HoroscopeResult } from "../../../lib/horoscopeService";
import Section from "../../../components/ui/Section";
import BottomCta from "./sections/BottomCta";
import HoroscopeHeader from "./sections/HoroscopeHeader";
import LifeAreaCards from "./sections/LifeAreaCards";
import LuckyPanel from "./sections/LuckyPanel";
import MainReadingCard from "./sections/MainReadingCard";
import OtherSigns from "./sections/OtherSigns";

const STORAGE_KEY = "astro:selectedHoroscopeSign";
const VALID_PERIODS: HoroscopePeriod[] = [
  "today",
  "tomorrow",
  "monthly",
  "yearly",
];

function parsePeriod(raw: string | null): HoroscopePeriod {
  if (raw && VALID_PERIODS.includes(raw as HoroscopePeriod)) {
    return raw as HoroscopePeriod;
  }
  return "today";
}

function getStoredSign(): ZodiacSlug {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) ?? undefined;
    if (isZodiacSlug(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return "aries";
}

function HoroscopeSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-hidden="true">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-72 rounded-2xl border border-(--tone-border) bg-(--tone-surface) lg:col-span-7" />
        <div className="h-72 rounded-2xl border border-(--tone-border) bg-(--tone-surface) lg:col-span-5" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-44 rounded-2xl border border-(--tone-border) bg-(--tone-surface)" />
        <div className="h-44 rounded-2xl border border-(--tone-border) bg-(--tone-surface)" />
      </div>
    </div>
  );
}

export default function DailyHoroscope() {
  const { sign: signParam } = useParams<{ sign?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const period = parsePeriod(searchParams.get("period"));
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [retrySeed, setRetrySeed] = useState(0);

  const signInfo = signParam ? getSignBySlug(signParam) : null;

  // Save valid sign to localStorage
  useEffect(() => {
    if (!signInfo) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, signInfo.slug);
    } catch {
      // Ignore storage errors
    }
  }, [signInfo]);

  const data: HoroscopeResult | null = useMemo(() => {
    if (!signInfo) return null;
    try {
      void retrySeed;
      return getHoroscope({ sign: signInfo.slug, period });
    } catch {
      return null;
    }
  }, [signInfo, period, retrySeed]);

  // Per-sign + period SEO head tags
  useEffect(() => {
    if (!data) return;
    const { signInfo: s, meta } = data;
    document.title = `${s.name} ${meta.periodLabel} - ${s.vedic} Prediction | Astro`;

    const descText = `${s.name} (${s.vedic}) ${meta.periodLabel.toLowerCase()}: ${data.overview.slice(0, 145)}`;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", descText);

    const canonicalUrl =
      period === "monthly" || period === "yearly"
        ? `${window.location.origin}/services/daily-horoscope/${s.slug}?period=${period}`
        : `${window.location.origin}/services/daily-horoscope/${s.slug}`;

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);
  }, [data, period]);

  const jsonLd = useMemo(() => {
    if (!signInfo) return null;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://astro.app";
    return JSON.stringify([
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${origin}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Services",
            item: `${origin}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${signInfo.name} Horoscope`,
            item: `${origin}/services/daily-horoscope/${signInfo.slug}`,
          },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "What is a Rashi in Vedic astrology?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "A Rashi is one of the 12 zodiac signs in the sidereal Vedic system, traditionally anchored to the Moon's placement at birth (Janma Rashi) or the Sun's transit.",
            },
          },
          {
            "@type": "Question",
            name: "How is a daily horoscope prepared?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Daily horoscopes look at current planetary transits—especially the Moon's movement across Nakshatras—relative to each zodiac sign.",
            },
          },
          {
            "@type": "Question",
            name: "How accurate are sign-based daily horoscopes?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Sign-based readings offer general thematic guidance for your rashi. For personal accuracy, a full Kundli using your exact birth date, time, and city is recommended.",
            },
          },
        ],
      },
    ]);
  }, [signInfo]);

  // Redirect when no :sign param is provided
  if (!signParam) {
    const fallback = getStoredSign();
    const qs = period !== "today" ? `?period=${period}` : "";
    return (
      <Navigate to={`/services/daily-horoscope/${fallback}${qs}`} replace />
    );
  }

  // Invalid sign state
  if (!signInfo) {
    return (
      <Section surface="base" className="py-24">
        <div className="mx-auto max-w-xl px-6 text-center">
          <h1 className="font-heading text-3xl font-bold text-(--tone-text)">
            Zodiac Sign Not Found
          </h1>
          <p className="mt-3 text-sm text-(--tone-body)">
            We could not find a horoscope for &ldquo;{signParam}&rdquo;. Choose
            one of the 12 zodiac signs below to view today&apos;s reading.
          </p>
          <Link
            to="/services/daily-horoscope/aries"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#FACC15] px-6 py-3 text-sm font-semibold text-ink-light"
          >
            View Aries Horoscope
          </Link>
        </div>
      </Section>
    );
  }

  // Error fallback state
  if (!data) {
    return (
      <Section surface="base" className="py-24">
        <div className="mx-auto max-w-xl px-6 text-center">
          <h1 className="font-heading text-3xl font-bold text-(--tone-text)">
            Unable to Load Horoscope
          </h1>
          <p className="mt-3 text-sm text-(--tone-body)">
            Something went wrong while loading this reading. Please try again.
          </p>
          <button
            type="button"
            onClick={() => setRetrySeed((s) => s + 1)}
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#FACC15] px-6 py-3 text-sm font-semibold text-ink-light"
          >
            Retry
          </button>
        </div>
      </Section>
    );
  }

  const handlePeriodChange = (nextPeriod: HoroscopePeriod) => {
    if (!prefersReducedMotion) {
      setIsTransitioning(true);
      window.setTimeout(() => setIsTransitioning(false), 110);
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextPeriod === "today") next.delete("period");
        else next.set("period", nextPeriod);
        return next;
      },
      { preventScrollReset: true },
    );
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = `${data.signInfo.name} ${data.meta.periodLabel}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: data.overview,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-(--tone-bg) text-(--tone-body)">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}

      {/* Polite screen-reader live announcement */}
      <div className="sr-only" aria-live="polite">
        Showing {data.signInfo.name}, {data.meta.periodLabel}
      </div>

      {/* 1. Celestial Hero + Rashi Ribbon + Lead Reading */}
      <HoroscopeHeader
        sign={data.signInfo}
        period={period}
        periodTitle={data.meta.periodLabel}
        dateLabelIst={data.meta.dateLabelIst}
        updatedLabel={data.meta.updatedLabel}
        isSample={data.meta.isSample}
        overview={data.overview}
        onPeriodChange={handlePeriodChange}
        onShare={handleShare}
        copied={copied}
      />

      {/* Main Content Body */}
      <Section surface="base" className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl space-y-14 px-6">
          {/* 2. Energy Balance + Panchang Almanac + Life Areas */}
          {isTransitioning ? (
            <HoroscopeSkeleton />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${data.signInfo.slug}-${period}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                className="space-y-14"
              >
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-0 lg:divide-x lg:divide-(--tone-border)">
                  <div className="lg:col-span-7 lg:pr-10">
                    <MainReadingCard data={data} />
                  </div>
                  <div className="lg:col-span-5 lg:pl-10">
                    <LuckyPanel
                      sign={data.signInfo}
                      lucky={data.lucky}
                      periodLabel={
                        period.charAt(0).toUpperCase() + period.slice(1)
                      }
                    />
                  </div>
                </div>

                <LifeAreaCards
                  signName={data.signInfo.name}
                  areas={data.areas}
                />
              </motion.div>
            </AnimatePresence>
          )}

          {/* 7. Other Zodiac Signs */}
          <OtherSigns activeSign={data.signInfo.slug} period={period} />

          {/* 8. Bottom CTA */}
          <BottomCta />
        </div>
      </Section>
    </div>
  );
}
