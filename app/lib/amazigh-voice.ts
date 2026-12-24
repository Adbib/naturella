import type { Language } from "../i18n/translations";

export const VOICE_DIALECTS = [
  "auto",
  "darija",
  "tashelhit",
  "tamazight",
  "fr",
  "en",
] as const;

export type VoiceDialect = (typeof VOICE_DIALECTS)[number];

export const VOICE_DIALECT_STORAGE_KEY = "naturella_voice_dialect";

export function normalizeVoiceDialect(raw?: unknown): VoiceDialect {
  const val = String(raw || "").trim().toLowerCase();
  if ((VOICE_DIALECTS as readonly string[]).includes(val)) {
    return val as VoiceDialect;
  }
  if (/tashel|tachel|chelh|chilh|شلح|تشلحيت|تاشلحيت|سوس/.test(val)) {
    return "tashelhit";
  }
  if (/tamazigh|amazigh|berber|تمازيغت|أمازيغ/.test(val)) {
    return "tamazight";
  }
  if (/darija|دارجة|الدارجة|عربية|arabic|\bar\b/.test(val)) return "darija";
  if (/fran|french|\bfr\b/.test(val)) return "fr";
  if (/eng|\ben\b/.test(val)) return "en";
  return "auto";
}

export function isAmazighDialect(dialect?: VoiceDialect | null): boolean {
  return dialect === "tashelhit" || dialect === "tamazight";
}

/**
 * Resolves the best TTS language code for reading the AI reply aloud.
 * Amazigh replies are written in Arabic script for maximum rural readability
 * and smooth Moroccan Arabic speech synthesis fallback.
 */
export function getSpeechLangForDialect(
  dialect: VoiceDialect,
  fallbackLang: Language
): Language {
  if (dialect === "tashelhit" || dialect === "tamazight" || dialect === "darija") {
    return "ar";
  }
  if (dialect === "fr") return "fr";
  if (dialect === "en") return "en";
  return fallbackLang;
}

/**
 * Detects explicit Amazigh (Tashelhit / Tamazight) language cues in text or
 * Tifinagh script, returning the matched dialect or null.
 */
export function detectAmazighDialectFromText(
  text: string
): "tashelhit" | "tamazight" | null {
  const raw = text.trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  if (/tashelhit|tachelhit|chelha|تشلحيت|تاشلحيت|شلحية|ⵜⴰⵛⵍⵃⵉⵜ/.test(lower)) {
    return "tashelhit";
  }
  if (/tamazight|amazigh|تمازيغت|الأمازيغية|امازيغية|ⵜⴰⵎⴰⵣⵉⵖⵜ/.test(lower)) {
    return "tamazight";
  }
  // Tifinagh script range
  if (/[\u2D30-\u2D7F]/.test(raw)) {
    return "tashelhit";
  }
  // Common Moroccan Tashelhit / Tamazight greetings & agricultural terms
  if (
    /\b(azul|tanmirt|manzak|manzakn|manzakin|labas dar|imik|izmar|tixsi|tafunast|tafounast|taghat|akafay|tammnt|azitoun)\b/.test(
      lower
    ) ||
    /(أزول|ازول|تانميرت|مانزاك|تيكسي|تافوناست|إزمر|أكافاي|تامنّت|تاغاط|إميك)/.test(
      raw
    )
  ) {
    return "tashelhit";
  }

  return null;
}

/**
 * Builds targeted Gemini prompt instructions for Moroccan Amazigh
 * (Tashelhit for High Atlas/Ouirgane/Souss, Tamazight for Middle Atlas/SE).
 */
export function buildAmazighPromptDirective(
  dialect: VoiceDialect,
  purpose: "advisor" | "ledger" | "diagnosis"
): string | null {
  if (!isAmazighDialect(dialect)) return null;

  const variantName =
    dialect === "tashelhit"
      ? "Moroccan Tashelhit (تشلحيت / ⵜⴰⵛⵍⵃⵉⵜ — High Atlas, Ouirgane, Al Haouz, Taroudant, Souss)"
      : "Moroccan Central Atlas Tamazight (تمازيغت / ⵜⴰⵎⴰⵣⵉⵖⵜ — Middle Atlas, Khenifra, Azilal, Ifrane, Draa-Tafilalet)";

  const vocabBlock =
    "Key Moroccan Amazigh farming vocabulary you should understand effortlessly: " +
    "aman (أمان = water), akal (أكال = soil/land), azitoun / zzit (زيتون = olive), alluz (أللوز = almond), " +
    "tighaltin (تيغلتين = figs), adil (أضيل = grapes), igran / iger (إكران = field/parcel), " +
    "izmar (إزمر = sheep/lamb), tixsi (تيكسي = ewe), tafunast (تافوناست = cow), taghat (تاغاط = goat), " +
    "tfullust (تافولوست = chicken/poultry), tammnt (تامنّت = honey/beehive), akafay (أكافاي = milk), " +
    "timzin (تيمزين = barley/feed), irg / irgazen (workers), riyal (ريال = MAD × 20, divide by 20 for MAD!).";

  if (purpose === "ledger") {
    return [
      `The farmer may speak in ${variantName}, or Amazigh mixed with Moroccan Darija/French.`,
      vocabBlock,
      "Write `spokenSummary` in warm, simple " +
        (dialect === "tashelhit" ? "Tashelhit" : "Tamazight") +
        " using easy Arabic script (NO Tifinagh in `spokenSummary` so voice playback reads it clearly!), 1 short sentence ending with a simple yes/no confirmation question (e.g. واش أتسجل؟ / واش تسجلت؟).",
    ].join("\n");
  }

  if (purpose === "diagnosis") {
    return [
      `Fill \`darijaSummary\` in warm, very simple ${variantName} written in easy-to-read Arabic script (NO Tifinagh in \`darijaSummary\` so audio playback reads smoothly!), 2-3 short sentences explaining what is happening and what to do first.`,
      vocabBlock,
    ].join("\n");
  }

  return [
    `The farmer prefers ${variantName}. Listen carefully to Amazigh, Darija, Arabic, or French audio.`,
    vocabBlock,
    `Reply in warm, very simple ${dialect === "tashelhit" ? "Tashelhit" : "Tamazight"} written in easy Arabic script (2 to 4 short sentences, NO Tifinagh inside the spoken answer so Moroccan Arabic audio playback sounds clear). If a technical term has no common Amazigh word (like ONCA or drip irrigation), keep it natural as Atlas farmers say it.`,
  ].join("\n");
}

export interface DialectSelectorOption {
  id: VoiceDialect;
  label: Record<Language, string>;
  nativeTag: string;
}

export const VOICE_DIALECT_OPTIONS: DialectSelectorOption[] = [
  {
    id: "darija",
    label: { ar: "الدارجة", fr: "Darija", en: "Darija" },
    nativeTag: "الدارجة المغربية",
  },
  {
    id: "tashelhit",
    label: { ar: "تشلحيت", fr: "Tashelhit", en: "Tashelhit" },
    nativeTag: "ⵜⴰⵛⵍⵃⵉⵜ",
  },
  {
    id: "tamazight",
    label: { ar: "تمازيغت", fr: "Tamazight", en: "Tamazight" },
    nativeTag: "ⵜⴰⵎⴰⵣⵉⵖⵜ",
  },
  {
    id: "fr",
    label: { ar: "Français", fr: "Français", en: "French" },
    nativeTag: "FR",
  },
  {
    id: "en",
    label: { ar: "English", fr: "Anglais", en: "English" },
    nativeTag: "EN",
  },
];

export const AMAZIGH_UI_COPY: Record<
  Language,
  {
    dialectLabel: string;
    activeHintTashelhit: string;
    activeHintTamazight: string;
    ttsNote: string;
    assistantExamples: Record<"tashelhit" | "tamazight", string[]>;
    farmExamples: Record<"tashelhit" | "tamazight", string[]>;
  }
> = {
  ar: {
    dialectLabel: "لغة الكلام والصوت:",
    activeHintTashelhit:
      "وضع تشلحيت (الأطلس الكبير / أوريكان / سوس) مفعّل — هضر بتشلحيت ولا مخلطة بالدارجة!",
    activeHintTamazight:
      "وضع تمازيغت (الأطلس المتوسط / درعة تافيلالت) مفعّل — هضر بتمازيغت ولا مخلطة بالدارجة!",
    ttsNote: "كتكتب الإجابة بالحروف العربية باش تسهل القراءة والاستماع بالصوت.",
    assistantExamples: {
      tashelhit: [
        "أزول، مانوقت غادي نسقي الزيتون؟",
        "إوراقن ن أللوز أران كيسفورن، ما سكراغ؟",
      ],
      tamazight: [
        "أزول، ماتا تافات ن سقي ن الزيتون؟",
        "مانيك غا سكراغ إي توت ن تافوناست؟",
      ],
    },
    farmExamples: {
      tashelhit: [
        "سغيغ تيمزين س 300 درهم إي وولي",
        "زديغ 10 تيكسيين غ الضيعة",
      ],
      tamazight: [
        "سغيغ العلف س 400 درهم إي إزمارن",
        "زنزيغ 2 إزمارن س 3000 درهم",
      ],
    },
  },
  fr: {
    dialectLabel: "Langue vocale :",
    activeHintTashelhit:
      "Mode Tashelhit (Haut Atlas / Ouirgane / Souss) activé — parlez en Tashelhit ou mixé avec la Darija !",
    activeHintTamazight:
      "Mode Tamazight (Moyen Atlas / Drâa-Tafilalet) activé — parlez en Tamazight ou mixé avec la Darija !",
    ttsNote:
      "Les réponses sont écrites en script arabe simple pour faciliter la lecture et l'écoute audio.",
    assistantExamples: {
      tashelhit: [
        "Azul, manwaqt ad ssigigh azitoun?",
        "Ifrrawn n alluz ran isfuren, ma skragh?",
      ],
      tamazight: [
        "Azul, melmi gha ssigigh azitoun?",
        "Manik gha dawigh tixsi?",
      ],
    },
    farmExamples: {
      tashelhit: [
        "Sghigh timzin s 300 dirham i ulli",
        "Zaydigh 10 tixsiyin",
      ],
      tamazight: [
        "Sghigh l3elf s 400 dirham i izmar",
        "Zenzigh 2 izmar s 3000 dirham",
      ],
    },
  },
  en: {
    dialectLabel: "Spoken voice language:",
    activeHintTashelhit:
      "Tashelhit mode (High Atlas / Ouirgane / Souss) active — speak in Tashelhit or mixed with Darija!",
    activeHintTamazight:
      "Tamazight mode (Middle Atlas / Draa-Tafilalet) active — speak in Tamazight or mixed with Darija!",
    ttsNote:
      "Replies are rendered in simple Arabic script so farmers can read and play them aloud easily.",
    assistantExamples: {
      tashelhit: [
        "Azul, manwaqt ad ssigigh azitoun?",
        "Ifrrawn n alluz ran isfuren, ma skragh?",
      ],
      tamazight: [
        "Azul, melmi gha ssigigh azitoun?",
        "Manik gha dawigh tixsi?",
      ],
    },
    farmExamples: {
      tashelhit: [
        "Sghigh timzin s 300 dirham i ulli",
        "Zaydigh 10 tixsiyin",
      ],
      tamazight: [
        "Sghigh l3elf s 400 dirham i izmar",
        "Zenzigh 2 izmar s 3000 dirham",
      ],
    },
  },
};
