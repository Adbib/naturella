import { useEffect, useState } from "react";
import { data } from "react-router";
import { Navbar } from "../components/Navbar";
import { VoiceAssistantView } from "../components/VoiceAssistantView";
import { assistantCopy } from "../i18n/assistant";
import { type Language, translations } from "../i18n/translations";
import {
  checkRateLimit,
  getClientIp,
  PlantDiagnosisError,
  type SupportedLang,
} from "../lib/plant-diagnosis.server";
import {
  answerFarmerVoiceOrText,
  type VoiceAssistantResult,
  type VoiceTurn,
} from "../lib/voice-assistant.server";
import type { Route } from "./+types/assistant";

const LANG_STORAGE_KEY = "naturella_lang";
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

export type AssistantActionData =
  | {
      ok: true;
      result: VoiceAssistantResult;
      error: null;
    }
  | {
      ok: false;
      result: null;
      error: "not_configured" | "rate_limited" | "upstream_failed";
    };

function normalizeLang(value: string): SupportedLang {
  if (value === "fr" || value === "en" || value === "ar") return value;
  return "ar";
}

export async function action({ request }: Route.ActionArgs) {
  const clientIp = getClientIp(request);
  if (!checkRateLimit(clientIp)) {
    return data<AssistantActionData>(
      { ok: false, result: null, error: "rate_limited" },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return data<AssistantActionData>(
      { ok: false, result: null, error: "upstream_failed" },
      { status: 400 }
    );
  }

  const lang = normalizeLang(String(formData.get("lang") || "ar"));
  const textQuestion = String(formData.get("textQuestion") || "")
    .trim()
    .slice(0, 400);

  let history: VoiceTurn[] = [];
  try {
    const rawHistory = String(formData.get("history") || "[]");
    const parsed = JSON.parse(rawHistory);
    if (Array.isArray(parsed)) {
      history = parsed
        .filter(
          (t): t is VoiceTurn =>
            t &&
            typeof t === "object" &&
            (t.role === "farmer" || t.role === "advisor") &&
            typeof t.text === "string"
        )
        .slice(-6);
    }
  } catch {
    history = [];
  }

  let audioBase64: string | undefined;
  let audioMimeType: string | undefined;
  const audioEntry = formData.get("audio");

  if (
    audioEntry instanceof File &&
    audioEntry.size > 0 &&
    audioEntry.size <= MAX_AUDIO_BYTES
  ) {
    const buffer = Buffer.from(await audioEntry.arrayBuffer());
    audioBase64 = buffer.toString("base64");
    audioMimeType = audioEntry.type || "audio/webm";
  }

  if (!audioBase64 && !textQuestion) {
    return data<AssistantActionData>(
      { ok: false, result: null, error: "upstream_failed" },
      { status: 400 }
    );
  }

  try {
    const result = await answerFarmerVoiceOrText({
      lang,
      audioBase64,
      audioMimeType,
      textQuestion: textQuestion || undefined,
      history,
    });

    return data<AssistantActionData>({
      ok: true,
      result,
      error: null,
    });
  } catch (error) {
    if (error instanceof PlantDiagnosisError) {
      const status =
        error.code === "not_configured"
          ? 503
          : error.code === "rate_limited"
            ? 429
            : 502;
      return data<AssistantActionData>(
        {
          ok: false,
          result: null,
          error:
            error.code === "not_configured" || error.code === "rate_limited"
              ? error.code
              : "upstream_failed",
        },
        { status }
      );
    }

    console.error("Voice assistant error:", error);
    return data<AssistantActionData>(
      { ok: false, result: null, error: "upstream_failed" },
      { status: 500 }
    );
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: assistantCopy.ar.meta.title },
    { name: "description", content: assistantCopy.ar.meta.description },
  ];
}

export default function AssistantPage() {
  const [lang, setLang] = useState<Language>("ar");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ar" || saved === "fr" || saved === "en") {
        setLang(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChangeLanguage = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = assistantCopy[lang].meta.title;
  }, [lang]);

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <a href="#main-content" className="skip-link visually-hidden">
        {translations[lang].skipToContent}
      </a>

      <Navbar
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        t={translations[lang].nav}
        forceLight
      />

      <VoiceAssistantView lang={lang} />
    </div>
  );
}
