import {
  AlertTriangle,
  Calendar,
  Droplets,
  Play,
  Square,
  Sun,
  Syringe,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Language } from "../i18n/translations";
import type {
  MorningBriefingBullet,
  MorningBriefingResult,
} from "../lib/morning-briefing";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";

interface MorningBriefingCardProps {
  lang: Language;
  briefing: MorningBriefingResult;
}

const BULLET_ICON: Record<MorningBriefingBullet["id"], typeof Sun> = {
  weather: Sun,
  irrigation: Droplets,
  task: Calendar,
  pest: AlertTriangle,
  livestock: Syringe,
};

const TONE_CLASSES: Record<MorningBriefingBullet["tone"], string> = {
  normal: "border-beige bg-white/90 text-earth",
  good: "border-emerald-300 bg-emerald-50/80 text-emerald-950",
  warning: "border-amber-300 bg-amber-50/80 text-amber-950",
  urgent: "border-red-300 bg-red-50/85 text-red-950",
};

export function MorningBriefingCard({
  lang,
  briefing,
}: MorningBriefingCardProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeechAloud();
    };
  }, []);

  const togglePlay = () => {
    if (speaking) {
      stopSpeechAloud();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakTextAloud({
      text: briefing.spokenScript,
      lang,
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const listenLabel =
    lang === "ar"
      ? "اسمع نشرة الصباح"
      : lang === "fr"
        ? "Écouter le briefing"
        : "Listen to briefing";
  const stopLabel =
    lang === "ar" ? "إيقاف الصوت" : lang === "fr" ? "Arrêter" : "Stop audio";

  return (
    <section
      aria-labelledby="morning-briefing-title"
      className="rounded-2xl border border-gold/50 bg-gradient-to-br from-parchment via-ivory to-[#eef3ec] p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-muted">
            <Sun className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>{briefing.dateLabel}</span>
          </div>
          <h2
            id="morning-briefing-title"
            className="font-serif text-2xl font-semibold text-forest"
          >
            {briefing.greeting} — {briefing.headline}
          </h2>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          className={`inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm transition-colors ${
            speaking
              ? "bg-clay text-white hover:bg-red-800"
              : "bg-forest text-ivory hover:bg-forest-deep"
          }`}
        >
          {speaking ? (
            <>
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{stopLabel}</span>
              <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{listenLabel}</span>
            </>
          )}
        </button>
      </div>

      {briefing.bullets.length > 0 && (
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {briefing.bullets.map((bullet) => {
            const Icon = BULLET_ICON[bullet.id];
            return (
              <li
                key={bullet.id}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${TONE_CLASSES[bullet.tone]}`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-forest">
                    {bullet.label}:
                  </span>{" "}
                  <span>{bullet.text}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
