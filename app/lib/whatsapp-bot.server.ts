import { isDatabaseConfigured, prisma } from "./db.server";
import { normalizeMoroccanPhone } from "./farmer-session.server";
import {
  type ExistingParcelRef,
  type FarmVoiceCommand,
  parseFarmVoiceCommand,
} from "./farm-voice.server";
import {
  broadcastRegionalAlert,
  downloadWhatsAppMedia,
  logNotification,
  markWhatsAppMessageRead,
  sendWhatsAppMessage,
  type WhatsAppReplyButton,
} from "./notifications.server";
import { applyHeadCountDelta } from "./livestock";
import { getRegionalPestAlerts } from "./pest-alerts.server";
import {
  analyzePlantPhoto,
  answerPlantFollowUp,
  checkRateLimit,
  PlantDiagnosisError,
  type PlantDiagnosisResult,
  type SupportedLang,
} from "./plant-diagnosis.server";
import {
  answerFarmerVoiceOrText,
  type VoiceTurn,
} from "./voice-assistant.server";
import {
  getWeatherCompanionData,
  normalizeRegionId,
  type WeatherCompanionData,
} from "./weather-irrigation.server";

export interface InboundWhatsAppMessage {
  id?: string;
  from: string;
  type: string;
  text?: { body?: string };
  image?: { id?: string; mime_type?: string; caption?: string };
  audio?: { id?: string; mime_type?: string; voice?: boolean };
  voice?: { id?: string; mime_type?: string };
  interactive?: {
    type?: string;
    button_reply?: { id?: string; title?: string };
    list_reply?: { id?: string; title?: string };
  };
}

interface ConversationState {
  phone: string;
  lang: SupportedLang;
  lastDiagnosisId: string | null;
  lastDiagnosisAt: Date | null;
  pendingAction: FarmVoiceCommand | null;
  pendingAt: Date | null;
  recentTurns: VoiceTurn[];
}

interface FarmerProfile {
  id: string;
  phone: string;
  fullName: string;
  region: string | null;
}

const PENDING_TTL_MS = 15 * 60 * 1000;
const FOLLOWUP_DIAGNOSIS_TTL_MS = 60 * 60 * 1000;
const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
const MAX_RECENT_TURNS = 6;
const MAX_SEEN_IDS = 500;

const processedMessageIds = new Set<string>();
const memoryConversations = new Map<string, ConversationState>();

function rememberMessageId(id: string): boolean {
  if (processedMessageIds.has(id)) return false;
  if (processedMessageIds.size >= MAX_SEEN_IDS) {
    const oldest = processedMessageIds.values().next().value;
    if (oldest) processedMessageIds.delete(oldest);
  }
  processedMessageIds.add(id);
  return true;
}

export function normalizeImageMimeType(
  rawMime?: string | null
): "image/jpeg" | "image/png" | "image/webp" | null {
  const clean = (rawMime || "").split(";")[0].trim().toLowerCase();
  if (clean === "image/jpeg" || clean === "image/jpg") return "image/jpeg";
  if (clean === "image/png") return "image/png";
  if (clean === "image/webp") return "image/webp";
  return null;
}

export function normalizeAudioMimeType(rawMime?: string | null): string {
  const clean = (rawMime || "").split(";")[0].trim().toLowerCase();
  if (!clean) return "audio/ogg";
  if (clean === "audio/opus") return "audio/ogg";
  if (clean === "audio/x-m4a") return "audio/mp4";
  return clean;
}

export function detectWhatsAppLang(
  text: string,
  fallback: SupportedLang = "ar"
): SupportedLang {
  const trimmed = text.trim();
  if (!trimmed) return fallback;
  if (/[\u0600-\u06FF]/.test(trimmed)) return "ar";

  const lower = trimmed.toLowerCase();
  if (
    /[éèêëàâùûîïçô]/.test(lower) ||
    /\b(bonjour|salut|bonsoir|merci|meteo|météo|olivier|amandier|pommier|engrais|arrosage|parcelle|depense|dépense|recolte|récolte|aide|alerte|oui|non|ferme)\b/.test(
      lower
    )
  ) {
    return "fr";
  }
  if (
    /\b(hello|hi|help|menu|weather|farm|parcel|spent|bought|sold|harvest|olive|almond|tomato|yes|no|cancel|alert|agronomist)\b/.test(
      lower
    )
  ) {
    return "en";
  }
  return fallback;
}

export function isConfirmationText(text: string): boolean {
  const clean = text.trim().toLowerCase();
  return /^(confirm_ledger|oui|ok|okay|yes|y|d'accord|daccord|valider|confirmer|enregistrer|save|confirm|نعم|اه|آه|أه|واخا|موافق|سجل|تأكيد|اكيد|أكيد|تمام|اييه|إييه)$/.test(
    clean
  );
}

export function isCancelText(text: string): boolean {
  const clean = text.trim().toLowerCase();
  return /^(cancel_ledger|non|no|n|annuler|cancel|stop|لا|لأ|الغاء|إلغاء|بلاش|صافي|ماشي|خلي)$/.test(
    clean
  );
}

export function looksLikeLedgerCommand(text: string): boolean {
  const lower = text.trim().toLowerCase();
  if (!lower) return false;
  const hasAmount =
    /\d/.test(lower) &&
    /(درهم|د\.م|ريال|dh|mad|dhs|ha|hectar|هكتار|شجرة|شجرات|arbre|arbres|tree|trees|kg|كيلو)/.test(
      lower
    );
  const hasActionVerb =
    /(خلصت|شريت|بعت|صرفت|سقيت|رشيت|زيد|أضف|سجل|j'ai|depens|dépens|achete|achet|vendu|ajout|ajoute|enregistr|spent|bought|sold|log|add\s+(a\s+)?(parcel|plot|field|expense|activity)|irrigat|fertiliz)/.test(
      lower
    );
  return hasAmount || hasActionVerb;
}

export function formatDiagnosisWhatsAppMessage(
  result: PlantDiagnosisResult,
  lang: SupportedLang,
  origin: string
): string {
  const statusLabel: Record<SupportedLang, Record<string, string>> = {
    ar: {
      healthy: "✅ سليمة",
      attention: "⚠️ خاصها مراقبة",
      urgent: "🚨 حالة مستعجلة",
      uncertain: "❓ ما واضحاش مزيان",
    },
    fr: {
      healthy: "✅ Saine",
      attention: "⚠️ À surveiller",
      urgent: "🚨 Urgent",
      uncertain: "❓ Incertain",
    },
    en: {
      healthy: "✅ Healthy",
      attention: "⚠️ Needs attention",
      urgent: "🚨 Urgent",
      uncertain: "❓ Uncertain",
    },
  };

  const title = statusLabel[lang][result.healthStatus] || statusLabel[lang].uncertain;
  const lines: string[] = [];

  if (lang === "ar") {
    lines.push(`🌿 *تشخيص ناتوريلا — ${result.plantName}*`);
    lines.push(`الحالة: ${title}`);
    lines.push("");
    lines.push(result.darijaSummary || result.summary);
    if (result.possibleProblems.length > 0) {
      lines.push("");
      lines.push("*الأسباب المحتملة:*");
      for (const p of result.possibleProblems.slice(0, 2)) {
        lines.push(`• ${p.name}`);
      }
    }
    if (result.immediateSteps.length > 0) {
      lines.push("");
      lines.push("*أشنو دير دابا:*");
      for (const step of result.immediateSteps.slice(0, 3)) {
        lines.push(`• ${step}`);
      }
    }
    if (result.safetyWarning) {
      lines.push("");
      lines.push(`⚠️ ${result.safetyWarning}`);
    }
    lines.push("");
    lines.push(
      result.needsAgronomist
        ? "🧑‍🌾 تم توجيه هذه الحالة للمراجعة من طرف خبير فلاحي."
        : "يمكنك إرسال سؤال صوتي أو كتابي على هذه الصورة."
    );
    lines.push(`🔗 التفاصيل: ${origin}/diagnostic`);
  } else if (lang === "fr") {
    lines.push(`🌿 *Diagnostic Naturella — ${result.plantName}*`);
    lines.push(`État : ${title}`);
    lines.push("");
    lines.push(result.summary);
    if (result.possibleProblems.length > 0) {
      lines.push("");
      lines.push("*Causes possibles :*");
      for (const p of result.possibleProblems.slice(0, 2)) {
        lines.push(`• ${p.name}`);
      }
    }
    if (result.immediateSteps.length > 0) {
      lines.push("");
      lines.push("*Actions immédiates :*");
      for (const step of result.immediateSteps.slice(0, 3)) {
        lines.push(`• ${step}`);
      }
    }
    if (result.safetyWarning) {
      lines.push("");
      lines.push(`⚠️ ${result.safetyWarning}`);
    }
    lines.push("");
    lines.push(
      result.needsAgronomist
        ? "🧑‍🌾 Ce cas est signalé pour révision par un agronome."
        : "Posez une question vocale ou écrite pour aller plus loin."
    );
    lines.push(`🔗 Détails : ${origin}/diagnostic`);
  } else {
    lines.push(`🌿 *Naturella Diagnosis — ${result.plantName}*`);
    lines.push(`Status: ${title}`);
    lines.push("");
    lines.push(result.summary);
    if (result.possibleProblems.length > 0) {
      lines.push("");
      lines.push("*Possible causes:*");
      for (const p of result.possibleProblems.slice(0, 2)) {
        lines.push(`• ${p.name}`);
      }
    }
    if (result.immediateSteps.length > 0) {
      lines.push("");
      lines.push("*Immediate steps:*");
      for (const step of result.immediateSteps.slice(0, 3)) {
        lines.push(`• ${step}`);
      }
    }
    if (result.safetyWarning) {
      lines.push("");
      lines.push(`⚠️ ${result.safetyWarning}`);
    }
    lines.push("");
    lines.push(
      result.needsAgronomist
        ? "🧑‍🌾 Flagged for cooperative agronomist review."
        : "Reply with a voice note or text if you have follow-up questions."
    );
    lines.push(`🔗 Details: ${origin}/diagnostic`);
  }

  return lines.join("\n").slice(0, 3800);
}

export function formatLedgerConfirmationMessage(
  cmd: Exclude<FarmVoiceCommand, { kind: "unknown" }>,
  lang: SupportedLang
): string {
  const lines: string[] = [];
  if (cmd.kind === "add_parcel") {
    const p = cmd.parcel;
    if (lang === "ar") {
      lines.push("📋 *تأكيد إضافة أرض جديدة*");
      lines.push(`الاسم: ${p.name}`);
      lines.push(`الزراعة: ${p.cropType}`);
      if (p.treeCount) lines.push(`عدد الأشجار: ${p.treeCount}`);
      if (p.areaHa) lines.push(`المساحة: ${p.areaHa} هكتار`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    } else if (lang === "fr") {
      lines.push("📋 *Confirmer la nouvelle parcelle*");
      lines.push(`Nom : ${p.name}`);
      lines.push(`Culture : ${p.cropType}`);
      if (p.treeCount) lines.push(`Arbres : ${p.treeCount}`);
      if (p.areaHa) lines.push(`Surface : ${p.areaHa} ha`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    } else {
      lines.push("📋 *Confirm new parcel*");
      lines.push(`Name: ${p.name}`);
      lines.push(`Crop: ${p.cropType}`);
      if (p.treeCount) lines.push(`Trees: ${p.treeCount}`);
      if (p.areaHa) lines.push(`Area: ${p.areaHa} ha`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    }
  } else if (cmd.kind === "add_livestock") {
    const l = cmd.livestock;
    lines.push(
      lang === "ar"
        ? `🐑 *تأكيد إضافة حيوانات جديدة*\nالمجموعة: ${l.name}\nالعدد: ${l.count}\n\n${cmd.spokenSummary}`
        : lang === "fr"
          ? `🐑 *Confirmer l'ajout d'animaux*\nGroupe : ${l.name}\nEffectif : ${l.count}\n\n${cmd.spokenSummary}`
          : `🐑 *Confirm new livestock group*\nGroup: ${l.name}\nCount: ${l.count}\n\n${cmd.spokenSummary}`
    );
  } else if (cmd.kind === "add_livestock_event") {
    const ev = cmd.livestockEvent;
    lines.push(
      lang === "ar"
        ? `🐄 *تأكيد تسجيل عملية للماشية*\n${ev.title}${ev.costMad > 0 ? `\nالمصروف: ${ev.costMad} درهم` : ""}${ev.revenueMad > 0 ? `\nالمدخول: ${ev.revenueMad} درهم` : ""}\n\n${cmd.spokenSummary}`
        : lang === "fr"
          ? `🐄 *Confirmer l'opération élevage*\n${ev.title}${ev.costMad > 0 ? `\nDépense : ${ev.costMad} MAD` : ""}${ev.revenueMad > 0 ? `\nRecette : ${ev.revenueMad} MAD` : ""}\n\n${cmd.spokenSummary}`
          : `🐄 *Confirm livestock event*\n${ev.title}${ev.costMad > 0 ? `\nCost: ${ev.costMad} MAD` : ""}${ev.revenueMad > 0 ? `\nRevenue: ${ev.revenueMad} MAD` : ""}\n\n${cmd.spokenSummary}`
    );
  } else {
    const a = cmd.activity;
    if (lang === "ar") {
      lines.push("💰 *تأكيد تسجيل عملية في الحساب*");
      lines.push(`العملية: ${a.title}`);
      if (a.costMad > 0) lines.push(`المصروف: ${a.costMad} درهم`);
      if (a.revenueMad > 0) lines.push(`المدخول: ${a.revenueMad} درهم`);
      lines.push(`التاريخ: ${a.date}`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    } else if (lang === "fr") {
      lines.push("💰 *Confirmer l'enregistrement*");
      lines.push(`Opération : ${a.title}`);
      if (a.costMad > 0) lines.push(`Dépense : ${a.costMad} MAD`);
      if (a.revenueMad > 0) lines.push(`Recette : ${a.revenueMad} MAD`);
      lines.push(`Date : ${a.date}`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    } else {
      lines.push("💰 *Confirm ledger entry*");
      lines.push(`Activity: ${a.title}`);
      if (a.costMad > 0) lines.push(`Cost: ${a.costMad} MAD`);
      if (a.revenueMad > 0) lines.push(`Revenue: ${a.revenueMad} MAD`);
      lines.push(`Date: ${a.date}`);
      lines.push("");
      lines.push(cmd.spokenSummary);
    }
  }
  return lines.join("\n").slice(0, 1000);
}

export function formatWeatherWhatsAppMessage(
  weather: WeatherCompanionData,
  lang: SupportedLang,
  origin: string
): string {
  const alertMap: Record<SupportedLang, Record<string, string>> = {
    ar: {
      good_to_spray: "✅ الجو مناسب للرش",
      too_windy: "💨 ريح قوية — تأجيل الرش",
      rain_risk: "🌧️ كاينة الشتا — وقف السقي والرش",
      heat_stress: "☀️ حرارة مرتفعة — سقي صباح بكري أو العشية",
      frost_risk: "❄️ خطر الصقيع — احمي الشجيرات",
    },
    fr: {
      good_to_spray: "✅ Conditions favorables pour traiter",
      too_windy: "💨 Vent fort — reporter le traitement",
      rain_risk: "🌧️ Pluie prévue — suspendre irrigation et traitement",
      heat_stress: "☀️ Forte chaleur — irriguer tôt le matin ou le soir",
      frost_risk: "❄️ Risque de gel — protéger les jeunes pousses",
    },
    en: {
      good_to_spray: "✅ Good conditions to spray",
      too_windy: "💨 High wind — postpone spraying",
      rain_risk: "🌧️ Rain expected — pause irrigation & spraying",
      heat_stress: "☀️ Heat stress — irrigate early morning or dusk",
      frost_risk: "❄️ Frost risk — protect young shoots",
    },
  };

  const today = weather.daily[0];
  const irr = weather.irrigation;
  const alertText = alertMap[lang][weather.primaryAlert] || weather.primaryAlert;
  const unitLabel =
    lang === "ar"
      ? irr.unitType === "tree"
        ? "لتر/شجرة"
        : "لتر/م²"
      : irr.unitType === "tree"
        ? "L/arbre"
        : "L/m²";

  if (lang === "ar") {
    return [
      `🌤️ *طقس الفلاحة (${weather.regionId})*`,
      `الحرارة: ${Math.round(weather.current.temperature)}°م | الرطوبة: ${Math.round(weather.current.humidity)}% | الريح: ${Math.round(weather.current.windSpeed)} كم/س`,
      today ? `اليوم: ${Math.round(today.tempMin)}° إلى ${Math.round(today.tempMax)}°م | أمطار: ${today.rainMm.toFixed(1)} مم` : "",
      alertText,
      irr.skipDueToRain
        ? "💧 السقي: توقف اليوم بسبب المطر."
        : `💧 السقي المقترح: ${irr.adjustedAmountPerUnit} ${unitLabel} كل ${irr.intervalDays} أيام.`,
      `🔗 ${origin}/weather?region=${encodeURIComponent(weather.regionId)}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (lang === "fr") {
    return [
      `🌤️ *Météo agricole (${weather.regionId})*`,
      `Temp : ${Math.round(weather.current.temperature)}°C | Humidité : ${Math.round(weather.current.humidity)}% | Vent : ${Math.round(weather.current.windSpeed)} km/h`,
      today ? `Aujourd'hui : ${Math.round(today.tempMin)}° à ${Math.round(today.tempMax)}°C | Pluie : ${today.rainMm.toFixed(1)} mm` : "",
      alertText,
      irr.skipDueToRain
        ? "💧 Irrigation : suspendue aujourd'hui (pluie)."
        : `💧 Irrigation conseillée : ${irr.adjustedAmountPerUnit} ${unitLabel} tous les ${irr.intervalDays} j.`,
      `🔗 ${origin}/weather?region=${encodeURIComponent(weather.regionId)}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `🌤️ *Farm Weather (${weather.regionId})*`,
    `Temp: ${Math.round(weather.current.temperature)}°C | Humidity: ${Math.round(weather.current.humidity)}% | Wind: ${Math.round(weather.current.windSpeed)} km/h`,
    today ? `Today: ${Math.round(today.tempMin)}°–${Math.round(today.tempMax)}°C | Rain: ${today.rainMm.toFixed(1)} mm` : "",
    alertText,
    irr.skipDueToRain
      ? "💧 Irrigation: pause today due to rain."
      : `💧 Suggested drip: ${irr.adjustedAmountPerUnit} ${unitLabel} every ${irr.intervalDays} day(s).`,
    `🔗 ${origin}/weather?region=${encodeURIComponent(weather.regionId)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function getLedgerButtons(lang: SupportedLang): WhatsAppReplyButton[] {
  if (lang === "ar") {
    return [
      { id: "confirm_ledger", title: "✅ سجل" },
      { id: "cancel_ledger", title: "❌ إلغاء" },
    ];
  }
  if (lang === "fr") {
    return [
      { id: "confirm_ledger", title: "✅ Enregistrer" },
      { id: "cancel_ledger", title: "❌ Annuler" },
    ];
  }
  return [
    { id: "confirm_ledger", title: "✅ Save" },
    { id: "cancel_ledger", title: "❌ Cancel" },
  ];
}

function getDiagnosisButtons(lang: SupportedLang): WhatsAppReplyButton[] {
  if (lang === "ar") {
    return [
      { id: "escalate_agronomist", title: "🧑‍🌾 طلب خبير" },
      { id: "quick_weather", title: "🌤️ الطقس" },
    ];
  }
  if (lang === "fr") {
    return [
      { id: "escalate_agronomist", title: "🧑‍🌾 Agronome" },
      { id: "quick_weather", title: "🌤️ Météo" },
    ];
  }
  return [
    { id: "escalate_agronomist", title: "🧑‍🌾 Agronomist" },
    { id: "quick_weather", title: "🌤️ Weather" },
  ];
}

function getMenuMessage(lang: SupportedLang, origin: string): {
  body: string;
  buttons: WhatsAppReplyButton[];
} {
  if (lang === "ar") {
    return {
      body: [
        "🌿 *مرحباً بك في مساعد ناتوريلا الفلاحي*",
        "• صيفط *تصويرة* ديال النبتة ← تشخيص فوري بالذكاء الاصطناعي",
        "• صيفط *أوديو* (سؤال ولا مصروف) ← نصيحة ولا تسجيل فالحساب ديالك",
        "• كتب *الطقس* ولا *الإنذارات* ← معلومات فورية لمنطقتك",
        `🔗 ${origin}/diagnostic`,
      ].join("\n"),
      buttons: [
        { id: "quick_weather", title: "🌤️ الطقس" },
        { id: "quick_alerts", title: "🚨 الإنذارات" },
        { id: "quick_farm", title: "📒 الحساب" },
      ],
    };
  }
  if (lang === "fr") {
    return {
      body: [
        "🌿 *Bienvenue sur l'assistant Naturella*",
        "• Envoyez une *photo* de plante → diagnostic IA immédiat",
        "• Envoyez un *vocal* (question ou dépense) → conseil ou saisie dans votre carnet",
        "• Écrivez *météo* ou *alertes* → infos locales",
        `🔗 ${origin}/diagnostic`,
      ].join("\n"),
      buttons: [
        { id: "quick_weather", title: "🌤️ Météo" },
        { id: "quick_alerts", title: "🚨 Alertes" },
        { id: "quick_farm", title: "📒 Carnet" },
      ],
    };
  }
  return {
    body: [
      "🌿 *Welcome to Naturella's AI Farm Assistant*",
      "• Send a *plant photo* → instant AI diagnosis",
      "• Send a *voice note* (question or expense) → advice or log to your ledger",
      "• Text *weather* or *alerts* → local updates",
      `🔗 ${origin}/diagnostic`,
    ].join("\n"),
    buttons: [
      { id: "quick_weather", title: "🌤️ Weather" },
      { id: "quick_alerts", title: "🚨 Alerts" },
      { id: "quick_farm", title: "📒 Ledger" },
    ],
  };
}

async function loadConversation(phoneDigits: string): Promise<ConversationState> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.whatsAppConversation.findUnique({
        where: { phone: phoneDigits },
      });
      if (row) {
        let pendingAction: FarmVoiceCommand | null = null;
        if (row.pendingAction && row.pendingAt) {
          const age = Date.now() - row.pendingAt.getTime();
          if (age <= PENDING_TTL_MS) {
            try {
              pendingAction = JSON.parse(row.pendingAction) as FarmVoiceCommand;
            } catch {
              pendingAction = null;
            }
          }
        }
        let recentTurns: VoiceTurn[] = [];
        if (row.recentTurnsJson) {
          try {
            const parsed = JSON.parse(row.recentTurnsJson);
            if (Array.isArray(parsed)) recentTurns = parsed.slice(-MAX_RECENT_TURNS);
          } catch {
            recentTurns = [];
          }
        }
        const lang: SupportedLang =
          row.lang === "fr" || row.lang === "en" || row.lang === "ar"
            ? row.lang
            : "ar";
        return {
          phone: phoneDigits,
          lang,
          lastDiagnosisId: row.lastDiagnosisId,
          lastDiagnosisAt: row.lastDiagnosisAt,
          pendingAction,
          pendingAt: row.pendingAt,
          recentTurns,
        };
      }
    } catch {
      // Fallback to in-memory map if collection isn't pushed yet
    }
  }

  const mem = memoryConversations.get(phoneDigits);
  if (mem) {
    if (
      mem.pendingAction &&
      mem.pendingAt &&
      Date.now() - mem.pendingAt.getTime() > PENDING_TTL_MS
    ) {
      mem.pendingAction = null;
      mem.pendingAt = null;
    }
    return mem;
  }

  return {
    phone: phoneDigits,
    lang: "ar",
    lastDiagnosisId: null,
    lastDiagnosisAt: null,
    pendingAction: null,
    pendingAt: null,
    recentTurns: [],
  };
}

async function saveConversation(state: ConversationState): Promise<void> {
  const trimmedTurns = state.recentTurns.slice(-MAX_RECENT_TURNS);
  const next: ConversationState = { ...state, recentTurns: trimmedTurns };
  memoryConversations.set(state.phone, next);

  if (!isDatabaseConfigured()) return;
  try {
    await prisma.whatsAppConversation.upsert({
      where: { phone: state.phone },
      update: {
        lang: next.lang,
        lastDiagnosisId: next.lastDiagnosisId,
        lastDiagnosisAt: next.lastDiagnosisAt,
        pendingAction: next.pendingAction
          ? JSON.stringify(next.pendingAction)
          : null,
        pendingAt: next.pendingAt,
        recentTurnsJson: JSON.stringify(trimmedTurns),
      },
      create: {
        phone: state.phone,
        lang: next.lang,
        lastDiagnosisId: next.lastDiagnosisId,
        lastDiagnosisAt: next.lastDiagnosisAt,
        pendingAction: next.pendingAction
          ? JSON.stringify(next.pendingAction)
          : null,
        pendingAt: next.pendingAt,
        recentTurnsJson: JSON.stringify(trimmedTurns),
      },
    });
  } catch {
    // Already kept in memory map as graceful fallback
  }
}

async function findFarmerByWhatsAppPhone(
  phoneDigits: string
): Promise<{ farmer: FarmerProfile | null; parcels: ExistingParcelRef[] }> {
  if (!isDatabaseConfigured()) return { farmer: null, parcels: [] };

  const normalized = normalizeMoroccanPhone(phoneDigits);
  const candidates = Array.from(
    new Set([normalized, `+${phoneDigits}`, phoneDigits].filter(Boolean))
  ) as string[];

  try {
    const farmer = await prisma.farmerAccount.findFirst({
      where: { phone: { in: candidates } },
      select: { id: true, phone: true, fullName: true, region: true },
    });
    if (!farmer) return { farmer: null, parcels: [] };

    const parcels = await prisma.farmParcel.findMany({
      where: { farmerId: farmer.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, cropType: true, region: true },
    });
    return { farmer, parcels };
  } catch {
    return { farmer: null, parcels: [] };
  }
}

async function isDuplicateMessage(messageId?: string): Promise<boolean> {
  if (!messageId) return false;
  if (!rememberMessageId(messageId)) return true;

  if (!isDatabaseConfigured()) return false;
  try {
    const existing = await prisma.notificationLog.findFirst({
      where: {
        channel: "whatsapp",
        kind: "whatsapp_inbound",
        externalMessageId: messageId,
      },
      select: { id: true },
    });
    return existing !== null;
  } catch {
    return false;
  }
}

async function commitPendingLedgerAction(params: {
  state: ConversationState;
  farmer: FarmerProfile | null;
  parcels: ExistingParcelRef[];
  fromDigits: string;
  origin: string;
}): Promise<void> {
  const { state, farmer, parcels, fromDigits, origin } = params;
  const cmd = state.pendingAction;
  state.pendingAction = null;
  state.pendingAt = null;
  await saveConversation(state);

  if (!cmd || cmd.kind === "unknown") return;

  if (!farmer || !isDatabaseConfigured()) {
    const msg =
      state.lang === "ar"
        ? `باش تسجل الحساب، سجل الدخول برقمك أولاً هنا: ${origin}/farm`
        : state.lang === "fr"
          ? `Connectez-vous d'abord avec votre numéro ici : ${origin}/farm`
          : `Please sign in with your phone first here: ${origin}/farm`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: msg,
      kind: "whatsapp_ledger",
    });
    return;
  }

  if (cmd.kind === "add_parcel") {
    const created = await prisma.farmParcel.create({
      data: {
        farmerId: farmer.id,
        name: cmd.parcel.name,
        cropType: cmd.parcel.cropType,
        region: cmd.parcel.region,
        locationName: cmd.parcel.locationName || null,
        areaHa: cmd.parcel.areaHa,
        treeCount: cmd.parcel.treeCount,
      },
    });
    const reply =
      state.lang === "ar"
        ? `✅ تسجلات الأرض الجديدة *${created.name}* بنجاح!\n🔗 ${origin}/farm`
        : state.lang === "fr"
          ? `✅ Parcelle *${created.name}* enregistrée !\n🔗 ${origin}/farm`
          : `✅ Saved new parcel *${created.name}*!\n🔗 ${origin}/farm`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: reply,
      kind: "whatsapp_ledger",
      region: created.region,
    });
    return;
  }

  if (cmd.kind === "add_livestock") {
    const created = await prisma.livestockGroup.create({
      data: {
        farmerId: farmer.id,
        name: cmd.livestock.name,
        species: cmd.livestock.species,
        count: cmd.livestock.count,
        breed: cmd.livestock.breed || null,
        region: cmd.livestock.region,
      },
    });
    const reply =
      state.lang === "ar"
        ? `✅ تم حفظ *${created.name}* (${created.count}) بنجاح!\n🔗 ${origin}/farm`
        : state.lang === "fr"
          ? `✅ Groupe *${created.name}* (${created.count}) enregistré !\n🔗 ${origin}/farm`
          : `✅ Saved *${created.name}* (${created.count})!\n🔗 ${origin}/farm`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: reply,
      kind: "whatsapp_ledger",
      region: created.region,
    });
    return;
  }

  if (cmd.kind === "add_livestock_event") {
    const ev = cmd.livestockEvent;
    let targetGroupId = ev.groupId;
    let targetGroup = targetGroupId
      ? await prisma.livestockGroup.findFirst({
          where: { id: targetGroupId, farmerId: farmer.id },
          select: { id: true, count: true, name: true },
        })
      : null;
    if (!targetGroup) {
      targetGroup = await prisma.livestockGroup.findFirst({
        where: {
          farmerId: farmer.id,
          ...(ev.speciesHint ? { species: ev.speciesHint } : {}),
        },
        orderBy: { createdAt: "desc" },
        select: { id: true, count: true, name: true },
      });
    }
    if (!targetGroup) {
      const autoName =
        state.lang === "ar"
          ? "قطيعي"
          : state.lang === "fr"
            ? "Mon troupeau"
            : "My livestock";
      targetGroup = await prisma.livestockGroup.create({
        data: {
          farmerId: farmer.id,
          name: autoName,
          species: ev.speciesHint || "sheep",
          count: Math.max(0, ev.headCountDelta),
          region: farmer.region || "marrakech_safi",
        },
        select: { id: true, count: true, name: true },
      });
    }

    const evDate = new Date(`${ev.date}T12:00:00Z`);
    const nextDue = ev.nextDueDate ? new Date(`${ev.nextDueDate}T12:00:00Z`) : null;
    await prisma.livestockEvent.create({
      data: {
        groupId: targetGroup.id,
        farmerId: farmer.id,
        type: ev.type,
        title: ev.title,
        headCountDelta: ev.headCountDelta,
        costMad: ev.costMad,
        revenueMad: ev.revenueMad,
        date: Number.isNaN(evDate.getTime()) ? new Date() : evDate,
        nextDueDate: nextDue && !Number.isNaN(nextDue.getTime()) ? nextDue : null,
      },
    });
    if (ev.headCountDelta !== 0) {
      await prisma.livestockGroup.update({
        where: { id: targetGroup.id },
        data: { count: applyHeadCountDelta(targetGroup.count, ev.headCountDelta) },
      });
    }
    const reply =
      state.lang === "ar"
        ? `✅ تسجلات للماشية: *${ev.title}* (${targetGroup.name})\n🔗 ${origin}/farm`
        : state.lang === "fr"
          ? `✅ Enregistré pour l'élevage : *${ev.title}* (${targetGroup.name})\n🔗 ${origin}/farm`
          : `✅ Logged for livestock: *${ev.title}* (${targetGroup.name})\n🔗 ${origin}/farm`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: reply,
      kind: "whatsapp_ledger",
      region: farmer.region,
    });
    return;
  }

  let targetParcelId = cmd.activity.parcelId;
  if (!targetParcelId && parcels.length > 0) {
    targetParcelId = parcels[0].id;
  }

  if (!targetParcelId) {
    const createdParcel = await prisma.farmParcel.create({
      data: {
        farmerId: farmer.id,
        name:
          state.lang === "ar"
            ? "أرضي الرئيسية"
            : state.lang === "fr"
              ? "Ma parcelle principale"
              : "Main parcel",
        cropType: "olive",
        region: farmer.region || "atlas",
      },
    });
    targetParcelId = createdParcel.id;
  }

  const parsedDate = new Date(`${cmd.activity.date}T12:00:00Z`);
  await prisma.parcelActivity.create({
    data: {
      parcelId: targetParcelId,
      farmerId: farmer.id,
      type: cmd.activity.type,
      title: cmd.activity.title,
      costMad: cmd.activity.costMad,
      revenueMad: cmd.activity.revenueMad,
      date: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
    },
  });

  const amountText = [
    cmd.activity.costMad > 0
      ? state.lang === "ar"
        ? `مصروف ${cmd.activity.costMad} درهم`
        : `${cmd.activity.costMad} MAD cost`
      : "",
    cmd.activity.revenueMad > 0
      ? state.lang === "ar"
        ? `مدخول ${cmd.activity.revenueMad} درهم`
        : `${cmd.activity.revenueMad} MAD revenue`
      : "",
  ]
    .filter(Boolean)
    .join(" / ");

  const reply =
    state.lang === "ar"
      ? `✅ تسجلات العملية: *${cmd.activity.title}*${amountText ? ` (${amountText})` : ""}\n🔗 ${origin}/farm`
      : state.lang === "fr"
        ? `✅ Opération enregistrée : *${cmd.activity.title}*${amountText ? ` (${amountText})` : ""}\n🔗 ${origin}/farm`
        : `✅ Logged: *${cmd.activity.title}*${amountText ? ` (${amountText})` : ""}\n🔗 ${origin}/farm`;

  await sendWhatsAppMessage({
    toPhone: fromDigits,
    bodyText: reply,
    kind: "whatsapp_ledger",
    region: farmer.region,
  });
}

async function handleImageMessage(params: {
  msg: InboundWhatsAppMessage;
  fromDigits: string;
  state: ConversationState;
  farmer: FarmerProfile | null;
  parcels: ExistingParcelRef[];
  origin: string;
}): Promise<void> {
  const { msg, fromDigits, state, farmer, parcels, origin } = params;
  const mediaId = msg.image?.id;
  if (!mediaId) return;

  const caption = msg.image?.caption?.trim() || "";
  if (caption) {
    state.lang = detectWhatsAppLang(caption, state.lang);
  }

  const downloaded = await downloadWhatsAppMedia(mediaId, MAX_MEDIA_BYTES);
  if (!downloaded) {
    const errText =
      state.lang === "ar"
        ? "⚠️ ما قدرناش نحملو الصورة (خاصها تكون أقل من 4MB). عاود صيفطها من فضلك."
        : state.lang === "fr"
          ? "⚠️ Impossible de télécharger la photo (max 4 Mo). Veuillez réessayer."
          : "⚠️ Could not download the image (max 4 MB). Please resend it.";
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: errText,
      kind: "whatsapp_diagnosis",
    });
    return;
  }

  const mimeType =
    normalizeImageMimeType(downloaded.mimeType) ||
    normalizeImageMimeType(msg.image?.mime_type) ||
    "image/jpeg";

  const firstParcel = parcels[0];
  const region = farmer?.region || firstParcel?.region || undefined;
  const cropType = firstParcel?.cropType || undefined;

  let result: PlantDiagnosisResult;
  try {
    result = await analyzePlantPhoto({
      imageBase64: downloaded.base64,
      mimeType,
      lang: state.lang,
      cropType,
      region,
      farmerNote: caption || undefined,
    });
  } catch (error) {
    const isRateLimited =
      error instanceof PlantDiagnosisError && error.code === "rate_limited";
    const reply = isRateLimited
      ? state.lang === "ar"
        ? "⏳ الخدمة عامرة شوية دابا، عاود جرب بعد دقائق قليلة."
        : state.lang === "fr"
          ? "⏳ Quota temporairement atteint, réessayez dans quelques minutes."
          : "⏳ AI quota temporarily reached, please try again shortly."
      : state.lang === "ar"
        ? `⚠️ وقع مشكل فالتحليل. جرب مرة أخرى أو استعمل التطبيق: ${origin}/diagnostic`
        : state.lang === "fr"
          ? `⚠️ Erreur lors de l'analyse. Réessayez ou utilisez l'app : ${origin}/diagnostic`
          : `⚠️ Analysis failed. Please retry or use the app: ${origin}/diagnostic`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: reply,
      kind: "whatsapp_diagnosis",
    });
    return;
  }

  let savedScanId: string | null = null;
  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.plantDiagnosis.create({
        data: {
          lang: state.lang,
          cropType: cropType ?? null,
          plantPart: null,
          region: region ?? null,
          farmerNote: caption || null,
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
          clientIp: `wa:${fromDigits}`,
          deviceToken: `wa:${fromDigits}`,
          farmerId: farmer?.id ?? null,
          farmerPhone: farmer?.phone ?? normalizeMoroccanPhone(fromDigits),
          parcelId: firstParcel?.id ?? null,
          thumbnailDataUrl: null,
          imageDataUrl: `data:${mimeType};base64,${downloaded.base64}`,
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
    } catch (dbErr) {
      console.warn("Failed to persist WhatsApp diagnosis:", dbErr);
    }
  }

  state.lastDiagnosisId = savedScanId;
  state.lastDiagnosisAt = new Date();
  await saveConversation(state);

  const bodyText = formatDiagnosisWhatsAppMessage(result, state.lang, origin);
  await sendWhatsAppMessage({
    toPhone: fromDigits,
    bodyText,
    kind: "whatsapp_diagnosis",
    region: region ?? null,
    diagnosisId: savedScanId,
  });

  if (result.isPlant) {
    const followPrompt =
      state.lang === "ar"
        ? "واش بغيتي مساعدة إضافية؟"
        : state.lang === "fr"
          ? "Souhaitez-vous une action rapide ?"
          : "Need a quick follow-up?";
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: followPrompt,
      kind: "whatsapp_diagnosis",
      region: region ?? null,
      diagnosisId: savedScanId,
      buttons: getDiagnosisButtons(state.lang),
    });
  }
}

async function handleVoiceMessage(params: {
  msg: InboundWhatsAppMessage;
  fromDigits: string;
  state: ConversationState;
  farmer: FarmerProfile | null;
  parcels: ExistingParcelRef[];
  origin: string;
}): Promise<void> {
  const { msg, fromDigits, state, farmer, parcels, origin } = params;
  const mediaId = msg.audio?.id || msg.voice?.id;
  if (!mediaId) return;

  const downloaded = await downloadWhatsAppMedia(mediaId, MAX_MEDIA_BYTES);
  if (!downloaded) {
    const errText =
      state.lang === "ar"
        ? "⚠️ ما قدرناش نحملو الرسالة الصوتية. عاود صيفط أوديو أقصر من فضلك."
        : state.lang === "fr"
          ? "⚠️ Impossible de lire le vocal. Essayez avec un message plus court."
          : "⚠️ Could not download your voice note. Please try a shorter one.";
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: errText,
      kind: "whatsapp_voice",
    });
    return;
  }

  const audioMimeType = normalizeAudioMimeType(
    downloaded.mimeType || msg.audio?.mime_type || msg.voice?.mime_type
  );

  // 1. If linked farmer account exists, check if the voice note is a ledger command first
  if (farmer) {
    try {
      const livestockGroups = isDatabaseConfigured()
        ? await prisma.livestockGroup
            .findMany({
              where: { farmerId: farmer.id },
              orderBy: { createdAt: "desc" },
              select: { id: true, name: true, species: true, count: true },
            })
            .catch(() => [])
        : [];
      const voiceCmd = await parseFarmVoiceCommand({
        lang: state.lang,
        audioBase64: downloaded.base64,
        audioMimeType,
        defaultRegion: farmer.region,
        parcels,
        livestockGroups,
        todayIso: new Date().toISOString().slice(0, 10),
      });

      if (voiceCmd.kind !== "unknown") {
        state.pendingAction = voiceCmd;
        state.pendingAt = new Date();
        await saveConversation(state);

        await sendWhatsAppMessage({
          toPhone: fromDigits,
          bodyText: formatLedgerConfirmationMessage(voiceCmd, state.lang),
          kind: "whatsapp_ledger",
          region: farmer.region,
          buttons: getLedgerButtons(state.lang),
        });
        return;
      }

      // Not a ledger command → reuse transcript (if clear) or audio directly for agricultural advice
      const advisorRes = await answerFarmerVoiceOrText({
        lang: state.lang,
        audioBase64: voiceCmd.transcript ? undefined : downloaded.base64,
        audioMimeType: voiceCmd.transcript ? undefined : audioMimeType,
        textQuestion: voiceCmd.transcript || undefined,
        history: state.recentTurns,
      });

      const farmerTurnText = voiceCmd.transcript || advisorRes.transcript || "[voice]";
      state.recentTurns.push(
        { role: "farmer", text: farmerTurnText },
        { role: "advisor", text: advisorRes.answer }
      );
      await saveConversation(state);

      const header =
        state.lang === "ar"
          ? `🎙️ _"${farmerTurnText}"_\n\n`
          : `🎙️ _"${farmerTurnText}"_\n\n`;
      await sendWhatsAppMessage({
        toPhone: fromDigits,
        bodyText: `${farmerTurnText !== "[voice]" ? header : ""}${advisorRes.answer}`,
        kind: "whatsapp_voice",
        region: farmer.region,
      });
      return;
    } catch (error) {
      console.warn("WhatsApp linked voice command error, falling back to advisor:", error);
    }
  }

  // 2. Unlinked farmer (or fallback): answer directly as agricultural voice advisor
  try {
    const advisorRes = await answerFarmerVoiceOrText({
      lang: state.lang,
      audioBase64: downloaded.base64,
      audioMimeType,
      history: state.recentTurns,
    });

    const transcript = advisorRes.transcript || "";
    if (transcript) {
      state.recentTurns.push(
        { role: "farmer", text: transcript },
        { role: "advisor", text: advisorRes.answer }
      );
      await saveConversation(state);
    }

    const parts: string[] = [];
    if (transcript) parts.push(`🎙️ _"${transcript}"_`);
    parts.push(advisorRes.answer);

    if (!farmer && transcript && looksLikeLedgerCommand(transcript)) {
      parts.push(
        state.lang === "ar"
          ? `📒 لتسجيل المصاريف والأراضي بالصوت، افتح حسابك المجاني هنا: ${origin}/farm`
          : state.lang === "fr"
            ? `📒 Pour enregistrer vos dépenses par vocal, créez votre compte ici : ${origin}/farm`
            : `📒 To log expenses by voice, create your free account here: ${origin}/farm`
      );
    }

    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: parts.join("\n\n"),
      kind: "whatsapp_voice",
    });
  } catch (error) {
    console.warn("WhatsApp voice advisor error:", error);
    const reply =
      state.lang === "ar"
        ? `⚠️ ما قدرناش نجاوبو على الأوديو دابا. عاود جرب أو استعمل المساعد: ${origin}/assistant`
        : state.lang === "fr"
          ? `⚠️ Erreur lors du traitement du vocal. Réessayez ou utilisez l'app : ${origin}/assistant`
          : `⚠️ Could not process your voice note right now. Please retry or use: ${origin}/assistant`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: reply,
      kind: "whatsapp_voice",
    });
  }
}

async function handleTextOrButtonMessage(params: {
  rawText: string;
  fromDigits: string;
  state: ConversationState;
  farmer: FarmerProfile | null;
  parcels: ExistingParcelRef[];
  origin: string;
}): Promise<void> {
  const { rawText, fromDigits, state, farmer, parcels, origin } = params;
  const trimmed = rawText.trim();
  if (!trimmed) return;

  const isButtonId = [
    "confirm_ledger",
    "cancel_ledger",
    "escalate_agronomist",
    "quick_weather",
    "quick_alerts",
    "quick_farm",
  ].includes(trimmed);

  if (!isButtonId) {
    state.lang = detectWhatsAppLang(trimmed, state.lang);
  }

  // 1. Handle pending ledger confirmation first
  if (state.pendingAction) {
    if (isConfirmationText(trimmed)) {
      await commitPendingLedgerAction({
        state,
        farmer,
        parcels,
        fromDigits,
        origin,
      });
      return;
    }
    if (isCancelText(trimmed)) {
      state.pendingAction = null;
      state.pendingAt = null;
      await saveConversation(state);
      const cancelled =
        state.lang === "ar"
          ? "تم الإلغاء، ما تسجل والو."
          : state.lang === "fr"
            ? "Annulé, rien n'a été enregistré."
            : "Cancelled, nothing was saved.";
      await sendWhatsAppMessage({
        toPhone: fromDigits,
        bodyText: cancelled,
        kind: "whatsapp_ledger",
      });
      return;
    }
  }

  const lower = trimmed.toLowerCase();

  // 2. Quick menu / greeting
  if (
    /^(menu|help|start|bonjour|bonsoir|salut|salam|hi|hello|hey|سلام|مرحبا|مرحباً|مساعدة|البداية)$/.test(
      lower
    )
  ) {
    await saveConversation(state);
    const menu = getMenuMessage(state.lang, origin);
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: menu.body,
      kind: "whatsapp_inbound",
      buttons: menu.buttons,
    });
    return;
  }

  // 3. Agronomist escalation
  if (
    trimmed === "escalate_agronomist" ||
    /^(agronome|agronomist|expert|خبير|مهندس)/.test(lower)
  ) {
    if (isDatabaseConfigured() && state.lastDiagnosisId) {
      try {
        await prisma.plantDiagnosis.update({
          where: { id: state.lastDiagnosisId },
          data: { needsAgronomist: true },
        });
      } catch {
        // Ignore missing/invalid ID
      }
    }
    const msg =
      state.lang === "ar"
        ? `🧑‍🌾 تم إرسال التشخيص ديالك للخبير الفلاحي ديال التعاونية. غادي يجاوبك قريباً هنا!\n🔗 ${origin}/diagnostic`
        : state.lang === "fr"
          ? `🧑‍🌾 Votre diagnostic a été transmis à l'agronome de la coopérative. Réponse bientôt ici !\n🔗 ${origin}/diagnostic`
          : `🧑‍🌾 Your diagnosis has been escalated to our cooperative agronomist. We will reply here soon!\n🔗 ${origin}/diagnostic`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: msg,
      kind: "whatsapp_diagnosis",
      diagnosisId: state.lastDiagnosisId,
    });
    return;
  }

  // 4. Weather & irrigation
  if (
    trimmed === "quick_weather" ||
    /(meteo|météo|weather|طقس|شتا|حرارة|سقي|ميتيو)/.test(lower)
  ) {
    const regionId = normalizeRegionId(farmer?.region || parcels[0]?.region);
    const cropId = (parcels[0]?.cropType || "olive") as Parameters<
      typeof getWeatherCompanionData
    >[1];
    const weather = await getWeatherCompanionData(regionId, cropId);
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: formatWeatherWhatsAppMessage(weather, state.lang, origin),
      kind: "whatsapp_inbound",
      region: regionId,
    });
    return;
  }

  // 5. Regional pest alerts
  if (
    trimmed === "quick_alerts" ||
    /(alerte|alert|alerts|انذار|إنذار|امراض|أمراض|آفات|وباء)/.test(lower)
  ) {
    const region = farmer?.region || parcels[0]?.region || undefined;
    const alerts = await getRegionalPestAlerts(region);
    let body: string;
    if (alerts.length === 0) {
      body =
        state.lang === "ar"
          ? `✅ لا توجد إنذارات أمراض خطيرة حالياً في منطقتك.\n🔗 ${origin}/farm`
          : state.lang === "fr"
            ? `✅ Aucune alerte phytosanitaire majeure dans votre région actuellement.\n🔗 ${origin}/farm`
            : `✅ No major pest alerts reported in your region right now.\n🔗 ${origin}/farm`;
    } else {
      const lines = alerts.map(
        (a) => `• *${a.problemName}* (${a.cropName}) — ${a.region} (${a.reportCount})`
      );
      body =
        state.lang === "ar"
          ? `🚨 *آخر الإنذارات في منطقتك:*\n${lines.join("\n")}\n🔗 ${origin}/farm`
          : state.lang === "fr"
            ? `🚨 *Alertes récentes dans votre région :*\n${lines.join("\n")}\n🔗 ${origin}/farm`
            : `🚨 *Recent alerts in your region:*\n${lines.join("\n")}\n🔗 ${origin}/farm`;
    }
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: body,
      kind: "whatsapp_inbound",
      region: region ?? null,
    });
    return;
  }

  // 6. Farm ledger summary
  if (
    trimmed === "quick_farm" ||
    /(farm|parcel|parcelle|ledger|carnet|ضيعة|أرضي|حساب)/.test(lower)
  ) {
    if (!farmer || !isDatabaseConfigured()) {
      const body =
        state.lang === "ar"
          ? `📒 لتتبع أراضيك ومصاريفك بالصوت أو عبر واتساب، افتح حسابك برقم هاتفك هنا:\n${origin}/farm`
          : state.lang === "fr"
            ? `📒 Pour suivre vos parcelles et dépenses via WhatsApp, inscrivez-vous ici :\n${origin}/farm`
            : `📒 To track parcels and expenses via WhatsApp, sign up here:\n${origin}/farm`;
      await sendWhatsAppMessage({
        toPhone: fromDigits,
        bodyText: body,
        kind: "whatsapp_ledger",
      });
      return;
    }

    const activities = await prisma.parcelActivity.findMany({
      where: { farmerId: farmer.id },
      select: { costMad: true, revenueMad: true },
    });
    const totalCost = activities.reduce((sum, a) => sum + a.costMad, 0);
    const totalRev = activities.reduce((sum, a) => sum + a.revenueMad, 0);
    const net = totalRev - totalCost;
    const body =
      state.lang === "ar"
        ? `📒 *ملخص ضيعتك (${farmer.fullName})*\n• الأراضي: ${parcels.length}\n• المصاريف: ${totalCost.toFixed(0)} درهم\n• المداخيل: ${totalRev.toFixed(0)} درهم\n• الصافي: ${net.toFixed(0)} درهم\n🔗 ${origin}/farm`
        : state.lang === "fr"
          ? `📒 *Résumé de votre ferme (${farmer.fullName})*\n• Parcelles : ${parcels.length}\n• Dépenses : ${totalCost.toFixed(0)} MAD\n• Recettes : ${totalRev.toFixed(0)} MAD\n• Net : ${net.toFixed(0)} MAD\n🔗 ${origin}/farm`
          : `📒 *Farm Summary (${farmer.fullName})*\n• Parcels: ${parcels.length}\n• Costs: ${totalCost.toFixed(0)} MAD\n• Revenue: ${totalRev.toFixed(0)} MAD\n• Net: ${net.toFixed(0)} MAD\n🔗 ${origin}/farm`;
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: body,
      kind: "whatsapp_ledger",
      region: farmer.region,
    });
    return;
  }

  // 7. Text-based ledger command for linked farmers
  if (farmer && looksLikeLedgerCommand(trimmed)) {
    try {
      const livestockGroups = isDatabaseConfigured()
        ? await prisma.livestockGroup
            .findMany({
              where: { farmerId: farmer.id },
              orderBy: { createdAt: "desc" },
              select: { id: true, name: true, species: true, count: true },
            })
            .catch(() => [])
        : [];
      const cmd = await parseFarmVoiceCommand({
        lang: state.lang,
        textCommand: trimmed,
        defaultRegion: farmer.region,
        parcels,
        livestockGroups,
        todayIso: new Date().toISOString().slice(0, 10),
      });
      if (cmd.kind !== "unknown") {
        state.pendingAction = cmd;
        state.pendingAt = new Date();
        await saveConversation(state);
        await sendWhatsAppMessage({
          toPhone: fromDigits,
          bodyText: formatLedgerConfirmationMessage(cmd, state.lang),
          kind: "whatsapp_ledger",
          region: farmer.region,
          buttons: getLedgerButtons(state.lang),
        });
        return;
      }
    } catch {
      // Fall through to general AI Q&A
    }
  }

  // 8. Follow-up question on a recent diagnosis (within 60 min)
  if (
    isDatabaseConfigured() &&
    state.lastDiagnosisId &&
    state.lastDiagnosisAt &&
    Date.now() - state.lastDiagnosisAt.getTime() <= FOLLOWUP_DIAGNOSIS_TTL_MS
  ) {
    try {
      const scan = await prisma.plantDiagnosis.findUnique({
        where: { id: state.lastDiagnosisId },
      });
      if (scan) {
        const follow = await answerPlantFollowUp({
          lang: state.lang,
          question: trimmed,
          plantName: scan.plantName,
          healthStatus: scan.healthStatus,
          summary: scan.summary,
          darijaSummary: scan.darijaSummary ?? undefined,
          cropType: scan.cropType,
          region: scan.region,
          possibleProblems: scan.possibleProblems.map((p) => ({
            name: p.name,
            category: p.category as
              | "disease"
              | "pest"
              | "nutrient"
              | "water_stress"
              | "weather"
              | "other",
            likelihood: p.likelihood as "high" | "medium" | "low",
            explanation: p.explanation,
          })),
          immediateSteps: scan.immediateSteps,
          previousFollowUps: scan.followUps.map((f) => ({
            question: f.question,
            answer: f.answer,
          })),
        });

        await prisma.plantDiagnosis.update({
          where: { id: scan.id },
          data: {
            followUps: {
              push: {
                question: trimmed,
                answer: follow.answer,
                createdAt: new Date(),
              },
            },
          },
        });

        await sendWhatsAppMessage({
          toPhone: fromDigits,
          bodyText: follow.answer,
          kind: "whatsapp_diagnosis",
          region: scan.region,
          diagnosisId: scan.id,
        });
        return;
      }
    } catch {
      // Fall through to general advisor
    }
  }

  // 9. General agricultural AI advisor
  try {
    const advisorRes = await answerFarmerVoiceOrText({
      lang: state.lang,
      textQuestion: trimmed,
      history: state.recentTurns,
    });
    state.recentTurns.push(
      { role: "farmer", text: trimmed },
      { role: "advisor", text: advisorRes.answer }
    );
    await saveConversation(state);

    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: advisorRes.answer,
      kind: "whatsapp_voice",
      region: farmer?.region ?? null,
    });
  } catch {
    const menu = getMenuMessage(state.lang, origin);
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText: menu.body,
      kind: "whatsapp_inbound",
      buttons: menu.buttons,
    });
  }
}

export async function handleInboundWhatsAppMessage(
  msg: InboundWhatsAppMessage,
  origin: string
): Promise<{ handled: boolean; skippedDuplicate?: boolean; rateLimited?: boolean }> {
  const fromDigits = msg.from.replace(/\D/g, "");
  if (fromDigits.length < 8) return { handled: false };

  if (await isDuplicateMessage(msg.id)) {
    return { handled: false, skippedDuplicate: true };
  }

  const rawText =
    msg.text?.body?.trim() ||
    msg.interactive?.button_reply?.id?.trim() ||
    msg.interactive?.list_reply?.id?.trim() ||
    msg.image?.caption?.trim() ||
    "";

  await logNotification({
    channel: "whatsapp",
    kind: "whatsapp_inbound",
    recipient: fromDigits,
    status: "received",
    externalMessageId: msg.id ?? null,
    errorMessage: rawText
      ? `[${msg.type}] ${rawText.slice(0, 180)}`
      : `[${msg.type}]`,
  });

  if (msg.id) {
    void markWhatsAppMessageRead(msg.id);
  }

  if (!checkRateLimit(`wa:${fromDigits}`)) {
    const state = await loadConversation(fromDigits);
    await sendWhatsAppMessage({
      toPhone: fromDigits,
      bodyText:
        state.lang === "ar"
          ? "⏳ صيفطتي بزاف ديال الرسائل فواحد الوقت قصير. تسنى شوية وعاود جرب."
          : state.lang === "fr"
            ? "⏳ Trop de messages en peu de temps. Merci de patienter quelques minutes."
            : "⏳ Too many messages in a short time. Please wait a few minutes.",
      kind: "whatsapp_inbound",
    });
    return { handled: false, rateLimited: true };
  }

  const [state, { farmer, parcels }] = await Promise.all([
    loadConversation(fromDigits),
    findFarmerByWhatsAppPhone(fromDigits),
  ]);

  if (msg.type === "image" && msg.image?.id) {
    await handleImageMessage({ msg, fromDigits, state, farmer, parcels, origin });
    return { handled: true };
  }

  if (
    (msg.type === "audio" || msg.type === "voice") &&
    (msg.audio?.id || msg.voice?.id)
  ) {
    await handleVoiceMessage({ msg, fromDigits, state, farmer, parcels, origin });
    return { handled: true };
  }

  if (msg.type === "interactive") {
    const replyId =
      msg.interactive?.button_reply?.id ||
      msg.interactive?.list_reply?.id ||
      msg.interactive?.button_reply?.title ||
      "";
    await handleTextOrButtonMessage({
      rawText: replyId,
      fromDigits,
      state,
      farmer,
      parcels,
      origin,
    });
    return { handled: true };
  }

  if (msg.type === "text" && msg.text?.body) {
    await handleTextOrButtonMessage({
      rawText: msg.text.body,
      fromDigits,
      state,
      farmer,
      parcels,
      origin,
    });
    return { handled: true };
  }

  const menu = getMenuMessage(state.lang, origin);
  await sendWhatsAppMessage({
    toPhone: fromDigits,
    bodyText: menu.body,
    kind: "whatsapp_inbound",
    buttons: menu.buttons,
  });
  return { handled: true };
}
