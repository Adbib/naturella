import type { Language } from "./translations";

export type SeasonId = "winter" | "spring" | "summer" | "autumn";

export interface CalendarCardItem {
  id: string;
  season: SeasonId;
  months: string;
  crop: string;
  title: string;
  summary: string;
  tasks: string[];
  beeSafeNote?: string;
}

export interface CalendarCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  goToDiagnostic: string;
  goToWeather: string;
  listen: string;
  stopListening: string;
  allSeasons: string;
  seasons: Record<SeasonId, string>;
  beeSafeLabel: string;
  items: CalendarCardItem[];
}

export const calendarCopy: Record<Language, CalendarCopy> = {
  ar: {
    meta: {
      title: "التقويم الفلاحي المغربي والإرشاد الصوتي — ناتوريلا",
      description:
        "تقويم موسمي للأشجار والمحاصيل المغربية (الزيتون، اللوز، حب الملوك، الحوامض، الخضروات) مع قراءة صوتية بالدارجة والعربية.",
    },
    eyebrow: "التقويم الفلاحي • دليل صوتي",
    headline: "برنامج الأشغال الموسمية في الضيعة المغربية",
    subtitle:
      "اعرف أشمن أشغال خاصك دير فكل فصل في المغرب: الزبير، التسميد، حماية النحل وقت الإزهار، والسقي بالتنقيط — مع زر الاستماع الصوتي.",
    backHome: "العودة للرئيسية",
    goToDiagnostic: "فحص النبات بالكاميرا",
    goToWeather: "الطقس والسقي",
    listen: "استمع للتوجيه",
    stopListening: "إيقاف الصوت",
    allSeasons: "كل الفصول",
    seasons: {
      winter: "الشتاء (دجنبر - فبراير)",
      spring: "الربيع (مارس - ماي)",
      summer: "الصيف (يونيو - غشت)",
      autumn: "الخريف (شتنبر - نونبر)",
    },
    beeSafeLabel: "تنبيه حماية النحل",
    items: [
      {
        id: "winter-pruning",
        season: "winter",
        months: "دجنبر — فبراير",
        crop: "الزيتون واللوز وحب الملوك",
        title: "الزبير الشتوي (التقليم) وتنظيف البستان",
        summary:
          "فصل الشتاء هو الوقت المناسب لتقليم الأغصان اليابسة والمصابة باش يدخل الضو والهوا لوسط الشجرة ونقللوا من الأمراض الفطرية.",
        tasks: [
          "قطع الأغصان المتشابكة والميتة بأدوات معقمة.",
          "حرق أو إبعاد الأغصان المصابة خارج البستان.",
          "إضافة الغبار البلدي المتحلل حول محيط الجذور قبل الأمطار.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        months: "مارس — ماي",
        crop: "الأشجار المثمرة والحوامض",
        title: "فترة الإزهار والعقد وحماية النحل",
        summary:
          "وقت النوار (الإزهار) حساس بزاف؛ النحل هو اللي كيساعد على التلقيح والإنتاج، لذلك خاصنا نحميوه ونراقبو الحشرات المنّية.",
        tasks: [
          "عدم رش أي مبيد حشري أثناء تفتح الأزهار لحماية النحل.",
          "بدء السقي المنتظم بالتنقيط عند قلة الأمطار الربيعية.",
          "فحص البراعم الجديدة أسبوعياً ضد حشرة المنّ (Pucerons).",
        ],
        beeSafeNote: "تجنب الرش تماماً وقت الإزهار أو استشر خبير تعاونية ناتوريلا.",
      },
      {
        id: "summer-drip",
        season: "summer",
        months: "يونيو — غشت",
        crop: "كل الأشجار والخضروات",
        title: "تدبير السقي بالتنقيط ومقاومة الشرگي",
        summary:
          "في الصيف ومع رياح الشرگي، السقي في الصباح الباكر أو آخر النهار كيوفر الماء ويمنع احتراق الأوراق وذبول الثمار.",
        tasks: [
          "تشغيل التنقيط بين 05:30 و08:30 صباحاً لتقليل التبخر.",
          "تغطية التربة بالتبن أو بقايا التقليم (Paillage) للاحتفاظ بالرطوبة.",
          "تنظيف المنقطات (Goutteurs) كل أسبوعين لضمان توزيع متساوٍ.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        months: "شتنبر — نونبر",
        crop: "الزيتون، الرمان، التين والحبوب",
        title: "الجني السليم وتهيئة التربة للموسم الجديد",
        summary:
          "الجني اليدوي أو بالوسائل المناسبة بلا ضرب الأغصان كيحافظ على جودة الزيتون والفواكه ويحمي البراعم ديال العام الجاي.",
        tasks: [
          "تجنب ضرب أغصان الزيتون بالعصي لتفادي جروح بكتيريا السل (Tuberculose).",
          "إزالة الثمار المتساقطة لتقليل ذبابة الزيتون في الموسم القادم.",
          "حرث خفيف وتسميد أساسي للخضروات والحبوب بعد أولى التساقطات.",
        ],
      },
    ],
  },
  fr: {
    meta: {
      title: "Calendrier Agricole Marocain & Guides Audio — Naturella",
      description:
        "Travaux saisonniers des vergers et cultures au Maroc (taille, floraison, goutte-à-goutte, récolte) avec lecture audio.",
    },
    eyebrow: "CALENDRIER AGRICOLE • AUDIO",
    headline: "Calendrier saisonnier des vergers marocains",
    subtitle:
      "Retrouvez les gestes clés de chaque saison au Maroc : taille hivernale, protection des abeilles à la floraison, irrigation estivale et récolte soignée.",
    backHome: "Retour à l'accueil",
    goToDiagnostic: "Diagnostic photo",
    goToWeather: "Météo & Eau",
    listen: "Écouter le guide",
    stopListening: "Arrêter l'audio",
    allSeasons: "Toutes les saisons",
    seasons: {
      winter: "Hiver (Déc - Fév)",
      spring: "Printemps (Mar - Mai)",
      summer: "Été (Juin - Août)",
      autumn: "Automne (Sep - Nov)",
    },
    beeSafeLabel: "Protection des abeilles",
    items: [
      {
        id: "winter-pruning",
        season: "winter",
        months: "Décembre — Février",
        crop: "Olivier, amandier, cerisier",
        title: "Taille d'hiver et nettoyage du verger",
        summary:
          "L'hiver est idéal pour aérer le cœur des arbres, supprimer le bois mort et limiter les foyers de maladies fongiques.",
        tasks: [
          "Couper les branches sèches ou qui se croisent avec des outils désinfectés.",
          "Évacuer les rameaux malades hors de la parcelle.",
          "Apporter du fumier composté au pied des arbres avant les pluies.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        months: "Mars — Mai",
        crop: "Rosacées fruitières & agrumes",
        title: "Floraison, nouaison et protection des abeilles",
        summary:
          "La floraison conditionne le rendement. Protégez les pollinisateurs et surveillez l'apparition des pucerons sur jeunes pousses.",
        tasks: [
          "Ne jamais pulvériser d'insecticide pendant la pleine floraison.",
          "Démarrer le goutte-à-goutte si les pluies de printemps sont insuffisantes.",
          "Contrôler chaque semaine les jeunes feuilles (pucerons, acariens).",
        ],
        beeSafeNote:
          "Préservez les ruches : aucun traitement chimique pendant l'ouverture des fleurs.",
      },
      {
        id: "summer-drip",
        season: "summer",
        months: "Juin — Août",
        crop: "Vergers & maraîchage",
        title: "Pilotage du goutte-à-goutte et gestion du Chergui",
        summary:
          "En période chaude, irriguer tôt le matin ou en fin d'après-midi économise l'eau et protège les fruits du flétrissement.",
        tasks: [
          "Irriguer entre 05h30 et 08h30 pour limiter l'évaporation.",
          "Pailler le pied des jeunes arbres avec de la paille ou du broyat.",
          "Vérifier et déboucher les goutteurs toutes les deux semaines.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        months: "Septembre — Novembre",
        crop: "Olivier, grenadier, figuier & céréales",
        title: "Récolte douce et préparation des sols",
        summary:
          "Une récolte sans gaulage brutal préserve la qualité des fruits et évite les blessures d'écorce porteuses de maladies.",
        tasks: [
          "Éviter le gaulage violent de l'olivier (risque de tuberculose de l'olivier).",
          "Ramasser les fruits tombés pour casser le cycle de la mouche.",
          "Préparer le sol et la fumure de fond dès les premières pluies d'automne.",
        ],
      },
    ],
  },
  en: {
    meta: {
      title: "Moroccan Crop Calendar & Audio Guides — Naturella",
      description:
        "Seasonal orchard and crop guide for Moroccan farmers with audio playback.",
    },
    eyebrow: "CROP CALENDAR • AUDIO GUIDES",
    headline: "Seasonal field calendar for Moroccan farms",
    subtitle:
      "Key orchard and field tasks across Morocco's four seasons—winter pruning, bee-safe spring bloom, summer drip care, and gentle harvest.",
    backHome: "Back to home",
    goToDiagnostic: "Camera check",
    goToWeather: "Weather & Drip",
    listen: "Listen aloud",
    stopListening: "Stop audio",
    allSeasons: "All seasons",
    seasons: {
      winter: "Winter (Dec - Feb)",
      spring: "Spring (Mar - May)",
      summer: "Summer (Jun - Aug)",
      autumn: "Autumn (Sep - Nov)",
    },
    beeSafeLabel: "Pollinator safety",
    items: [
      {
        id: "winter-pruning",
        season: "winter",
        months: "December — February",
        crop: "Olive, almond, cherry",
        title: "Winter pruning & orchard sanitation",
        summary:
          "Winter is the best window to open the canopy for sunlight and airflow and remove diseased wood.",
        tasks: [
          "Prune dead or crossing branches using disinfected shears.",
          "Remove infected twigs away from the orchard.",
          "Apply well-rotted compost around root zones ahead of rain.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        months: "March — May",
        crop: "Stone fruits & citrus",
        title: "Bloom, fruit set & bee-safe care",
        summary:
          "Bees drive pollination during bloom. Protect hives and check tender shoots weekly for early pests.",
        tasks: [
          "Never spray insecticides during active blossom.",
          "Begin steady drip watering if spring rainfall is light.",
          "Inspect new shoots weekly for aphids and mites.",
        ],
        beeSafeNote:
          "Protect pollinators: avoid chemical sprays while flowers are open.",
      },
      {
        id: "summer-drip",
        season: "summer",
        months: "June — August",
        crop: "All orchards & vegetables",
        title: "Summer drip efficiency & heatwaves",
        summary:
          "Early-morning or dusk drip runs reduce evaporation and protect fruit sizing during hot Chergui winds.",
        tasks: [
          "Run drip lines between 05:30 and 08:30 AM.",
          "Mulch around young trees to lock in soil moisture.",
          "Flush and check drip emitters every two weeks.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        months: "September — November",
        crop: "Olive, pomegranate, fig & cereals",
        title: "Gentle harvest & autumn soil prep",
        summary:
          "Harvesting without heavy branch beating protects next year's buds and prevents bark infections.",
        tasks: [
          "Avoid harsh stick-beating on olives to prevent olive knot disease.",
          "Collect fallen fruit to reduce next season's olive fly pressure.",
          "Prepare soil and base fertilization after the first autumn rains.",
        ],
      },
    ],
  },
};
