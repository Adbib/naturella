import type { Language } from "../i18n/translations";

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/[\u2D30-\u2D7F]+/g, " ")
    .replace(/[*_`#•]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const preferences: Record<Language, string[]> = {
    ar: ["ar-ma", "ar-sa", "ar-eg", "ar-ae", "ar-001", "ar"],
    fr: ["fr-fr", "fr-ma", "fr-ca", "fr"],
    en: ["en-us", "en-gb", "en"],
  };

  const prefs = preferences[lang];
  for (const pref of prefs) {
    const exact = voices.find((v) => v.lang.toLowerCase() === pref);
    if (exact) return exact;
  }

  const prefix = lang;
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
    null
  );
}

export function speakTextAloud(params: {
  text: string;
  lang: Language;
  onEnd: () => void;
  onError?: () => void;
}): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    params.onError?.();
    return;
  }

  const synth = window.speechSynthesis;
  const cleaned = cleanTextForSpeech(params.text);
  if (!cleaned) {
    params.onEnd();
    return;
  }

  const startUtterance = () => {
    const utterance = new SpeechSynthesisUtterance(cleaned);
    const voices = synth.getVoices();
    const matchedVoice = pickBestVoice(voices, params.lang);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang =
        params.lang === "ar"
          ? "ar-SA"
          : params.lang === "fr"
            ? "fr-FR"
            : "en-US";
    }

    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onend = params.onEnd;
    utterance.onerror = () => {
      params.onEnd();
      params.onError?.();
    };

    synth.speak(utterance);
  };

  if (synth.speaking || synth.pending) {
    synth.cancel();
    window.setTimeout(startUtterance, 60);
  } else {
    startUtterance();
  }
}

export function stopSpeechAloud(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
