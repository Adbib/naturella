import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  calendarCopy,
  type CalendarCardItem,
  type SeasonId,
} from "../i18n/calendar";
import type { Language } from "../i18n/translations";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";

interface CropCalendarViewProps {
  lang: Language;
}

const SEASON_ORDER: SeasonId[] = ["winter", "spring", "summer", "autumn"];

function getCurrentSeason(): SeasonId {
  const month = new Date().getMonth() + 1;
  if (month === 12 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

export function CropCalendarView({ lang }: CropCalendarViewProps) {
  const t = calendarCopy[lang];
  const [selectedSeason, setSelectedSeason] = useState<SeasonId | "all">(
    getCurrentSeason
  );
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
  }, [lang]);

  const handleToggleAudio = (item: CalendarCardItem) => {
    if (!speechSupported) return;

    if (speakingId === item.id) {
      stopSpeechAloud();
      setSpeakingId(null);
      return;
    }

    const text = [
      item.title,
      item.crop,
      item.summary,
      ...item.tasks,
      item.beeSafeNote,
    ]
      .filter(Boolean)
      .join(". ");

    setSpeakingId(item.id);
    speakTextAloud({
      text,
      lang,
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  const visibleItems =
    selectedSeason === "all"
      ? t.items
      : t.items.filter((item) => item.season === selectedSeason);

  return (
    <main id="main-content" tabIndex={-1} className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-10 border-b border-beige pb-8">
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

        {/* Season Filter Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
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

        {/* Calendar Cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleItems.map((item) => {
            const isSpeaking = speakingId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-beige bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-beige pb-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-gold-muted">
                        {item.months} • {item.crop}
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                        {item.title}
                      </h2>
                    </div>

                    {speechSupported && (
                      <button
                        type="button"
                        onClick={() => handleToggleAudio(item)}
                        aria-pressed={isSpeaking}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-forest/25 bg-parchment px-3.5 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-beige"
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

                {item.beeSafeNote && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-700/25 bg-amber-50/75 p-3.5 text-xs text-amber-950">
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
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
