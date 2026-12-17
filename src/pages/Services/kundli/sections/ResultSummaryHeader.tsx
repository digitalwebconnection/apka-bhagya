import { useState } from "react";
import { Link } from "react-router-dom";
import { PATHS } from "../../../../routes/paths";
import {
  ArrowLeft,
  Calendar,
  Check,
  Edit3,
  MapPin,
  Share2,
  User,
} from "lucide-react";
import { useTheme } from "../../../../hooks/useTheme";
import type { KundliFormInput, MockKundliResult } from "../types/kundli";

interface ResultSummaryHeaderProps {
  result: MockKundliResult;
  formInput: KundliFormInput;
  onEdit: () => void;
}

export default function ResultSummaryHeader({
  result,
  onEdit,
}: ResultSummaryHeaderProps) {
  const [copied, setCopied] = useState(false);
  const { isNight } = useTheme();

  const accentText = isNight ? "text-gold" : "text-brown";
  const badgeClass = isNight
    ? "border-gold/35 bg-gold/10 text-gold"
    : "border-brown/30 bg-brown/8 text-brown";
  const cardSurface = isNight
    ? "border-white/10 bg-white/[0.03]"
    : "border-(--tone-border) bg-(--tone-card) shadow-xs";

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${result.summary.name} — Free Kundli`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const genderLabel =
    result.summary.gender.charAt(0).toUpperCase() +
    result.summary.gender.slice(1);

  return (
    <header className="relative overflow-hidden border-b border-(--tone-border) bg-(--tone-surface)/75 py-6 sm:py-8">
      {/* Subtle ambient celestial glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full blur-3xl ${
          isNight ? "bg-gold/10" : "bg-gold/18"
        }`}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link
            to={PATHS.services.kundli}
            className={`inline-flex items-center gap-1.5 text-xs font-medium text-(--tone-body) transition-colors hover:${accentText}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Birth Form</span>
          </Link>
          {result.meta.isSample && (
            <span
              className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${badgeClass}`}
            >
              Sample Report
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-(--tone-text) sm:text-3xl lg:text-4xl">
              {result.summary.name}&apos;s Janma Kundli
            </h1>

            {/* Native metadata strip */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-(--tone-text)">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium ${cardSurface}`}
              >
                <User className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
                {genderLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium tabular-nums ${cardSurface}`}
              >
                <Calendar
                  className={`h-3.5 w-3.5 ${accentText}`}
                  aria-hidden="true"
                />
                {result.summary.birthDate} • {result.summary.birthTime}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium ${cardSurface}`}
              >
                <MapPin
                  className={`h-3.5 w-3.5 ${accentText}`}
                  aria-hidden="true"
                />
                {result.summary.place}
              </span>
            </div>

            {/* Key astro highlights */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5 text-xs text-(--tone-body)">
              <span>
                Lagna:{" "}
                <strong className="font-semibold text-(--tone-text)">
                  {result.summary.lagnaSign}
                </strong>
              </span>
              <span
                aria-hidden="true"
                className="hidden h-3 w-px bg-(--tone-border) sm:inline-block"
              />
              <span>
                Moon Sign:{" "}
                <strong className="font-semibold text-(--tone-text)">
                  {result.summary.moonSign}
                </strong>
              </span>
              <span
                aria-hidden="true"
                className="hidden h-3 w-px bg-(--tone-border) sm:inline-block"
              />
              <span>
                Nakshatra:{" "}
                <strong className="font-semibold text-(--tone-text)">
                  {result.summary.nakshatra}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-(--tone-border) bg-(--tone-card) px-4 py-2 text-sm font-medium text-(--tone-text) shadow-xs transition-colors hover:border-gold hover:text-gold"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit details</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-(--tone-btn-bg) px-5 py-2 text-sm font-semibold text-(--tone-btn-text) shadow-sm transition-opacity hover:opacity-90"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
