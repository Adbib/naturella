import fs from "node:fs";
import path from "node:path";
import {
  LIVESTOCK_EVENT_TYPES,
  LIVESTOCK_SPECIES,
  type LivestockEventType,
  type LivestockSpecies,
} from "./livestock";
import {
  MOROCCO_REGION_IDS,
  resolveCanonicalRegionId,
  type MoroccanRegionId,
} from "./morocco-regions";
import {
  PlantDiagnosisError,
  type SupportedLang,
} from "./plant-diagnosis.server";

export const VALID_CROP_OPTIONS = [
  "olive",
  "almond",
  "cherry_apple",
  "citrus",
  "fig_pomegranate",
  "tomato_veg",
  "cereals",
] as const;

export const VALID_REGION_OPTIONS = MOROCCO_REGION_IDS;

export const VALID_ACTIVITY_TYPES = [
  "irrigation",
  "pruning",
  "fertilizing",
  "spray",
  "expense",
  "harvest",
] as const;

export type FarmCropType = (typeof VALID_CROP_OPTIONS)[number];
export type FarmRegionType = MoroccanRegionId;
export type FarmActivityType = (typeof VALID_ACTIVITY_TYPES)[number];

export interface ExistingParcelRef {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
}

export interface ExistingLivestockRef {
  id: string;
  name: string;
  species: string;
  count: number;
}

export interface ParsedParcelPayload {
  name: string;
  cropType: FarmCropType;
  region: FarmRegionType;
  locationName: string;
  areaHa: number | null;
  treeCount: number | null;
}

export interface ParsedActivityPayload {
  parcelId: string | null;
  parcelNameHint: string | null;
  type: FarmActivityType;
  title: string;
  costMad: number;
  revenueMad: number;
  date: string;
}

export interface ParsedLivestockPayload {
  name: string;
  species: LivestockSpecies;
  count: number;
  breed: string;
  region: FarmRegionType;
}

export interface ParsedLivestockEventPayload {
  groupId: string | null;
  groupNameHint: string | null;
  speciesHint: LivestockSpecies | null;
  type: LivestockEventType;
  title: string;
  headCountDelta: number;
  costMad: number;
  revenueMad: number;
  date: string;
  nextDueDate: string | null;
}

export type FarmVoiceCommand =
  | {
      kind: "add_parcel";
      transcript: string;
      spokenSummary: string;
      parcel: ParsedParcelPayload;
      activity: null;
      livestock?: null;
      livestockEvent?: null;
    }
  | {
      kind: "add_activity";
      transcript: string;
      spokenSummary: string;
      parcel: null;
      activity: ParsedActivityPayload;
      livestock?: null;
      livestockEvent?: null;
    }
  | {
      kind: "add_livestock";
      transcript: string;
      spokenSummary: string;
      parcel: null;
      activity: null;
      livestock: ParsedLivestockPayload;
      livestockEvent: null;
    }
  | {
      kind: "add_livestock_event";
      transcript: string;
      spokenSummary: string;
      parcel: null;
      activity: null;
      livestock: null;
      livestockEvent: ParsedLivestockEventPayload;
    }
  | {
      kind: "unknown";
      transcript: string;
      spokenSummary: string;
      parcel: null;
      activity: null;
      livestock?: null;
      livestockEvent?: null;
    };

export interface ParseFarmVoiceInput {
  lang: SupportedLang;
  audioBase64?: string;
  audioMimeType?: string;
  textCommand?: string;
  defaultRegion?: string | null;
  parcels: ExistingParcelRef[];
  livestockGroups?: ExistingLivestockRef[];
  todayIso: string;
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

export function normalizeCropType(value: unknown): FarmCropType {
  const raw = String(value || "").trim().toLowerCase();
  if ((VALID_CROP_OPTIONS as readonly string[]).includes(raw)) {
    return raw as FarmCropType;
  }
  if (/oliv|زيتون/.test(raw)) return "olive";
  if (/almond|amand|لوز/.test(raw)) return "almond";
  if (/cherr|apple|ceris|pomm|حب الملوك|تفاح|كرز/.test(raw)) return "cherry_apple";
  if (/citr|orang|agrum|ليمون|حوامض|برتقال/.test(raw)) return "citrus";
  if (/fig|pomegran|grenad|تين|كرموس|رمان/.test(raw)) return "fig_pomegranate";
  if (/tomat|veg|maraich|خضر|مطيشة|طماطم/.test(raw)) return "tomato_veg";
  if (/cereal|wheat|barley|blé|orge|قمح|شعير|حبوب/.test(raw)) return "cereals";
  return "olive";
}

export function normalizeRegionType(
  value: unknown,
  fallback?: string | null
): FarmRegionType {
  const raw = String(value || fallback || "marrakech_safi").trim();
  return resolveCanonicalRegionId(raw);
}

export function normalizeActivityType(value: unknown): FarmActivityType {
  const raw = String(value || "").trim().toLowerCase();
  if ((VALID_ACTIVITY_TYPES as readonly string[]).includes(raw)) {
    return raw as FarmActivityType;
  }
  if (/irrig|water|arros|سقي|ماء|كوت/.test(raw)) return "irrigation";
  if (/prun|taill|تقليم|زبير/.test(raw)) return "pruning";
  if (/fertil|compost|engrais|تسميد|غبار|ملح/.test(raw)) return "fertilizing";
  if (/spray|treat|trait|رش|دوا|معالج/.test(raw)) return "spray";
  if (/harvest|recolt|récolt|بيع|جني|محصول|مدخول|دخل|غلة/.test(raw)) return "harvest";
  return "expense";
}

function safePositiveNumber(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100) / 100;
}

function safeOptionalPositiveNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}

function safeOptionalPositiveInt(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n);
}

function normalizeIsoDate(value: unknown, fallbackIso: string): string {
  const raw = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const d = new Date(`${raw}T12:00:00Z`);
    if (!Number.isNaN(d.getTime())) return raw;
  }
  return fallbackIso;
}

function matchParcelId(
  rawParcelId: unknown,
  rawParcelName: unknown,
  parcels: ExistingParcelRef[]
): string | null {
  if (parcels.length === 0) return null;
  const idStr = String(rawParcelId || "").trim();
  if (idStr && parcels.some((p) => p.id === idStr)) {
    return idStr;
  }
  const nameHint = String(rawParcelName || "").trim().toLowerCase();
  if (nameHint) {
    const exact = parcels.find((p) => p.name.toLowerCase() === nameHint);
    if (exact) return exact.id;
    const partial = parcels.find(
      (p) =>
        p.name.toLowerCase().includes(nameHint) ||
        nameHint.includes(p.name.toLowerCase())
    );
    if (partial) return partial.id;
  }
  if (parcels.length === 1) {
    return parcels[0].id;
  }
  return null;
}

export function normalizeVoiceLivestockSpecies(
  value: unknown
): LivestockSpecies | null {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return null;
  if ((LIVESTOCK_SPECIES as readonly string[]).includes(raw)) {
    return raw as LivestockSpecies;
  }
  if (/sheep|lamb|ewe|ram|mouton|brebis|agneau|غنم|أغنام|نعج|خروف|خرفان|حولي|حوالى|كبش|صردي|تمحضيت/.test(raw)) {
    return "sheep";
  }
  if (/goat|kid|chèvre|chevre|bouc|ماعز|معيز|معزة|جدي|عتروس/.test(raw)) {
    return "goat";
  }
  if (/cow|cattle|calf|bull|vache|bovin|veau|taureau|بقر|أبقار|بقرة|عجل|ثور|هولشتاين/.test(raw)) {
    return "cow";
  }
  if (/poultry|chicken|hen|rooster|poulet|poule|volaille|دجاج|دواجن|فروج|فلوس|بيض/.test(raw)) {
    return "poultry";
  }
  if (/equine|horse|donkey|mule|cheval|âne|ane|mulet|خيل|حصان|عود|بغل|حمار|بهايم/.test(raw)) {
    return "equine";
  }
  if (/rabbit|lapin|أرنب|أرانب|قنية/.test(raw)) return "rabbit";
  if (/bee|hive|ruche|abeille|نحل|خلية|خلايا|صندوق|عسل/.test(raw)) return "beehive";
  return null;
}

export function normalizeVoiceLivestockEventType(
  value: unknown
): LivestockEventType {
  const raw = String(value || "").trim().toLowerCase();
  if ((LIVESTOCK_EVENT_TYPES as readonly string[]).includes(raw)) {
    return raw as LivestockEventType;
  }
  if (/feed|fodder|barley|hay|aliment|fourrage|orge|foin|علف|شعير|تبن|نخالة|فصة|ذرة|ماكلة/.test(raw)) {
    return "feed";
  }
  if (/purchas|buy|bought|achat|achet|شريت|شراء/.test(raw)) return "purchase";
  if (/vaccin|deworm|vermifug|تلقيح|لقاح|جلبة|تطعيم/.test(raw)) return "vaccination";
  if (/vet|medic|soin|vétérin|بيطري|طبيب|دوا|إبرة/.test(raw)) return "vet";
  if (/birth|born|newborn|naissance|تولد|ولادة|ولد|زادو/.test(raw)) return "birth";
  if (/milk|egg|honey|lait|oeuf|œuf|miel|حليب|لبن|بيض|عسل/.test(raw)) return "milk_eggs";
  if (/sale|sell|sold|vente|vendu|بعت|بيع/.test(raw)) return "sale";
  if (/death|dead|died|loss|mort|perte|مات|نفوق|خسارة/.test(raw)) return "death";
  return "other";
}

function matchLivestockGroupId(
  rawGroupId: unknown,
  rawGroupName: unknown,
  speciesHint: LivestockSpecies | null,
  groups: ExistingLivestockRef[]
): string | null {
  if (groups.length === 0) return null;
  const idStr = String(rawGroupId || "").trim();
  if (idStr && groups.some((g) => g.id === idStr)) {
    return idStr;
  }
  const nameHint = String(rawGroupName || "").trim().toLowerCase();
  if (nameHint) {
    const exact = groups.find((g) => g.name.toLowerCase() === nameHint);
    if (exact) return exact.id;
    const partial = groups.find(
      (g) =>
        g.name.toLowerCase().includes(nameHint) ||
        nameHint.includes(g.name.toLowerCase())
    );
    if (partial) return partial.id;
  }
  if (speciesHint) {
    const bySpecies = groups.find((g) => g.species === speciesHint);
    if (bySpecies) return bySpecies.id;
  }
  if (groups.length === 1) {
    return groups[0].id;
  }
  return null;
}

export function normalizeFarmVoiceResult(
  raw: Record<string, unknown>,
  input: {
    lang: SupportedLang;
    defaultRegion?: string | null;
    parcels: ExistingParcelRef[];
    livestockGroups?: ExistingLivestockRef[];
    todayIso: string;
    fallbackTranscript?: string;
  }
): FarmVoiceCommand {
  const transcript = String(
    raw.transcript || input.fallbackTranscript || ""
  )
    .trim()
    .slice(0, 300);
  const spokenSummary = String(raw.spokenSummary || "").trim().slice(0, 320);
  const intent = String(raw.intent || "unknown").trim().toLowerCase();

  if (intent === "add_parcel") {
    const p =
      raw.parcel && typeof raw.parcel === "object"
        ? (raw.parcel as Record<string, unknown>)
        : {};
    const cropType = normalizeCropType(p.cropType);
    const defaultName =
      input.lang === "ar"
        ? "قطعة جديدة"
        : input.lang === "fr"
          ? "Nouvelle parcelle"
          : "New parcel";
    const name = String(p.name || "").trim().slice(0, 80) || defaultName;
    const region = normalizeRegionType(p.region, input.defaultRegion);
    const locationName = String(p.locationName || "").trim().slice(0, 80);
    const areaHa = safeOptionalPositiveNumber(p.areaHa);
    const treeCount = safeOptionalPositiveInt(p.treeCount);

    const fallbackSummary =
      input.lang === "ar"
        ? `غادي نزيدو أرض جديدة سميتها ${name}${treeCount ? ` فيها ${treeCount} شجرة` : ""}${areaHa ? ` بمساحة ${areaHa} هكتار` : ""}. واش نسجلوها؟`
        : input.lang === "fr"
          ? `Je vais ajouter la parcelle ${name}${treeCount ? ` avec ${treeCount} arbres` : ""}${areaHa ? ` de ${areaHa} hectares` : ""}. Voulez-vous enregistrer ?`
          : `I will add a new parcel called ${name}${treeCount ? ` with ${treeCount} trees` : ""}${areaHa ? ` covering ${areaHa} hectares` : ""}. Save it?`;

    return {
      kind: "add_parcel",
      transcript,
      spokenSummary: spokenSummary || fallbackSummary,
      parcel: {
        name,
        cropType,
        region,
        locationName,
        areaHa,
        treeCount,
      },
      activity: null,
    };
  }

  if (intent === "add_activity") {
    const a =
      raw.activity && typeof raw.activity === "object"
        ? (raw.activity as Record<string, unknown>)
        : {};
    const type = normalizeActivityType(a.type);
    const parcelNameHint = a.parcelName
      ? String(a.parcelName).trim().slice(0, 80)
      : null;
    const parcelId = matchParcelId(a.parcelId, parcelNameHint, input.parcels);
    const costMad = safePositiveNumber(a.costMad);
    const revenueMad = safePositiveNumber(a.revenueMad);
    const date = normalizeIsoDate(a.date, input.todayIso);

    const defaultTitle =
      input.lang === "ar"
        ? type === "harvest"
          ? "محصول"
          : type === "irrigation"
            ? "سقي"
            : type === "pruning"
              ? "تقليم"
              : type === "fertilizing"
                ? "تسميد"
                : type === "spray"
                  ? "رش ومعالجة"
                  : "مصروف"
        : input.lang === "fr"
          ? type === "harvest"
            ? "Récolte"
            : type === "irrigation"
              ? "Irrigation"
              : type === "pruning"
                ? "Taille"
                : type === "fertilizing"
                  ? "Fertilisation"
                  : type === "spray"
                    ? "Traitement"
                    : "Dépense"
          : type === "harvest"
            ? "Harvest"
            : type === "irrigation"
              ? "Irrigation"
              : type === "pruning"
                ? "Pruning"
                : type === "fertilizing"
                  ? "Fertilizing"
                  : type === "spray"
                    ? "Treatment"
                    : "Expense";

    const title = String(a.title || "").trim().slice(0, 120) || defaultTitle;
    const matchedParcel = parcelId
      ? input.parcels.find((p) => p.id === parcelId)
      : null;

    const fallbackSummary =
      input.lang === "ar"
        ? `غادي نسجلو: ${title}${costMad > 0 ? `، مصروف ${costMad} درهم` : ""}${revenueMad > 0 ? `، مدخول ${revenueMad} درهم` : ""}${matchedParcel ? ` في ${matchedParcel.name}` : ""}. واش متأكد؟`
        : input.lang === "fr"
          ? `Je vais enregistrer : ${title}${costMad > 0 ? `, dépense de ${costMad} MAD` : ""}${revenueMad > 0 ? `, recette de ${revenueMad} MAD` : ""}${matchedParcel ? ` pour ${matchedParcel.name}` : ""}. Confirmer ?`
          : `I will log: ${title}${costMad > 0 ? `, cost ${costMad} MAD` : ""}${revenueMad > 0 ? `, revenue ${revenueMad} MAD` : ""}${matchedParcel ? ` for ${matchedParcel.name}` : ""}. Confirm?`;

    return {
      kind: "add_activity",
      transcript,
      spokenSummary: spokenSummary || fallbackSummary,
      parcel: null,
      activity: {
        parcelId,
        parcelNameHint,
        type,
        title,
        costMad,
        revenueMad,
        date,
      },
    };
  }

  if (intent === "add_livestock") {
    const l =
      raw.livestock && typeof raw.livestock === "object"
        ? (raw.livestock as Record<string, unknown>)
        : {};
    const species = normalizeVoiceLivestockSpecies(l.species) ?? "sheep";
    const count = Math.max(1, safeOptionalPositiveInt(l.count) ?? 1);
    const breed = String(l.breed || "").trim().slice(0, 60);
    const region = normalizeRegionType(l.region, input.defaultRegion);
    const defaultNames: Record<SupportedLang, Record<LivestockSpecies, string>> = {
      ar: {
        sheep: "قطيع الأغنام",
        goat: "قطيع الماعز",
        cow: "الأبقار",
        poultry: "الدواجن",
        equine: "الدواب",
        rabbit: "الأرانب",
        beehive: "خلايا النحل",
        other: "الحيوانات",
      },
      fr: {
        sheep: "Troupeau de moutons",
        goat: "Troupeau de chèvres",
        cow: "Bovins / Vaches",
        poultry: "Volailles",
        equine: "Équidés",
        rabbit: "Lapins",
        beehive: "Ruches",
        other: "Animaux",
      },
      en: {
        sheep: "Sheep flock",
        goat: "Goat herd",
        cow: "Cattle / Cows",
        poultry: "Poultry flock",
        equine: "Working animals",
        rabbit: "Rabbits",
        beehive: "Beehives",
        other: "Animals",
      },
    };
    const name =
      String(l.name || "").trim().slice(0, 80) ||
      defaultNames[input.lang][species];

    const fallbackSummary =
      input.lang === "ar"
        ? `غادي نزيدو ${count} في ${name}. واش نسجلوها؟`
        : input.lang === "fr"
          ? `Je vais ajouter ${count} dans ${name}. Enregistrer ?`
          : `I will add ${count} to ${name}. Save it?`;

    return {
      kind: "add_livestock",
      transcript,
      spokenSummary: spokenSummary || fallbackSummary,
      parcel: null,
      activity: null,
      livestock: {
        name,
        species,
        count,
        breed,
        region,
      },
      livestockEvent: null,
    };
  }

  if (intent === "add_livestock_event") {
    const e =
      raw.livestockEvent && typeof raw.livestockEvent === "object"
        ? (raw.livestockEvent as Record<string, unknown>)
        : {};
    const type = normalizeVoiceLivestockEventType(e.type);
    const speciesHint = normalizeVoiceLivestockSpecies(e.species);
    const groupNameHint = e.groupName
      ? String(e.groupName).trim().slice(0, 80)
      : null;
    const groups = input.livestockGroups ?? [];
    const groupId = matchLivestockGroupId(
      e.groupId,
      groupNameHint,
      speciesHint,
      groups
    );
    const costMad = safePositiveNumber(e.costMad);
    const revenueMad = safePositiveNumber(e.revenueMad);
    const rawDelta = Number(e.headCountDelta ?? 0);
    let headCountDelta = Number.isFinite(rawDelta) ? Math.round(rawDelta) : 0;
    if (headCountDelta > 0 && (type === "sale" || type === "death")) {
      headCountDelta = -headCountDelta;
    } else if (headCountDelta < 0 && (type === "birth" || type === "purchase")) {
      headCountDelta = Math.abs(headCountDelta);
    }

    const date = normalizeIsoDate(e.date, input.todayIso);
    const rawNextDue = String(e.nextDueDate || "").trim();
    const nextDueDate = /^\d{4}-\d{2}-\d{2}$/.test(rawNextDue)
      ? rawNextDue
      : null;

    const defaultTitles: Record<SupportedLang, Record<LivestockEventType, string>> = {
      ar: {
        feed: "شراء العلف",
        purchase: "شراء حيوانات",
        vet: "مصروف البيطري",
        vaccination: "تلقيح الماشية",
        birth: "ولادة جديدة",
        sale: "بيع حيوانات",
        milk_eggs: "مدخول حليب / بيض / عسل",
        death: "نفوق / خسارة",
        other: "عملية ماشية",
      },
      fr: {
        feed: "Achat aliment",
        purchase: "Achat d'animaux",
        vet: "Soin vétérinaire",
        vaccination: "Vaccination",
        birth: "Naissance",
        sale: "Vente d'animaux",
        milk_eggs: "Revenu lait / œufs / miel",
        death: "Perte",
        other: "Événement élevage",
      },
      en: {
        feed: "Feed purchase",
        purchase: "Animal purchase",
        vet: "Vet care",
        vaccination: "Vaccination",
        birth: "New birth",
        sale: "Animal sale",
        milk_eggs: "Milk / eggs / honey income",
        death: "Loss",
        other: "Livestock event",
      },
    };
    const title =
      String(e.title || "").trim().slice(0, 120) ||
      defaultTitles[input.lang][type];
    const matchedGroup = groupId ? groups.find((g) => g.id === groupId) : null;

    const fallbackSummary =
      input.lang === "ar"
        ? `غادي نسجلو للماشية: ${title}${costMad > 0 ? `، مصروف ${costMad} درهم` : ""}${revenueMad > 0 ? `، مدخول ${revenueMad} درهم` : ""}${headCountDelta !== 0 ? ` (${headCountDelta > 0 ? `+${headCountDelta}` : headCountDelta})` : ""}${matchedGroup ? ` في ${matchedGroup.name}` : ""}. واش متأكد؟`
        : input.lang === "fr"
          ? `Je vais enregistrer pour l'élevage : ${title}${costMad > 0 ? `, dépense ${costMad} MAD` : ""}${revenueMad > 0 ? `, recette ${revenueMad} MAD` : ""}${matchedGroup ? ` (${matchedGroup.name})` : ""}. Confirmer ?`
          : `I will log for livestock: ${title}${costMad > 0 ? `, cost ${costMad} MAD` : ""}${revenueMad > 0 ? `, revenue ${revenueMad} MAD` : ""}${matchedGroup ? ` (${matchedGroup.name})` : ""}. Confirm?`;

    return {
      kind: "add_livestock_event",
      transcript,
      spokenSummary: spokenSummary || fallbackSummary,
      parcel: null,
      activity: null,
      livestock: null,
      livestockEvent: {
        groupId,
        groupNameHint,
        speciesHint,
        type,
        title,
        headCountDelta,
        costMad,
        revenueMad,
        date,
        nextDueDate,
      },
    };
  }

  const fallbackUnknown =
    input.lang === "ar"
      ? "سمح لي، ما فهمتش مزيان. قول مثلا: خلصت 200 درهم في الدوا، ولا زيد أرض جديدة فيها 50 شجرة زيتون."
      : input.lang === "fr"
        ? "Désolé, je n'ai pas bien compris. Dites par exemple : j'ai dépensé 200 dirhams pour l'engrais, ou ajoute un verger de 50 oliviers."
        : "Sorry, I did not catch that. Try saying: I spent 200 dirhams on fertilizer, or add a new olive grove with 50 trees.";

  return {
    kind: "unknown",
    transcript,
    spokenSummary: spokenSummary || fallbackUnknown,
    parcel: null,
    activity: null,
  };
}

function buildFarmVoicePrompt(input: ParseFarmVoiceInput): string {
  const langDirective =
    input.lang === "ar"
      ? "Write `spokenSummary` in very simple, warm Moroccan Darija (Arabic script), 1 short sentence ending with a simple yes/no confirmation question when intent is add_parcel or add_activity."
      : input.lang === "fr"
        ? "Write `spokenSummary` in very simple, warm French, 1 short sentence ending with a simple confirmation question when intent is add_parcel or add_activity."
        : "Write `spokenSummary` in very simple, warm English, 1 short sentence ending with a simple confirmation question when intent is add_parcel or add_activity.";

  const parcelsList =
    input.parcels.length > 0
      ? input.parcels
          .map(
            (p) =>
              `- id: "${p.id}", name: "${p.name}", cropType: "${p.cropType}", region: "${p.region || ""}"`
          )
          .join("\n")
      : "None (farmer has no parcels yet)";

  const livestockList =
    input.livestockGroups && input.livestockGroups.length > 0
      ? input.livestockGroups
          .map(
            (g) =>
              `- id: "${g.id}", name: "${g.name}", species: "${g.species}", count: ${g.count}`
          )
          .join("\n")
      : "None (farmer has no animal groups yet)";

  return [
    "You are Naturella's voice-to-ledger parser for Moroccan farmers (many cannot read or write well).",
    input.audioBase64
      ? "Listen carefully to the farmer's voice message (Moroccan Darija, Arabic, Amazigh-mixed Darija, French, or English). Note Moroccan currency terms: 'درهم' / 'DH' / 'MAD' = dirhams; 'ريال' (Moroccan riyal) = divide by 20 to get MAD (e.g. 4000 riyal = 200 MAD); 'ألف فرانك' / 'مية درهم' etc. Convert carefully to MAD!"
      : `Read the farmer's command: "${input.textCommand || ""}".`,
    "Extract what they want to record into structured JSON.",
    `Today's date is ${input.todayIso}.`,
    `Default region is "${input.defaultRegion || "marrakech_safi"}".`,
    "Existing farmer parcels:",
    parcelsList,
    "Existing farmer livestock/animal groups:",
    livestockList,
    "",
    "Allowed intents:",
    '1. "add_parcel" — adding a new land, field, orchard, or plot.',
    "   Fields: parcel: { name, cropType, region, locationName, areaHa, treeCount }",
    `   cropType must be one of: ${VALID_CROP_OPTIONS.join(", ")}`,
    `   region must be one of: ${VALID_REGION_OPTIONS.join(", ")}`,
    '2. "add_activity" — adding a crop/land expense, labor cost, irrigation, pruning, fertilizing, spray/treatment, or harvest/sale.',
    "   Fields: activity: { parcelId, parcelName, type, title, costMad, revenueMad, date }",
    `   type must be one of: ${VALID_ACTIVITY_TYPES.join(", ")}`,
    "   - Match parcelId from the existing parcels list whenever possible; if there is only 1 parcel, pick it. If unclear, leave parcelId empty string.",
    "   - Put expenses/costs in `costMad` (positive number, 0 otherwise). Put harvest sales/income in `revenueMad` (positive number, 0 otherwise).",
    '3. "add_livestock" — adding a new herd, flock, animal group, or beehives (e.g. "زيد 15 نعجة صردي", "add 5 cows", "ajoute 20 poules").',
    "   Fields: livestock: { name, species, count, breed, region }",
    `   species must be one of: ${LIVESTOCK_SPECIES.join(", ")}`,
    '4. "add_livestock_event" — logging animal feed (علف/شعير/تبن), buying animals (شراء خروف/بقرة), selling animals (بيع خرفان/حولي), milk/eggs/honey income (حليب/بيض/عسل), vet care (بيطري), vaccination (تلقيح), births (تولدو), or death/loss (مات).',
    "   Fields: livestockEvent: { groupId, groupName, species, type, title, headCountDelta, costMad, revenueMad, date, nextDueDate }",
    `   type must be one of: ${LIVESTOCK_EVENT_TYPES.join(", ")}`,
    "   - Match groupId from existing livestock groups whenever possible (by name or species); if only 1 group exists, pick it.",
    "   - Use positive headCountDelta for births/purchases, negative for sales/deaths (0 if unchanged).",
    "   - Put feed/vet/purchase/vaccination costs in `costMad`. Put animal sales and milk/eggs/honey income in `revenueMad`.",
    '5. "unknown" — if the audio is empty, unrelated, or missing critical intent.',
    "",
    "Common rules:",
    "- `date` must be YYYY-MM-DD (resolve 'today', 'yesterday', 'البارح', 'اليوم', 'hier', etc.).",
    "- `title` should be a short natural description in the user's language.",
    "",
    langDirective,
    "Return ONLY valid JSON matching:",
    '{ "intent": "add_parcel" | "add_activity" | "add_livestock" | "add_livestock_event" | "unknown", "transcript": string, "spokenSummary": string, "parcel": { "name": string, "cropType": string, "region": string, "locationName": string, "areaHa": number | null, "treeCount": number | null } | null, "activity": { "parcelId": string | null, "parcelName": string | null, "type": string, "title": string, "costMad": number, "revenueMad": number, "date": string } | null, "livestock": { "name": string, "species": string, "count": number, "breed": string, "region": string } | null, "livestockEvent": { "groupId": string | null, "groupName": string | null, "species": string | null, "type": string, "title": string, "headCountDelta": number, "costMad": number, "revenueMad": number, "date": string, "nextDueDate": string | null } | null }',
  ].join("\n");
}

function extractJsonObject(rawText: string): Record<string, unknown> {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim()) as Record<string, unknown>;
    }
    const first = trimmed.indexOf("{");
    const last = trimmed.lastIndexOf("}");
    if (first !== -1 && last > first) {
      return JSON.parse(trimmed.slice(first, last + 1)) as Record<
        string,
        unknown
      >;
    }
    return {};
  }
}

async function callGeminiFarmVoice(params: {
  apiKey: string;
  model: string;
  prompt: string;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<Record<string, unknown>> {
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
        temperature: 0.1,
        maxOutputTokens: 600,
        ...(isGemma ? {} : { responseMimeType: "application/json" }),
      },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const err = new Error(
      `Gemini farm voice HTTP ${response.status}: ${text.slice(0, 200)}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini farm voice parser.");
  }

  return extractJsonObject(rawText);
}

export async function parseFarmVoiceCommand(
  input: ParseFarmVoiceInput
): Promise<FarmVoiceCommand> {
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

  const prompt = buildFarmVoicePrompt(input);
  const models = Array.from(
    new Set([geminiModel, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"])
  );

  let lastStatus: number | undefined;
  let lastError: unknown;

  for (const model of models) {
    try {
      const parsed = await callGeminiFarmVoice({
        apiKey: geminiKey,
        model,
        prompt,
        audioBase64: input.audioBase64,
        audioMimeType: input.audioMimeType,
      });
      return normalizeFarmVoiceResult(parsed, {
        lang: input.lang,
        defaultRegion: input.defaultRegion,
        parcels: input.parcels,
        livestockGroups: input.livestockGroups,
        todayIso: input.todayIso,
        fallbackTranscript: input.textCommand,
      });
    } catch (error) {
      lastError = error;
      lastStatus = (error as { status?: number })?.status;
      console.warn("Farm voice parser attempt failed:", error);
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
    lastError instanceof Error ? lastError.message : "Farm voice parser failed."
  );
}
