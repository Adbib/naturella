import { useEffect, useState } from "react";
import { data } from "react-router";
import { Navbar } from "../components/Navbar";
import {
  PlantDiagnosticView,
  type SavedPlantScan,
} from "../components/PlantDiagnosticView";
import { diagnosticCopy } from "../i18n/diagnostic";
import { type Language, translations } from "../i18n/translations";
import { PUBLIC_AI_LABEL } from "../lib/ai-metrics";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import {
  getCurrentFarmerAccount,
  getOrCreateFarmerToken,
} from "../lib/farmer-session.server";
import {
  broadcastRegionalAlert,
  getVapidPublicKey,
} from "../lib/notifications.server";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import {
  analyzePlantPhoto,
  answerPlantFollowUp,
  checkRateLimit,
  getClientIp,
  PlantDiagnosisError,
  type PlantDiagnosisResult,
  type PlantFollowUpEntry,
  type PlantProblem,
  type SupportedLang,
} from "../lib/plant-diagnosis.server";
import type { Route } from "./+types/diagnostic";

const LANG_STORAGE_KEY = "naturella_lang";
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_THUMB_CHARS = 45_000;
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type DiagnosticActionData =
  | {
      ok: true;
      intent: "analyze";
      scanId: string | null;
      result: PlantDiagnosisResult;
      followUp?: null;
      error: null;
    }
  | {
      ok: true;
      intent: "followup";
      scanId: string;
      result: null;
      followUp: PlantFollowUpEntry;
      error: null;
    }
  | {
      ok: true;
      intent: "delete" | "clear";
      scanId: string | null;
      result: null;
      followUp?: null;
      error: null;
    }
  | {
      ok: false;
      intent: "analyze" | "followup" | "delete" | "clear";
      scanId: string | null;
      result: null;
      followUp?: null;
      error:
        | "not_configured"
        | "rate_limited"
        | "invalid_image"
        | "upstream_failed"
        | "db_unavailable";
    };

function readFormText(formData: FormData, key: string, maxLen: number): string {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function normalizeLang(value: string): SupportedLang {
  if (value === "fr" || value === "en" || value === "ar") return value;
  return "ar";
}

function buildCookieHeaders(
  setCookieHeader: string | null
): HeadersInit | undefined {
  return setCookieHeader ? { "Set-Cookie": setCookieHeader } : undefined;
}

export async function loader({ request }: Route.LoaderArgs) {
  const { deviceToken, setCookieHeader } = getOrCreateFarmerToken(request);
  const headers = buildCookieHeaders(setCookieHeader);
  const whatsappPhone =
    process.env.COOPERATIVE_WHATSAPP_PHONE?.replace(/\D/g, "") || null;
  const vapidPublicKey = getVapidPublicKey();

  const url = new URL(request.url);
  const initialContext = {
    cropType: url.searchParams.get("crop")?.trim().slice(0, 80) || "",
    region: url.searchParams.get("region")?.trim().slice(0, 80) || "",
    parcelId: url.searchParams.get("parcelId")?.trim().slice(0, 40) || "",
    lat: url.searchParams.get("lat")?.trim().slice(0, 30) || "",
    lon: url.searchParams.get("lon")?.trim().slice(0, 30) || "",
    location: url.searchParams.get("location")?.trim().slice(0, 100) || "",
  };

  if (!isDatabaseConfigured()) {
    return data(
      {
        scans: [] as SavedPlantScan[],
        parcels: [] as Array<{
          id: string;
          name: string;
          cropType: string;
          region: string | null;
          locationName: string | null;
        }>,
        dbConfigured: false,
        whatsappPhone,
        vapidPublicKey,
        initialContext,
      },
      { headers }
    );
  }

  try {
    const farmer = await getCurrentFarmerAccount(request);
    const [rows, parcelRows] = await Promise.all([
      prisma.plantDiagnosis.findMany({
        where: farmer
          ? { OR: [{ deviceToken }, { farmerId: farmer.id }] }
          : { deviceToken },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      farmer
        ? prisma.farmParcel.findMany({
            where: { farmerId: farmer.id },
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              name: true,
              cropType: true,
              region: true,
              locationName: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const matchedParcel = initialContext.parcelId
      ? parcelRows.find((p) => p.id === initialContext.parcelId)
      : undefined;
    const resolvedContext = matchedParcel
      ? {
          ...initialContext,
          cropType: initialContext.cropType || matchedParcel.cropType,
          region: initialContext.region || matchedParcel.region || "",
          location:
            initialContext.location || matchedParcel.locationName || "",
        }
      : initialContext;

    const scans: SavedPlantScan[] = rows.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      lang: normalizeLang(row.lang),
      parcelId: row.parcelId ?? null,
      thumbnailDataUrl: row.thumbnailDataUrl ?? "",
      imageDataUrl: row.imageDataUrl ?? row.thumbnailDataUrl ?? "",
      agronomistNote: row.agronomistNote ?? null,
      reviewedBy: row.reviewedBy ?? null,
      followUps: (row.followUps ?? []).map((item) => ({
        question: item.question,
        answer: item.answer,
        createdAt: item.createdAt.toISOString(),
      })),
      result: {
        isPlant: row.isPlant,
        imageQuality:
          row.imageQuality as PlantDiagnosisResult["imageQuality"],
        plantName: row.plantName,
        healthStatus:
          row.healthStatus as PlantDiagnosisResult["healthStatus"],
        confidence: row.confidence as PlantDiagnosisResult["confidence"],
        summary: row.summary,
        darijaSummary: row.darijaSummary ?? undefined,
        possibleProblems: row.possibleProblems.map((p) => ({
          name: p.name,
          category: p.category as PlantProblem["category"],
          likelihood: p.likelihood as PlantProblem["likelihood"],
          explanation: p.explanation,
        })),
        immediateSteps: row.immediateSteps,
        preventionTips: row.preventionTips,
        safetyWarning: row.safetyWarning,
        needsAgronomist: row.needsAgronomist,
        providerUsed: PUBLIC_AI_LABEL,
      },
    }));

    return data(
      {
        scans,
        parcels: parcelRows,
        dbConfigured: true,
        whatsappPhone,
        vapidPublicKey,
        initialContext: resolvedContext,
      },
      { headers }
    );
  } catch (dbError) {
    console.error("Failed to load plant diagnoses from MongoDB:", dbError);
    return data(
      {
        scans: [] as SavedPlantScan[],
        parcels: [] as Array<{
          id: string;
          name: string;
          cropType: string;
          region: string | null;
          locationName: string | null;
        }>,
        dbConfigured: false,
        whatsappPhone,
        vapidPublicKey,
        initialContext,
      },
      { headers }
    );
  }
}

export async function action({ request }: Route.ActionArgs) {
  const { deviceToken, setCookieHeader } = getOrCreateFarmerToken(request);
  const farmer = await getCurrentFarmerAccount(request);
  const headers = buildCookieHeaders(setCookieHeader);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "invalid_image",
      },
      { status: 400, headers }
    );
  }

  const intent = readFormText(formData, "intent", 20) || "analyze";

  if (intent === "delete") {
    const scanId = readFormText(formData, "scanId", 40);
    if (!isDatabaseConfigured()) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "delete",
          scanId: null,
          result: null,
          error: "db_unavailable",
        },
        { status: 503, headers }
      );
    }

    if (OBJECT_ID_REGEX.test(scanId)) {
      try {
        await prisma.plantDiagnosis.deleteMany({
          where: { id: scanId, deviceToken },
        });
      } catch (dbError) {
        console.error("Failed to delete plant diagnosis from MongoDB:", dbError);
        return data<DiagnosticActionData>(
          {
            ok: false,
            intent: "delete",
            scanId: null,
            result: null,
            error: "db_unavailable",
          },
          { status: 500, headers }
        );
      }
    }

    return data<DiagnosticActionData>(
      { ok: true, intent: "delete", scanId, result: null, error: null },
      { headers }
    );
  }

  if (intent === "clear") {
    if (!isDatabaseConfigured()) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "clear",
          scanId: null,
          result: null,
          error: "db_unavailable",
        },
        { status: 503, headers }
      );
    }

    try {
      await prisma.plantDiagnosis.deleteMany({
        where: { deviceToken },
      });
    } catch (dbError) {
      console.error("Failed to clear plant diagnoses from MongoDB:", dbError);
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "clear",
          scanId: null,
          result: null,
          error: "db_unavailable",
        },
        { status: 500, headers }
      );
    }

    return data<DiagnosticActionData>(
      { ok: true, intent: "clear", scanId: null, result: null, error: null },
      { headers }
    );
  }

  if (intent === "followup") {
    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "followup",
          scanId: null,
          result: null,
          error: "rate_limited",
        },
        { status: 429, headers }
      );
    }

    const scanId = readFormText(formData, "scanId", 40);
    const question = readFormText(formData, "question", 500);
    const lang = normalizeLang(readFormText(formData, "lang", 10));

    if (!OBJECT_ID_REGEX.test(scanId) || !question) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "followup",
          scanId: scanId || null,
          result: null,
          error: "upstream_failed",
        },
        { status: 400, headers }
      );
    }

    if (!isDatabaseConfigured()) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "followup",
          scanId,
          result: null,
          error: "db_unavailable",
        },
        { status: 503, headers }
      );
    }

    const existing = await prisma.plantDiagnosis.findFirst({
      where: { id: scanId, deviceToken },
    });

    if (!existing) {
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "followup",
          scanId,
          result: null,
          error: "db_unavailable",
        },
        { status: 404, headers }
      );
    }

    let imageBase64: string | undefined;
    let mimeType: "image/jpeg" | "image/png" | "image/webp" | undefined;
    const optionalImage = formData.get("image");
    if (
      optionalImage instanceof File &&
      optionalImage.size > 0 &&
      optionalImage.size <= MAX_IMAGE_BYTES &&
      ALLOWED_MIME_TYPES.has(optionalImage.type)
    ) {
      imageBase64 = Buffer.from(await optionalImage.arrayBuffer()).toString(
        "base64"
      );
      mimeType = optionalImage.type as "image/jpeg" | "image/png" | "image/webp";
    } else {
      const storedDataUrl =
        existing.imageDataUrl || existing.thumbnailDataUrl || "";
      const match = storedDataUrl.match(
        /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/
      );
      if (match) {
        mimeType = match[1] as "image/jpeg" | "image/png" | "image/webp";
        imageBase64 = match[2];
      }
    }

    try {
      const { answer } = await answerPlantFollowUp({
        lang,
        question,
        plantName: existing.plantName,
        healthStatus: existing.healthStatus,
        summary: existing.summary,
        darijaSummary: existing.darijaSummary ?? undefined,
        cropType: existing.cropType,
        region: existing.region,
        possibleProblems: existing.possibleProblems.map((p) => ({
          name: p.name,
          category: p.category as PlantProblem["category"],
          likelihood: p.likelihood as PlantProblem["likelihood"],
          explanation: p.explanation,
        })),
        immediateSteps: existing.immediateSteps,
        previousFollowUps: (existing.followUps ?? []).map((f) => ({
          question: f.question,
          answer: f.answer,
        })),
        imageBase64,
        mimeType,
      });

      const createdAt = new Date();
      await prisma.plantDiagnosis.update({
        where: { id: existing.id },
        data: {
          followUps: {
            push: {
              question,
              answer,
              createdAt,
            },
          },
        },
      });

      return data<DiagnosticActionData>(
        {
          ok: true,
          intent: "followup",
          scanId: existing.id,
          result: null,
          followUp: {
            question,
            answer,
            createdAt: createdAt.toISOString(),
          },
          error: null,
        },
        { headers }
      );
    } catch (error) {
      if (error instanceof PlantDiagnosisError) {
        const status =
          error.code === "not_configured"
            ? 503
            : error.code === "rate_limited"
              ? 429
              : 502;
        return data<DiagnosticActionData>(
          {
            ok: false,
            intent: "followup",
            scanId,
            result: null,
            error: error.code,
          },
          { status, headers }
        );
      }

      console.error("Follow-up error:", error);
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "followup",
          scanId,
          result: null,
          error: "upstream_failed",
        },
        { status: 500, headers }
      );
    }
  }

  const clientIp = getClientIp(request);
  if (!checkRateLimit(clientIp)) {
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "rate_limited",
      },
      { status: 429, headers }
    );
  }

  const imageEntry = formData.get("image");
  if (!(imageEntry instanceof File) || imageEntry.size === 0) {
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "invalid_image",
      },
      { status: 400, headers }
    );
  }

  if (imageEntry.size > MAX_IMAGE_BYTES) {
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "invalid_image",
      },
      { status: 400, headers }
    );
  }

  const mimeType = imageEntry.type || "image/jpeg";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "invalid_image",
      },
      { status: 400, headers }
    );
  }

  const lang = normalizeLang(readFormText(formData, "lang", 10));
  const cropType = readFormText(formData, "cropType", 80) || undefined;
  const plantPart = readFormText(formData, "plantPart", 40) || undefined;
  const region = readFormText(formData, "region", 80) || undefined;
  const rawParcelId = readFormText(formData, "parcelId", 40);
  const farmerNote = readFormText(formData, "farmerNote", 400) || undefined;
  const rawThumb = readFormText(formData, "thumbnailDataUrl", MAX_THUMB_CHARS);
  const thumbnailDataUrl = rawThumb.startsWith("data:image/jpeg;base64,")
    ? rawThumb
    : null;

  const buffer = Buffer.from(await imageEntry.arrayBuffer());
  const imageBase64 = buffer.toString("base64");

  try {
    const result = await analyzePlantPhoto({
      imageBase64,
      mimeType: mimeType as "image/jpeg" | "image/png" | "image/webp",
      lang,
      cropType,
      plantPart,
      region,
      farmerNote,
    });

    let savedScanId: string | null = null;
    if (isDatabaseConfigured()) {
      try {
        let verifiedParcelId: string | null = null;
        if (farmer && OBJECT_ID_REGEX.test(rawParcelId)) {
          const owned = await prisma.farmParcel.findFirst({
            where: { id: rawParcelId, farmerId: farmer.id },
            select: { id: true },
          });
          verifiedParcelId = owned?.id ?? null;
        }

        const created = await prisma.plantDiagnosis.create({
          data: {
            lang,
            cropType: cropType ?? null,
            plantPart: plantPart ?? null,
            region: region ?? null,
            farmerNote: farmerNote ?? null,
            isPlant: result.isPlant,
            imageQuality: result.imageQuality,
            plantName: result.plantName,
            healthStatus: result.healthStatus,
            confidence: result.confidence,
            summary: result.summary,
            darijaSummary: result.darijaSummary ?? null,
            possibleProblems: result.possibleProblems,
            immediateSteps: result.immediateSteps,
            preventionTips: result.preventionTips,
            safetyWarning: result.safetyWarning,
            needsAgronomist: result.needsAgronomist,
            providerUsed: result.providerUsed,
            clientIp,
            deviceToken,
            farmerId: farmer?.id ?? null,
            farmerPhone: farmer?.phone ?? null,
            parcelId: verifiedParcelId,
            thumbnailDataUrl,
            imageDataUrl: `data:${mimeType};base64,${imageBase64}`,
            followUps: [],
          },
        });
        savedScanId = created.id;

        if (
          result.isPlant &&
          region &&
          (result.healthStatus === "urgent" || result.needsAgronomist)
        ) {
          void (async () => {
            const alerts = await getRegionalPestAlerts(region);
            const outbreak = alerts.find((a) => a.reportCount >= 3);
            if (outbreak) {
              await broadcastRegionalAlert({
                kind: "pest_alert",
                region: outbreak.region,
                title: `Naturella — ${outbreak.problemName}`,
                body: `${outbreak.reportCount} recent reports on ${outbreak.cropName} in ${outbreak.region}. Inspect your trees early.`,
                url: "/farm",
              });
            }
          })().catch(() => undefined);
        }
      } catch (dbError) {
        console.error("Failed to save plant diagnosis to MongoDB:", dbError);
      }
    }

    return data<DiagnosticActionData>(
      {
        ok: true,
        intent: "analyze",
        scanId: savedScanId,
        result,
        error: null,
      },
      { headers }
    );
  } catch (error) {
    if (error instanceof PlantDiagnosisError) {
      const status =
        error.code === "not_configured"
          ? 503
          : error.code === "rate_limited"
            ? 429
            : error.code === "invalid_image"
              ? 400
              : 502;
      return data<DiagnosticActionData>(
        {
          ok: false,
          intent: "analyze",
          scanId: null,
          result: null,
          error: error.code,
        },
        { status, headers }
      );
    }

    console.error("Plant diagnostic unexpected error:", error);
    return data<DiagnosticActionData>(
      {
        ok: false,
        intent: "analyze",
        scanId: null,
        result: null,
        error: "upstream_failed",
      },
      { status: 500, headers }
    );
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: diagnosticCopy.ar.meta.title },
    { name: "description", content: diagnosticCopy.ar.meta.description },
  ];
}

export default function DiagnosticPage({ loaderData }: Route.ComponentProps) {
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

  const navT = translations[lang].nav;
  const copy = diagnosticCopy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = copy.meta.title;
  }, [lang, copy.meta.title]);

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <a href="#main-content" className="skip-link visually-hidden">
        {translations[lang].skipToContent}
      </a>

      <Navbar
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        t={navT}
        forceLight
      />

      <PlantDiagnosticView
        lang={lang}
        scans={loaderData.scans}
        parcels={loaderData.parcels}
        dbConfigured={loaderData.dbConfigured}
        whatsappPhone={loaderData.whatsappPhone}
        vapidPublicKey={loaderData.vapidPublicKey}
        initialContext={loaderData.initialContext}
      />
    </div>
  );
}
