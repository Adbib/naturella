import fs from "node:fs";
import path from "node:path";
import { PUBLIC_AI_LABEL } from "./ai-metrics";
import { PlantDiagnosisError, type SupportedLang } from "./plant-diagnosis.server";

export interface VoiceTurn {
  role: "farmer" | "advisor";
  text: string;
}

export interface VoiceAssistantInput {
  lang: SupportedLang;
  audioBase64?: string;
  audioMimeType?: string;
  textQuestion?: string;
  history: VoiceTurn[];
}

export interface VoiceAssistantResult {
  transcript: string;
  answer: string;
  providerUsed: string;
}

let envLoaded = false;

function ensureEnvLoaded(): void {
  if (envLoaded) return;
  envLoaded = true;

  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envPath);
    } catch (error) {
      console.warn("Failed to load .env file:", error);
    }
  }
}

function buildVoicePrompt(input: VoiceAssistantInput): string {
  const langDirective =
    input.lang === "ar"
      ? "Reply in natural, warm, easy-to-understand Moroccan Darija (Arabic script). Keep it short (2 to 4 clear sentences) so it sounds great when read aloud to a farmer."
      : input.lang === "fr"
        ? "Reply in clear, warm, practical agronomic French (2 to 4 short sentences) suitable for audio playback."
        : "Reply in clear, warm, practical English (2 to 4 short sentences) suitable for audio playback.";

  const historyText =
    input.history.length > 0
      ? input.history
          .slice(-6)
          .map((t) => `${t.role === "farmer" ? "Farmer" : "Advisor"}: ${t.text}`)
          .join("\n")
      : "None";

  return [
    "You are Naturella's voice-first Moroccan agricultural advisor.",
    input.audioBase64
      ? "Listen carefully to the farmer's voice message (which may be in Moroccan Darija, Arabic, Amazigh-mixed Darija, or French). Transcribe what they asked into `transcript`, then provide a helpful `answer`."
      : `The farmer asked: "${input.textQuestion || ""}". Set \`transcript\` to their question and provide a helpful \`answer\`.`,
    langDirective,
    "Prioritize sustainable Moroccan farming practices (drip irrigation, pruning, organic/cultural steps) and remind the farmer to check with a local ONCA advisor or cooperative agronomist before using chemical pesticides.",
    "",
    `Recent conversation:\n${historyText}`,
    "",
    'Return ONLY valid JSON: { "transcript": string, "answer": string }',
  ].join("\n");
}

function extractJson(rawText: string): { transcript?: string; answer?: string } {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as { transcript?: string; answer?: string };
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim()) as { transcript?: string; answer?: string };
    }
    const first = trimmed.indexOf("{");
    const last = trimmed.lastIndexOf("}");
    if (first !== -1 && last > first) {
      return JSON.parse(trimmed.slice(first, last + 1)) as {
        transcript?: string;
        answer?: string;
      };
    }
    return { answer: trimmed };
  }
}

async function callGeminiVoice(params: {
  apiKey: string;
  model: string;
  prompt: string;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<VoiceAssistantResult> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    params.model
  )}:generateContent`;
  const isGemma = params.model.startsWith("gemma-");

  const parts: Array<
    { text: string } | { inline_data: { mime_type: string; data: string } }
  > = [{ text: params.prompt }];

  if (params.audioBase64 && params.audioMimeType) {
    parts.push({
      inline_data: {
        mime_type: params.audioMimeType,
        data: params.audioBase64,
      },
    });
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": params.apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 600,
        ...(isGemma ? {} : { responseMimeType: "application/json" }),
      },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `Gemini voice HTTP ${response.status}: ${text.slice(0, 200)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini voice assistant.");
  }

  const parsed = extractJson(rawText);
  return {
    transcript: (parsed.transcript || "").trim(),
    answer: (parsed.answer || rawText).trim(),
    providerUsed: PUBLIC_AI_LABEL,
  };
}

export async function answerFarmerVoiceOrText(
  input: VoiceAssistantInput
): Promise<VoiceAssistantResult> {
  ensureEnvLoaded();

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

  if (!geminiKey) {
    throw new PlantDiagnosisError(
      "not_configured",
      "Missing GEMINI_API_KEY in environment."
    );
  }

  const prompt = buildVoicePrompt(input);
  const models = Array.from(
    new Set([geminiModel, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"])
  );

  let lastStatus: number | undefined;
  let lastError: unknown;

  for (const model of models) {
    try {
      return await callGeminiVoice({
        apiKey: geminiKey,
        model,
        prompt,
        audioBase64: input.audioBase64,
        audioMimeType: input.audioMimeType,
      });
    } catch (error) {
      lastError = error;
      lastStatus = (error as { status?: number })?.status;
      console.warn("Voice assistant attempt failed:", error);
    }
  }

  if (lastStatus === 429) {
    throw new PlantDiagnosisError(
      "rate_limited",
      "Free AI quota reached temporarily. Please try again shortly."
    );
  }

  throw new PlantDiagnosisError(
    "upstream_failed",
    lastError instanceof Error ? lastError.message : "Voice assistant failed."
  );
}
