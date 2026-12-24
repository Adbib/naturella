import fs from "node:fs";
import path from "node:path";
import { PUBLIC_AI_LABEL } from "./ai-metrics";

export type SupportedLang = "ar" | "fr" | "en";

export interface PlantDiagnosisInput {
  imageBase64: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  lang: SupportedLang;
  cropType?: string;
  plantPart?: string;
  region?: string;
  farmerNote?: string;
}

export interface PlantProblem {
  name: string;
  category:
    | "disease"
    | "pest"
    | "nutrient"
    | "water_stress"
    | "weather"
    | "other";
  likelihood: "high" | "medium" | "low";
  explanation: string;
}

export interface PlantDiagnosisResult {
  isPlant: boolean;
  imageQuality: "good" | "blurry" | "too_dark" | "too_far";
  plantName: string;
  healthStatus: "healthy" | "attention" | "urgent" | "uncertain";
  confidence: "high" | "medium" | "low";
  summary: string;
  darijaSummary?: string;
  possibleProblems: PlantProblem[];
  immediateSteps: string[];
  preventionTips: string[];
  safetyWarning: string;
  needsAgronomist: boolean;
  providerUsed: string;
}

export interface PlantFollowUpEntry {
  question: string;
  answer: string;
  createdAt: string;
}

export interface PlantFollowUpInput {
  lang: SupportedLang;
  question: string;
  plantName: string;
  healthStatus: string;
  summary: string;
  darijaSummary?: string;
  cropType?: string | null;
  region?: string | null;
  possibleProblems: PlantProblem[];
  immediateSteps: string[];
  previousFollowUps: Array<{ question: string; answer: string }>;
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
}

export class PlantDiagnosisError extends Error {
  code:
    | "not_configured"
    | "rate_limited"
    | "invalid_image"
    | "upstream_failed";

  constructor(
    code:
      | "not_configured"
      | "rate_limited"
      | "invalid_image"
      | "upstream_failed",
    message: string
  ) {
    super(message);
    this.name = "PlantDiagnosisError";
    this.code = code;
  }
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

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 12;
const ipHits = new Map<string, number[]>();

export function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const recent = (ipHits.get(clientKey) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(clientKey, recent);
    return false;
  }

  recent.push(now);
  ipHits.set(clientKey, recent);
  return true;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function buildAgronomyPrompt(input: PlantDiagnosisInput): string {
  const languageDirective =
    input.lang === "ar"
      ? [
          "Write all user-facing strings in clear, accessible Arabic tailored for Moroccan farmers.",
          "Also fill `darijaSummary` with 2-3 short, very clear sentences in Moroccan Darija (Arabic script) so a farmer can understand and listen to it effortlessly.",
        ].join(" ")
      : input.lang === "fr"
        ? "Write all user-facing strings in clear, practical agronomic French used by Moroccan farmers and cooperatives. Omit `darijaSummary` or leave it empty."
        : "Write all user-facing strings in clear, practical English. Omit `darijaSummary` or leave it empty.";

  const contextLines = [
    input.cropType ? `- Farmer-selected crop: ${input.cropType}` : null,
    input.plantPart ? `- Affected plant part: ${input.plantPart}` : null,
    input.region ? `- Moroccan region/climate: ${input.region}` : null,
    input.farmerNote ? `- Farmer note: ${input.farmerNote}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "You are an experienced Moroccan agricultural advisor supporting smallholder farmers and cooperatives (olive, almond, cherry, apple, peach, fig, pomegranate, citrus, tomato, potato, greenhouse & cereal crops).",
    "Analyze the provided photo carefully and return ONLY valid JSON matching the exact schema below.",
    languageDirective,
    "",
    "Strict guidelines:",
    "1. First verify whether the photo actually shows a plant, tree, leaf, fruit, stem, or soil/crop issue. If not, set `isPlant` to false, `healthStatus` to 'uncertain', `confidence` to 'low', and explain kindly how to retake the photo.",
    "2. If the image is blurry, too dark, or too far away to inspect symptoms reliably, set `imageQuality` accordingly, set `confidence` to 'low', and set `needsAgronomist` to true.",
    "3. Consider Moroccan field conditions: drought/water stress, heat burn, salinity, nutrient deficiencies (iron/nitrogen/potassium), fungal/bacterial issues (olive peacock spot / oeil de paon, powdery mildew, downy mildew, fire blight), and pests (aphids, spider mites, olive fruit fly, leaf miners).",
    "4. Recommend safe, practical, sustainable actions FIRST (pruning infected twigs, checking drip irrigation/drainage, removing fallen leaves, physical/organic remedies). Do NOT prescribe exact chemical pesticide dosages; always advise consulting a local ONCA advisor or cooperative agronomist before applying chemical products.",
    "5. Be honest when uncertain—never invent a high-confidence diagnosis.",
    "",
    contextLines ? `Farmer context:\n${contextLines}\n` : "",
    "Required JSON schema:",
    "{",
    '  "isPlant": boolean,',
    '  "imageQuality": "good" | "blurry" | "too_dark" | "too_far",',
    '  "plantName": string,',
    '  "healthStatus": "healthy" | "attention" | "urgent" | "uncertain",',
    '  "confidence": "high" | "medium" | "low",',
    '  "summary": string,',
    '  "darijaSummary": string,',
    '  "possibleProblems": [',
    "    {",
    '      "name": string,',
    '      "category": "disease" | "pest" | "nutrient" | "water_stress" | "weather" | "other",',
    '      "likelihood": "high" | "medium" | "low",',
    '      "explanation": string',
    "    }",
    "  ],",
    '  "immediateSteps": [string],',
    '  "preventionTips": [string],',
    '  "safetyWarning": string,',
    '  "needsAgronomist": boolean',
    "}",
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Could not parse JSON object from AI response.");
  }
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asStringArray(value: unknown, limit = 6): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, limit);
}

function normalizeDiagnosis(
  raw: unknown,
  providerUsed: string,
  lang: SupportedLang
): PlantDiagnosisResult {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  const validQuality = new Set(["good", "blurry", "too_dark", "too_far"]);
  const validStatus = new Set(["healthy", "attention", "urgent", "uncertain"]);
  const validConfidence = new Set(["high", "medium", "low"]);
  const validCategories = new Set([
    "disease",
    "pest",
    "nutrient",
    "water_stress",
    "weather",
    "other",
  ]);
  const validLikelihood = new Set(["high", "medium", "low"]);

  const rawProblems = Array.isArray(obj.possibleProblems)
    ? obj.possibleProblems
    : [];

  const possibleProblems: PlantProblem[] = rawProblems
    .slice(0, 4)
    .map((item) => {
      const p = (item && typeof item === "object" ? item : {}) as Record<
        string,
        unknown
      >;
      const cat = asString(p.category, "other");
      const lik = asString(p.likelihood, "medium");
      return {
        name: asString(p.name, "Unspecified issue"),
        category: (validCategories.has(cat)
          ? cat
          : "other") as PlantProblem["category"],
        likelihood: (validLikelihood.has(lik)
          ? lik
          : "medium") as PlantProblem["likelihood"],
        explanation: asString(p.explanation),
      };
    })
    .filter((p) => p.name.length > 0);

  const imageQuality = asString(obj.imageQuality, "good");
  const healthStatus = asString(obj.healthStatus, "uncertain");
  const confidence = asString(obj.confidence, "low");

  const defaultSafety =
    lang === "ar"
      ? "قبل استعمال أي دواء أو مبيد كيميائي، يُنصح باستشارة مهندس فلاحي أو مستشار التعاونية أو مركز الاستشارة الفلاحية (ONCA)."
      : lang === "fr"
        ? "Avant d'appliquer tout traitement chimique, consultez un agronome coopératif ou un conseiller agricole (ONCA) pour confirmer la dose et la matière active."
        : "Before applying any chemical pesticide, consult a cooperative agronomist or local agricultural advisor (ONCA) to confirm product and dosage.";

  return {
    isPlant: typeof obj.isPlant === "boolean" ? obj.isPlant : true,
    imageQuality: (validQuality.has(imageQuality)
      ? imageQuality
      : "good") as PlantDiagnosisResult["imageQuality"],
    plantName: asString(obj.plantName, lang === "ar" ? "نبات" : "Plant"),
    healthStatus: (validStatus.has(healthStatus)
      ? healthStatus
      : "uncertain") as PlantDiagnosisResult["healthStatus"],
    confidence: (validConfidence.has(confidence)
      ? confidence
      : "low") as PlantDiagnosisResult["confidence"],
    summary: asString(obj.summary),
    darijaSummary: asString(obj.darijaSummary) || undefined,
    possibleProblems,
    immediateSteps: asStringArray(obj.immediateSteps),
    preventionTips: asStringArray(obj.preventionTips),
    safetyWarning: asString(obj.safetyWarning, defaultSafety),
    needsAgronomist:
      typeof obj.needsAgronomist === "boolean"
        ? obj.needsAgronomist
        : healthStatus === "urgent" || confidence === "low",
    providerUsed,
  };
}

async function callGemini(
  apiKey: string,
  model: string,
  input: PlantDiagnosisInput,
  prompt: string
): Promise<{ raw: unknown; provider: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const isGemma = model.startsWith("gemma-");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: input.mimeType,
                data: input.imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1400,
        ...(isGemma ? {} : { responseMimeType: "application/json" }),
      },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `Gemini HTTP ${response.status}: ${text.slice(0, 240)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Empty response from Gemini API.");
  }

  return { raw: extractJsonObject(text), provider: PUBLIC_AI_LABEL };
}

async function callOpenAiCompatibleVision(params: {
  url: string;
  apiKey: string;
  model: string;
  providerLabel: string;
  input: PlantDiagnosisInput;
  prompt: string;
  extraHeaders?: Record<string, string>;
}): Promise<{ raw: unknown; provider: string }> {
  const dataUri = `data:${params.input.mimeType};base64,${params.input.imageBase64}`;

  const response = await fetch(params.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
      ...params.extraHeaders,
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.2,
      max_tokens: 1400,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: params.prompt },
            { type: "image_url", image_url: { url: dataUri } },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `${params.providerLabel} HTTP ${response.status}: ${text.slice(0, 240)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = payload.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error(`Empty response from ${params.providerLabel}.`);
  }

  return { raw: extractJsonObject(text), provider: PUBLIC_AI_LABEL };
}

export async function analyzePlantPhoto(
  input: PlantDiagnosisInput
): Promise<PlantDiagnosisResult> {
  ensureEnvLoaded();

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const groqKey = process.env.GROQ_API_KEY?.trim() || "";
  const groqModel =
    process.env.GROQ_VISION_MODEL?.trim() ||
    "meta-llama/llama-4-scout-17b-16e-instruct";
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
  const openRouterModel =
    process.env.OPENROUTER_VISION_MODEL?.trim() || "openrouter/free";

  if (!geminiKey && !groqKey && !openRouterKey) {
    throw new PlantDiagnosisError(
      "not_configured",
      "Missing GEMINI_API_KEY (or GROQ_API_KEY / OPENROUTER_API_KEY) in environment."
    );
  }

  const prompt = buildAgronomyPrompt(input);
  const attempts: Array<() => Promise<{ raw: unknown; provider: string }>> =
    [];

  if (geminiKey) {
    const geminiFallbacks = [
      geminiModel,
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemma-4-31b-it",
    ];
    for (const model of new Set(geminiFallbacks)) {
      attempts.push(() => callGemini(geminiKey, model, input, prompt));
    }
  }

  if (groqKey) {
    attempts.push(() =>
      callOpenAiCompatibleVision({
        url: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: groqKey,
        model: groqModel,
        providerLabel: `Groq (${groqModel})`,
        input,
        prompt,
      })
    );
  }

  if (openRouterKey) {
    attempts.push(() =>
      callOpenAiCompatibleVision({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        model: openRouterModel,
        providerLabel: `OpenRouter (${openRouterModel})`,
        input,
        prompt,
        extraHeaders: {
          "HTTP-Referer": "https://naturella.info",
          "X-Title": "Naturella Plant Diagnostic",
        },
      })
    );
  }

  let lastStatus: number | undefined;
  let lastError: unknown;

  for (const runAttempt of attempts) {
    try {
      const { raw, provider } = await runAttempt();
      return normalizeDiagnosis(raw, provider, input.lang);
    } catch (error) {
      lastError = error;
      lastStatus = (error as { status?: number })?.status;
      console.warn("Plant diagnosis provider attempt failed:", error);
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
    lastError instanceof Error ? lastError.message : "AI analysis failed."
  );
}

function buildFollowUpPrompt(input: PlantFollowUpInput): string {
  const languageDirective =
    input.lang === "ar"
      ? "Reply in clear, practical Moroccan Arabic (understandable to Moroccan farmers, blending clear Arabic with simple Moroccan agricultural terms/Darija where helpful)."
      : input.lang === "fr"
        ? "Reply in clear, practical agronomic French used by Moroccan farmers and cooperatives."
        : "Reply in clear, practical English for farmers.";

  const problemsText =
    input.possibleProblems
      .map((p) => `${p.name} (${p.category}): ${p.explanation}`)
      .join(" | ") || "None specified";

  const historyText =
    input.previousFollowUps.length > 0
      ? input.previousFollowUps
          .slice(-4)
          .map((item) => `Farmer: ${item.question}\nAdvisor: ${item.answer}`)
          .join("\n---\n")
      : "None";

  return [
    "You are an experienced Moroccan agricultural advisor following up on a plant health scan.",
    languageDirective,
    "Give a direct, concise, practical answer (3-6 short bullet points or short sentences). Prioritize safe physical/cultural practices (pruning infected parts cleanly, tool disinfection, drip irrigation checks, isolating spread) and remind the farmer to verify chemical treatments with a local ONCA advisor or cooperative agronomist.",
    "",
    `Plant/Crop: ${input.plantName}${input.cropType ? ` (${input.cropType})` : ""}`,
    input.region ? `Moroccan Region: ${input.region}` : null,
    `Health Status: ${input.healthStatus}`,
    `Initial Diagnosis: ${input.darijaSummary || input.summary}`,
    `Likely Issues: ${problemsText}`,
    `Prior Steps Suggested: ${input.immediateSteps.join("; ") || "None"}`,
    `Previous Follow-up Q&A:\n${historyText}`,
    "",
    `Farmer's new question: ${input.question}`,
    "",
    'Return ONLY valid JSON: { "answer": string }',
  ]
    .filter((line) => line !== null)
    .join("\n");
}

async function callGeminiTextOrOptionalImage(params: {
  apiKey: string;
  model: string;
  prompt: string;
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
}): Promise<{ answer: string; provider: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    params.model
  )}:generateContent`;
  const isGemma = params.model.startsWith("gemma-");

  const parts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
  > = [{ text: params.prompt }];

  if (params.imageBase64 && params.mimeType) {
    parts.push({
      inline_data: { mime_type: params.mimeType, data: params.imageBase64 },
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
        temperature: 0.25,
        maxOutputTokens: 700,
        ...(isGemma ? {} : { responseMimeType: "application/json" }),
      },
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `Gemini follow-up HTTP ${response.status}: ${text.slice(0, 200)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Empty follow-up response from Gemini API.");
  }

  try {
    const parsed = extractJsonObject(rawText) as { answer?: unknown };
    const answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
    if (answer) {
      return { answer, provider: PUBLIC_AI_LABEL };
    }
  } catch {
    // Fallback to raw text if the model replied directly in plain text
  }

  return { answer: rawText.trim(), provider: PUBLIC_AI_LABEL };
}

async function callOpenAiCompatibleFollowUp(params: {
  url: string;
  apiKey: string;
  model: string;
  providerLabel: string;
  prompt: string;
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  extraHeaders?: Record<string, string>;
}): Promise<{ answer: string; provider: string }> {
  const content =
    params.imageBase64 && params.mimeType
      ? [
          { type: "text", text: params.prompt },
          {
            type: "image_url",
            image_url: {
              url: `data:${params.mimeType};base64,${params.imageBase64}`,
            },
          },
        ]
      : params.prompt;

  const response = await fetch(params.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
      ...params.extraHeaders,
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.25,
      max_tokens: 700,
      messages: [{ role: "user", content }],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `${params.providerLabel} follow-up HTTP ${response.status}: ${text.slice(0, 200)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = payload.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error(`Empty follow-up response from ${params.providerLabel}.`);
  }

  try {
    const parsed = extractJsonObject(rawText) as { answer?: unknown };
    const answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
    if (answer) {
      return { answer, provider: PUBLIC_AI_LABEL };
    }
  } catch {
    // Plain text fallback
  }

  return { answer: rawText.trim(), provider: PUBLIC_AI_LABEL };
}

export async function answerPlantFollowUp(
  input: PlantFollowUpInput
): Promise<{ answer: string; providerUsed: string }> {
  ensureEnvLoaded();

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const groqKey = process.env.GROQ_API_KEY?.trim() || "";
  const groqModel =
    process.env.GROQ_VISION_MODEL?.trim() ||
    "meta-llama/llama-4-scout-17b-16e-instruct";
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
  const openRouterModel =
    process.env.OPENROUTER_VISION_MODEL?.trim() || "openrouter/free";

  if (!geminiKey && !groqKey && !openRouterKey) {
    throw new PlantDiagnosisError(
      "not_configured",
      "Missing GEMINI_API_KEY (or GROQ_API_KEY / OPENROUTER_API_KEY) in environment."
    );
  }

  const prompt = buildFollowUpPrompt(input);
  const attempts: Array<() => Promise<{ answer: string; provider: string }>> =
    [];

  if (geminiKey) {
    const geminiFallbacks = [
      geminiModel,
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemma-4-31b-it",
    ];
    for (const model of new Set(geminiFallbacks)) {
      attempts.push(() =>
        callGeminiTextOrOptionalImage({
          apiKey: geminiKey,
          model,
          prompt,
          imageBase64: input.imageBase64,
          mimeType: input.mimeType,
        })
      );
    }
  }

  if (groqKey) {
    attempts.push(() =>
      callOpenAiCompatibleFollowUp({
        url: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: groqKey,
        model: groqModel,
        providerLabel: `Groq (${groqModel})`,
        prompt,
        imageBase64: input.imageBase64,
        mimeType: input.mimeType,
      })
    );
  }

  if (openRouterKey) {
    attempts.push(() =>
      callOpenAiCompatibleFollowUp({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        model: openRouterModel,
        providerLabel: `OpenRouter (${openRouterModel})`,
        prompt,
        imageBase64: input.imageBase64,
        mimeType: input.mimeType,
        extraHeaders: {
          "HTTP-Referer": "https://naturella.info",
          "X-Title": "Naturella Plant Diagnostic",
        },
      })
    );
  }

  let lastStatus: number | undefined;
  let lastError: unknown;

  for (const runAttempt of attempts) {
    try {
      const res = await runAttempt();
      return { answer: res.answer, providerUsed: res.provider };
    } catch (error) {
      lastError = error;
      lastStatus = (error as { status?: number })?.status;
      console.warn("Plant follow-up provider attempt failed:", error);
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
    lastError instanceof Error ? lastError.message : "Follow-up request failed."
  );
}
