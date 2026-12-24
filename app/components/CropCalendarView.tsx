import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Headphones,
  Lightbulb,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  calendarCopy,
  type CalendarCardItem,
  type SeasonId,
} from "../i18n/calendar";
import type { Language } from "../i18n/translations";
import { doesCalendarCardMatchCrop } from "../lib/crop-mapping";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";
import { CropCalendarIllustration } from "./CropCalendarIllustration";

interface CalendarParcelOption {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
}

interface CropCalendarViewProps {
  lang: Language;
  parcels?: CalendarParcelOption[];
  activeParcelId?: string | null;
  initialCrop?: string;
  initialRegion?: string;
}

type ViewMode = "month" | "season";

const SEASON_ORDER: SeasonId[] = ["winter", "spring", "summer", "autumn"];
const MONTH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function getCurrentMonth(): number {
  return new Date().getMonth() + 1;
}

function getCurrentSeason(): SeasonId {
  const month = getCurrentMonth();
  if (month === 12 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

export function CropCalendarView({
  lang,
  parcels = [],
  activeParcelId = null,
  initialCrop = "",
}: CropCalendarViewProps) {
  const t = calendarCopy[lang];
  const currentMonth = getCurrentMonth();

  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [selectedMonth, setSelectedMonth] = useState<number | "all">(
    currentMonth
  );
  const [selectedSeason, setSelectedSeason] = useState<SeasonId | "all">(
    getCurrentSeason
  );
  const [selectedCrop, setSelectedCrop] = useState<string>(initialCrop);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [speechSupported, setSpeechSupported] = useState(false);

  const progressTimerRef = useRef<number | null>(null);

  const clearProgressTimer = () => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  useEffect(() => {
    setSelectedCrop(initialCrop);
  }, [initialCrop]);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      clearProgressTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    clearProgressTimer();
    setProgressPct(0);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
  }, [lang]);

  const stopAudio = () => {
    clearProgressTimer();
    stopSpeechAloud();
    setSpeakingId(null);
    setProgressPct(0);
  };

  const handleToggleAudio = (item: CalendarCardItem) => {
    if (!speechSupported) return;

    if (speakingId === item.id) {
      stopAudio();
      return;
    }

    clearProgressTimer();
    setProgressPct(2);

    const text =
      item.voiceScript?.trim() ||
      [
        item.title,
        item.crop,
        item.summary,
        ...item.tasks,
        item.beeSafeNote,
      ]
        .filter(Boolean)
        .join(". ");

    const durationMs = Math.max(8000, item.durationSec * 1000);
    const startedAt = Date.now();
    progressTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(96, Math.round((elapsed / durationMs) * 100));
      setProgressPct(pct);
    }, 250);

    setSpeakingId(item.id);
    speakTextAloud({
      text,
      lang,
      onEnd: () => {
        clearProgressTimer();
        setProgressPct(100);
        window.setTimeout(() => {
          setSpeakingId((curr) => (curr === item.id ? null : curr));
          setProgressPct(0);
        }, 300);
      },
      onError: () => {
        clearProgressTimer();
        setSpeakingId(null);
        setProgressPct(0);
      },
    });
  };

  const periodItems =
    viewMode === "month"
      ? selectedMonth === "all"
        ? t.items
        : t.items.filter((item) => item.monthNumbers.includes(selectedMonth))
      : selectedSeason === "all"
        ? t.items
        : t.items.filter((item) => item.season === selectedSeason);

  const visibleItems = selectedCrop
    ? periodItems.filter((item) =>
        doesCalendarCardMatchCrop(item.crop, selectedCrop)
      )
    : periodItems;

  return (
    <main id="main-content" tabIndex={-1} className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-8 border-b border-beige pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive transition-colors hover:text-forest"
            >
              <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden="true" />
              <ChevronRight
                className="hidden h-4 w-4 rtl:inline"
                aria-hidden="true"
              />
              <span>{t.backHome}</span>
            </Link>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/weather"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-xs font-semibold text-forest hover:border-gold"
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{t.goToWeather}</span>
              </Link>
              <Link
                to="/diagnostic"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest hover:bg-beige"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{t.goToDiagnostic}</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
            <Calendar className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </div>

          <h1
            className="mt-3 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2.1rem, 1.5rem + 2.2vw, 3.4rem)" }}
          >
            {t.headline}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-earth sm:text-lg">
            {t.subtitle}
          </p>
        </div>

        {/* View Mode Switcher (Month-by-month vs Season) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-beige bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`min-h-10 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "month"
                  ? "bg-forest text-ivory"
                  : "text-earth hover:text-forest"
              }`}
            >
              {t.viewModeMonth}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("season")}
              className={`min-h-10 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "season"
                  ? "bg-forest text-ivory"
                  : "text-earth hover:text-forest"
              }`}
            >
              {t.viewModeSeason}
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-olive">
            <Headphones className="h-3.5 w-3.5 text-gold-muted" aria-hidden="true" />
            <span>{t.audioBadge}</span>
          </span>
        </div>

        {/* Month-by-Month Strip OR Season Filter Pills */}
        {viewMode === "month" ? (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedMonth("all")}
              className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                selectedMonth === "all"
                  ? "border-forest bg-forest text-ivory"
                  : "border-beige bg-white text-earth hover:border-gold"
              }`}
            >
              {t.allMonths}
            </button>

            {MONTH_NUMBERS.map((m) => {
              const active = selectedMonth === m;
              const isNow = m === currentMonth;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMonth(m)}
                  aria-pressed={active}
                  className={`relative min-h-11 cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-forest bg-forest text-ivory"
                      : isNow
                        ? "border-gold bg-gold/15 text-forest hover:bg-gold/25"
                        : "border-beige bg-white text-earth hover:border-gold"
                  }`}
                >
                  <span>{t.monthShortNames[m - 1]}</span>
                  {isNow && !active && (
                    <span
                      className="ms-1.5 inline-block h-1.5 w-1.5 rounded-full bg-gold-muted align-middle"
                      title={t.currentMonthTag}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSeason("all")}
              className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                selectedSeason === "all"
                  ? "border-forest bg-forest text-ivory"
                  : "border-beige bg-white text-earth hover:border-gold"
              }`}
            >
              {t.allSeasons}
            </button>

            {SEASON_ORDER.map((season) => {
              const active = selectedSeason === season;
              return (
                <button
                  key={season}
                  type="button"
                  onClick={() => setSelectedSeason(season)}
                  className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-forest bg-forest text-ivory"
                      : "border-beige bg-white text-earth hover:border-gold"
                  }`}
                >
                  {t.seasons[season]}
                </button>
              );
            })}
          </div>
        )}

        {/* Crop Filter Chips & Optional Farmer Parcel Shortcuts */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCrop("")}
            className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              !selectedCrop
                ? "border-forest/40 bg-parchment text-forest"
                : "border-beige bg-white text-earth hover:border-gold"
            }`}
          >
            {t.allCrops}
          </button>

          {t.cropFilters.map((crop) => {
            const active = selectedCrop === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setSelectedCrop(active ? "" : crop.id)}
                className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-gold bg-gold/20 text-forest"
                    : "border-beige bg-white text-earth hover:border-gold"
                }`}
              >
                {crop.label}
              </button>
            );
          })}

          {parcels.map((parcel) => {
            const isActive =
              activeParcelId === parcel.id ||
              selectedCrop === parcel.cropType;
            return (
              <button
                key={parcel.id}
                type="button"
                onClick={() => setSelectedCrop(parcel.cropType)}
                className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-forest bg-forest/10 text-forest"
                    : "border-dashed border-gold/60 bg-ivory text-olive hover:border-gold"
                }`}
              >
                {parcel.name}
              </button>
            );
          })}
        </div>

        {/* 30-Second Illustrated Calendar Cards */}
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-white p-8 text-center">
            <p className="text-sm text-olive">{t.emptyState}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCrop("");
                setSelectedMonth("all");
                setSelectedSeason("all");
              }}
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest hover:bg-beige"
            >
              {t.allMonths} • {t.allCrops}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {visibleItems.map((item) => {
              const isSpeaking = speakingId === item.id;
              const isCurrentCard = item.monthNumbers.includes(currentMonth);
              return (
                <article
                  key={item.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-md ${
                    isCurrentCard ? "border-gold/70" : "border-beige"
                  }`}
                >
                  {/* Illustrated 30s Card Header */}
                  <div className="relative aspect-[360/156] w-full overflow-hidden border-b border-beige">
                    <CropCalendarIllustration kind={item.illustration} />

                    <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-forest shadow-xs backdrop-blur-xs">
                        <span>{item.months}</span>
                        {isCurrentCard && (
                          <span className="rounded-full bg-gold/25 px-1.5 py-0.5 text-[10px] font-bold text-forest">
                            {t.currentMonthTag}
                          </span>
                        )}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full bg-forest/90 px-2.5 py-1 text-[11px] font-semibold text-ivory shadow-xs">
                        <Headphones className="h-3 w-3" aria-hidden="true" />
                        <span>{item.durationSec}s</span>
                      </span>
                    </div>
                  </div>

                  {/* Audio Progress Strip while playing */}
                  {isSpeaking && (
                    <div
                      className="h-1 w-full bg-beige"
                      role="progressbar"
                      aria-valuenow={progressPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full bg-gold transition-[width] duration-200 ease-linear"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-beige pb-4">
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-gold-muted">
                            {item.crop}
                          </span>
                          <h2 className="mt-1 font-serif text-xl font-semibold text-forest sm:text-2xl">
                            {item.title}
                          </h2>
                        </div>

                        {speechSupported && (
                          <button
                            type="button"
                            onClick={() => handleToggleAudio(item)}
                            aria-pressed={isSpeaking}
                            className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              isSpeaking
                                ? "border-forest bg-forest text-ivory"
                                : "border-forest/25 bg-parchment text-forest hover:bg-beige"
                            }`}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="h-4 w-4" aria-hidden="true" />
                                <span>{t.stopListening}</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4" aria-hidden="true" />
                                <span>{t.listen}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-earth sm:text-base">
                        {item.summary}
                      </p>

                      <ul className="mt-4 space-y-2 text-sm text-olive">
                        {item.tasks.map((task, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                              aria-hidden="true"
                            />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-start gap-2.5 rounded-xl border border-forest/15 bg-parchment/70 p-3 text-xs text-forest">
                        <Lightbulb
                          className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <strong className="me-1">{t.quickTipLabel}:</strong>
                          <span className="text-earth">{item.quickTip}</span>
                        </div>
                      </div>

                      {item.beeSafeNote && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-amber-700/25 bg-amber-50/75 p-3.5 text-xs text-amber-950">
                          <Flower2
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
                            aria-hidden="true"
                          />
                          <div>
                            <strong className="block">{t.beeSafeLabel}</strong>
                            <span>{item.beeSafeNote}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
