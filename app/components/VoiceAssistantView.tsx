import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mic,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useFetcher } from "react-router";
import { assistantCopy } from "../i18n/assistant";
import type { Language } from "../i18n/translations";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";
import type { VoiceTurn } from "../lib/voice-assistant.server";
import type { action } from "../routes/assistant";

interface VoiceAssistantViewProps {
  lang: Language;
}

export function VoiceAssistantView({ lang }: VoiceAssistantViewProps) {
  const t = assistantCopy[lang];
  const fetcher = useFetcher<typeof action>();

  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [textInput, setTextInput] = useState("");
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const lastHandledDataRef = useRef<unknown>(null);

  const isThinking = fetcher.state !== "idle";

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      mediaRecorderRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string, idx: number) => {
    if (!speechSupported || !text) return;
    if (speakingIndex === idx) {
      stopSpeechAloud();
      setSpeakingIndex(null);
      return;
    }

    setSpeakingIndex(idx);
    speakTextAloud({
      text,
      lang,
      onEnd: () => setSpeakingIndex(null),
      onError: () => setSpeakingIndex(null),
    });
  };

  useEffect(() => {
    if (
      fetcher.state === "idle" &&
      fetcher.data?.ok &&
      fetcher.data !== lastHandledDataRef.current
    ) {
      lastHandledDataRef.current = fetcher.data;
      const { transcript, answer } = fetcher.data.result;
      setTurns((prev) => {
        const next: VoiceTurn[] = [
          ...prev,
          { role: "farmer", text: transcript || "..." },
          { role: "advisor", text: answer },
        ];
        return next;
      });
      setTextInput("");
    }
  }, [fetcher.state, fetcher.data]);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleToggleRecording = async () => {
    setMicError(null);
    if (recording) {
      stopRecording();
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(t.micUnavailable);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        const mime = recorder.mimeType || "audio/webm";
        const audioBlob = new Blob(chunksRef.current, { type: mime });
        if (audioBlob.size === 0) return;

        const formData = new FormData();
        formData.append("audio", audioBlob, "voice-question.webm");
        formData.append("lang", lang);
        formData.append("history", JSON.stringify(turns.slice(-6)));

        fetcher.submit(formData, {
          method: "post",
          encType: "multipart/form-data",
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      // Cap recording at 30 seconds to keep audio lightweight on rural 3G/4G
      timerRef.current = window.setTimeout(() => {
        stopRecording();
      }, 30000);
    } catch {
      setMicError(t.micUnavailable);
      setRecording(false);
    }
  };

  const handleSubmitText = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed || isThinking) return;

    const formData = new FormData();
    formData.append("textQuestion", trimmed);
    formData.append("lang", lang);
    formData.append("history", JSON.stringify(turns.slice(-6)));

    fetcher.submit(formData, { method: "post" });
  };

  const serverError =
    fetcher.state === "idle" && fetcher.data && !fetcher.data.ok
      ? fetcher.data.error
      : null;

  return (
    <main id="main-content" tabIndex={-1} className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-8 border-b border-beige pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive hover:text-forest"
            >
              <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden="true" />
              <ChevronRight
                className="hidden h-4 w-4 rtl:inline"
                aria-hidden="true"
              />
              <span>{t.backHome}</span>
            </Link>

            <Link
              to="/diagnostic"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest hover:bg-beige"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{t.goToDiagnostic}</span>
            </Link>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
            {t.eyebrow}
          </p>
          <h1
            className="mt-2 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2rem, 1.4rem + 2vw, 3.2rem)" }}
          >
            {t.headline}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-earth">
            {t.subtitle}
          </p>
        </div>

        {/* Big Central Microphone Card */}
        <section className="rounded-3xl border border-beige bg-white p-6 text-center shadow-[0_24px_60px_-24px_rgba(16,64,39,0.18)] sm:p-10">
          <button
            type="button"
            disabled={isThinking}
            onClick={handleToggleRecording}
            aria-pressed={recording}
            className={`mx-auto flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-full shadow-lg transition-all active:scale-95 disabled:opacity-60 ${
              recording
                ? "animate-pulse bg-clay text-white ring-8 ring-clay/20"
                : "bg-forest text-gold hover:bg-forest-deep"
            }`}
          >
            {isThinking ? (
              <Loader2 className="h-10 w-10 animate-spin" aria-hidden="true" />
            ) : recording ? (
              <Square className="h-9 w-9 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="h-10 w-10" aria-hidden="true" />
            )}
          </button>

          <p className="mt-4 text-base font-semibold text-forest">
            {isThinking
              ? t.thinking
              : recording
                ? t.tapToStop
                : t.tapToSpeak}
          </p>

          {recording && (
            <p className="mt-1 text-xs font-medium text-clay">{t.recording}</p>
          )}

          {micError && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-amber-700/30 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
            >
              {micError}
            </p>
          )}

          {serverError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-clay/35 bg-red-50 px-4 py-2.5 text-xs text-red-950"
            >
              {serverError === "not_configured"
                ? t.errors.notConfigured
                : serverError === "rate_limited"
                  ? t.errors.rateLimited
                  : t.errors.upstreamFailed}
            </p>
          )}

          {/* Optional Text Fallback */}
          <form
            onSubmit={handleSubmitText}
            className="mt-6 flex flex-col gap-2.5 border-t border-beige pt-6 sm:flex-row"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={t.textPlaceholder}
              aria-label={t.textLabel}
              maxLength={400}
              disabled={isThinking || recording}
              className="min-h-12 flex-1 rounded-full border border-beige bg-ivory px-4 py-2.5 text-base text-ink placeholder:text-olive/60 focus:border-forest"
            />
            <button
              type="submit"
              disabled={isThinking || recording || !textInput.trim()}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-forest hover:text-ivory disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{t.sendButton}</span>
            </button>
          </form>
        </section>

        {/* Conversation Thread */}
        <section className="mt-8 space-y-4">
          {turns.length === 0 ? (
            <div className="rounded-2xl border border-beige bg-parchment/60 p-6">
              <p className="text-sm font-semibold text-forest">
                {t.examplesTitle}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {t.examples.map((ex, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setTextInput(ex)}
                      className="cursor-pointer rounded-full border border-beige bg-white px-3.5 py-1.5 text-xs font-medium text-earth hover:border-gold hover:text-forest"
                    >
                      {ex}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (speechSupported) window.speechSynthesis.cancel();
                    setSpeakingIndex(null);
                    setTurns([]);
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-clay hover:bg-parchment"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.clearChat}</span>
                </button>
              </div>

              {turns.map((turn, idx) => (
                <article
                  key={idx}
                  className={`rounded-2xl border p-5 ${
                    turn.role === "farmer"
                      ? "border-beige bg-parchment/70"
                      : "border-emerald-700/25 bg-white shadow-xs"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold-muted">
                      {turn.role === "farmer" ? t.farmerTag : t.advisorTag}
                    </span>

                    {turn.role === "advisor" && speechSupported && (
                      <button
                        type="button"
                        onClick={() => speakText(turn.text, idx)}
                        aria-pressed={speakingIndex === idx}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-forest/25 bg-parchment px-3 py-1 text-xs font-semibold text-forest hover:bg-beige"
                      >
                        {speakingIndex === idx ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.stopListening}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.listen}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-forest">
                    {turn.text}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
