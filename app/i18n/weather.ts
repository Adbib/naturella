import type { Language } from "./translations";
import type {
  CropIrrigationId,
  FieldAlertLevel,
  MoroccanRegionId,
} from "../lib/weather-irrigation.server";

export interface WeatherCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  goToDiagnostic: string;
  offlineNotice: string;
  fallbackNotice: string;
  regionLabel: string;
  searchPlaceLabel: string;
  searchPlacePlaceholder: string;
  searchingPlaces: string;
  noPlacesFound: string;
  quickRegionsLabel: string;
  cropLabel: string;
  applyButton: string;
  regions: Record<MoroccanRegionId, { name: string; note: string }>;
  crops: Record<CropIrrigationId, { name: string; tip: string }>;
  currentSectionTitle: string;
  tempLabel: string;
  humidityLabel: string;
  windLabel: string;
  rainLabel: string;
  alertTitles: Record<FieldAlertLevel, string>;
  alertDescriptions: Record<FieldAlertLevel, string>;
  irrigation: {
    title: string;
    subtitle: string;
    amountLabel: string;
    perTreeUnit: string;
    perM2Unit: string;
    intervalLabel: string;
    everyDay: string;
    everyNDays: string;
    bestWindowLabel: string;
    earlyMorning: string;
    dusk: string;
    skipRainBadge: string;
    heatBoostBadge: string;
    et0Label: string;
    cropTipLabel: string;
  };
  forecast: {
    title: string;
    subtitle: string;
    windPrefix: string;
    rainPrefix: string;
    et0Prefix: string;
    empty: string;
  };
}

export const weatherCopy: Record<Language, WeatherCopy> = {
  ar: {
    meta: {
      title: "الطقس ودليل السقي بالتنقيط — ناتوريلا (Naturella)",
      description:
        "توقعات الطقس الفلاحية لجهات المغرب، تنبيهات الرش والحرارة، ودليل السقي بالتنقيط حسب نوع الزراعة.",
    },
    eyebrow: "الطقس والسقي • مجاني",
    headline: "مرافق الطقس والسقي بالتنقيط",
    subtitle:
      "اعرف واش اليوم مناسب للرش، واش كاين خطر الحرارة أو الصقيع، وشحال خاصك تسقي بالتنقيط حسب منطقتك في المغرب.",
    backHome: "العودة للرئيسية",
    goToDiagnostic: "فحص النبات بالكاميرا",
    offlineNotice:
      "أنت بدون أنترنت — يتم عرض آخر توقعات محفوظة على جهازك.",
    fallbackNotice:
      "تعذر تحديث بيانات الطقس الحية حالياً، يتم عرض تقدير افتراضي.",
    regionLabel: "المنطقة الفلاحية بالمغرب",
    searchPlaceLabel: "المدينة أو القرية أو الدوار بالمغرب",
    searchPlacePlaceholder: "ابحث عن أي مدينة أو قرية (مثلاً: أوريكان، تارودانت، أزرو...)",
    searchingPlaces: "جاري البحث عن المدن والقرى...",
    noPlacesFound: "لم يتم العثور على هذا الاسم — جرب كتابته بالعربية أو الفرنسية.",
    quickRegionsLabel: "أو اختر جهة سريعة",
    cropLabel: "نوع الشجرة أو الزراعة",
    applyButton: "تحديث التوقعات",
    regions: {
      atlas: {
        name: "الأطلس والمناطق الجبلية (أوريكان، الحوز)",
        note: "ليالي باردة واحتمال صقيع شتوي مع حرارة معتدلة صيفاً.",
      },
      saiss_fez: {
        name: "سايس، فاس ومكناس",
        note: "سهل فلاحي خصب للزيتون واللوز والحبوب مع حرارة صيفية.",
      },
      gharb_loukkos: {
        name: "الغرب، اللوكوس والشمال",
        note: "رطوبة أعلى وأمطار موسمية أكثر ملاءمة للحوامض والخضروات.",
      },
      souss_haouz: {
        name: "سوس ماسة، تادلة والحوز",
        note: "شمس قوية وتبخر مرتفع يتطلب سقياً بالتنقيط مضبوطاً.",
      },
      oriental_oasis: {
        name: "الشرق والواحات (تافيلالت، درعة)",
        note: "مناخ جاف وتبخر عالٍ؛ يُنصح بالسقي المبكر وتغطية التربة.",
      },
    },
    crops: {
      olive: {
        name: "الزيتون",
        tip: "الزيتون يتحمل الجفاف، لكن السقي المنتظم وقت الإزهار وعقد الثمار يرفع المردودية.",
      },
      almond: {
        name: "اللوز",
        tip: "تجنب غمر الجذور بالماء وحافظ على سقي متوازن خلال تكوّن اللوزة.",
      },
      cherry_apple: {
        name: "حب الملوك والتفاح والخوخ",
        tip: "الأشجار المثمرة الوردية حساسة للعطش وقت كبر الثمار وتحتاج سقياً منتظماً.",
      },
      citrus: {
        name: "الحوامض (الليمون)",
        tip: "الحوامض تحتاج رطوبة مستقرة؛ العطش المفاجئ يسبب تساقط الثمار الصغيرة.",
      },
      fig_pomegranate: {
        name: "التين والرمان",
        tip: "انتبه لتذبذب السقي عند النضج لتفادي تشقق ثمار الرمان والتين.",
      },
      tomato_veg: {
        name: "الخضروات (طماطم، بطاطس...)",
        tip: "يفضّل السقي اليومي القصير بالتنقيط في الصباح الباكر لتفادي أمراض الأوراق.",
      },
      cereals: {
        name: "الحبوب والقطاني",
        tip: "ركز السقي التكميلي في مراحل التفريع وتكوين السنابل إذا تأخرت الأمطار.",
      },
    },
    currentSectionTitle: "حالة الجو اليوم والتوصية الفلاحية",
    tempLabel: "الحرارة الآن",
    humidityLabel: "الرطوبة",
    windLabel: "الرياح",
    rainLabel: "الأمطار",
    alertTitles: {
      good_to_spray: "يوم مناسب للرش والمعالجة",
      too_windy: "رياح قوية — لا ترش اليوم",
      rain_risk: "احتمال أمطار — أجّل الرش",
      heat_stress: "تنبيه إجهاد حراري مرتفع",
      frost_risk: "تنبيه برودة / صقيع ليلي",
    },
    alertDescriptions: {
      good_to_spray:
        "الرياح خفيفة وفرصة المطر ضعيفة. وقت مناسب لأشغال البستان والرش الوقائي في الصباح الباكر أو آخر النهار.",
      too_windy:
        "سرعة الرياح مرتفعة وقد تطيّر الرذاذ وتقلل فعالية المعالجة وتضر بالبيئة. أجّل الرش حتى تهدأ الرياح.",
      rain_risk:
        "الأمطار المتوقعة ستغسل الورق وتضيّع المعالجة. انتظر استقرار الجو قبل الرش.",
      heat_stress:
        "درجة الحرارة مرتفعة اليوم. تجنب الرش وقت الظهيرة لتفادي احتراق الأوراق، وزد مراقبة السقي.",
      frost_risk:
        "احتمال انخفاض حاد في الحرارة ليلاً. احمِ الشتلات الصغيرة وتجنب التسميد الآزوتي المفرط قبل الصقيع.",
    },
    irrigation: {
      title: "دليل السقي بالتنقيط (Goutte-à-goutte)",
      subtitle:
        "تقدير عملي محسوب حسب التبخر اليومي (ET₀) والأمطار المسجلة في منطقتك:",
      amountLabel: "الكمية المقترحة",
      perTreeUnit: "لتر / شجرة",
      perM2Unit: "لتر / م²",
      intervalLabel: "وتيرة السقي",
      everyDay: "كل يوم",
      everyNDays: "كل {n} أيام",
      bestWindowLabel: "أفضل وقت للسقي",
      earlyMorning: "الصباح الباكر (05:30 - 08:30)",
      dusk: "آخر النهار (بعد 17:30)",
      skipRainBadge: "يمكن إيقاف السقي اليوم بسبب الأمطار الكافية",
      heatBoostBadge: "تم رفع الحاجة للماء بسبب الحرارة والتبخر العالي",
      et0Label: "مؤشر التبخر اليومي (ET₀)",
      cropTipLabel: "نصيحة خاصة بهذه الزراعة",
    },
    forecast: {
      title: "توقعات 7 أيام لجدولة أشغال الضيعة",
      subtitle: "نظرة سريعة على الحرارة، المطر، الرياح، وملاءمة كل يوم للرش.",
      windPrefix: "رياح",
      rainPrefix: "مطر",
      et0Prefix: "تبخر",
      empty: "التوقعات التفصيلية غير متوفرة حالياً.",
    },
  },
  fr: {
    meta: {
      title: "Météo Agricole & Guide Goutte-à-Goutte — Naturella",
      description:
        "Prévisions Open-Meteo par région du Maroc : fenêtre de pulvérisation, alertes chaleur/gel et pilotage simple du goutte-à-goutte par culture.",
    },
    eyebrow: "MÉTÉO & IRRIGATION • GRATUIT",
    headline: "Compagnon météo et irrigation goutte-à-goutte",
    subtitle:
      "Vérifiez si la journée est favorable à la pulvérisation, anticipez les pics de chaleur ou de gel, et ajustez vos apports d'eau par culture au Maroc.",
    backHome: "Retour à l'accueil",
    goToDiagnostic: "Diagnostiquer une plante",
    offlineNotice:
      "Mode hors ligne — affichage des dernières prévisions mises en cache.",
    fallbackNotice:
      "Données météo en direct indisponibles pour le moment — valeurs indicatives affichées.",
    regionLabel: "Région agricole du Maroc",
    searchPlaceLabel: "Ville, village ou commune du Maroc",
    searchPlacePlaceholder: "Rechercher une ville ou un village (ex : Ouirgane, Taroudant, Azrou...)",
    searchingPlaces: "Recherche des localités...",
    noPlacesFound: "Aucune localité trouvée — essayez un autre nom.",
    quickRegionsLabel: "Ou choisir une région rapide",
    cropLabel: "Culture ou arbre",
    applyButton: "Actualiser",
    regions: {
      atlas: {
        name: "Atlas & montagne (Ouirgane, Al Haouz)",
        note: "Nuits fraîches et risque de gel hivernal ; étés modérés en altitude.",
      },
      saiss_fez: {
        name: "Saïss, Fès & Meknès",
        note: "Plaine fertile pour l'olivier, l'amandier et les céréales.",
      },
      gharb_loukkos: {
        name: "Gharb, Loukkos & Nord",
        note: "Humidité plus marquée et pluies saisonnières favorables aux agrumes et au maraîchage.",
      },
      souss_haouz: {
        name: "Souss-Massa, Tadla & Haouz",
        note: "Forte insolation et évapotranspiration élevée exigeant un goutte-à-goutte précis.",
      },
      oriental_oasis: {
        name: "Oriental & zones oasiennes",
        note: "Climat aride ; privilégiez l'irrigation matinale et le paillage du sol.",
      },
    },
    crops: {
      olive: {
        name: "Olivier",
        tip: "L'olivier tolère la sécheresse, mais un apport régulier à la floraison et à la nouaison sécurise le calibre.",
      },
      almond: {
        name: "Amandier",
        tip: "Évitez l'excès d'eau au collet et maintenez une humidité régulière pendant le remplissage de l'amande.",
      },
      cherry_apple: {
        name: "Cerisier, pommier, pêcher",
        tip: "Les rosacées fruitières sont sensibles au stress hydrique lors du grossissement des fruits.",
      },
      citrus: {
        name: "Agrumes",
        tip: "Les à-coups d'arrosage provoquent la chute des jeunes fruits ; gardez une cadence régulière.",
      },
      fig_pomegranate: {
        name: "Figuier & grenadier",
        tip: "Maintenez des apports stables à l'approche de la maturité pour limiter l'éclatement des grenades.",
      },
      tomato_veg: {
        name: "Maraîchage (tomate, pomme de terre...)",
        tip: "Privilégiez des apports courts et quotidiens tôt le matin pour limiter le mildiou.",
      },
      cereals: {
        name: "Céréales & légumineuses",
        tip: "Ciblez l'irrigation de complément au tallage et à l'épiaison en cas de déficit pluviométrique.",
      },
    },
    currentSectionTitle: "Conditions actuelles & conseil du jour",
    tempLabel: "Température",
    humidityLabel: "Humidité",
    windLabel: "Vent",
    rainLabel: "Précipitations",
    alertTitles: {
      good_to_spray: "Bon créneau pour traiter / pulvériser",
      too_windy: "Trop de vent — éviter la pulvérisation",
      rain_risk: "Pluie prévue — reporter le traitement",
      heat_stress: "Alerte stress thermique",
      frost_risk: "Alerte gel nocturne",
    },
    alertDescriptions: {
      good_to_spray:
        "Vent faible et faible risque de pluie. Conditions favorables aux travaux du verger tôt le matin ou en fin de journée.",
      too_windy:
        "Le vent fort entraîne la dérive des gouttelettes et réduit l'efficacité du traitement. Reportez par temps calme.",
      rain_risk:
        "Les pluies attendues risquent de lessiver le feuillage. Attendez une éclaircie stable.",
      heat_stress:
        "Forte chaleur prévue aujourd'hui. Évitez tout traitement aux heures chaudes pour prévenir les brûlures foliaires.",
      frost_risk:
        "Risque de gel nocturne. Protégez les jeunes plants et évitez les apports azotés tardifs.",
    },
    irrigation: {
      title: "Guide d'irrigation goutte-à-goutte",
      subtitle:
        "Estimation pratique ajustée selon l'évapotranspiration (ET₀) et la pluie du jour :",
      amountLabel: "Dose conseillée",
      perTreeUnit: "L / arbre",
      perM2Unit: "L / m²",
      intervalLabel: "Fréquence",
      everyDay: "Tous les jours",
      everyNDays: "Tous les {n} jours",
      bestWindowLabel: "Meilleur horaire",
      earlyMorning: "Tôt le matin (05h30 - 08h30)",
      dusk: "Fin d'après-midi (après 17h30)",
      skipRainBadge: "Pluie suffisante aujourd'hui — arrosage non nécessaire",
      heatBoostBadge: "Besoin majoré par la chaleur et l'ET₀ élevée",
      et0Label: "Évapotranspiration (ET₀)",
      cropTipLabel: "Repère agronomique pour cette culture",
    },
    forecast: {
      title: "Prévisions sur 7 jours pour planifier le verger",
      subtitle:
        "Températures, pluie, vent maximal et fenêtre de pulvérisation jour par jour.",
      windPrefix: "Vent",
      rainPrefix: "Pluie",
      et0Prefix: "ET₀",
      empty: "Prévisions détaillées temporairement indisponibles.",
    },
  },
  en: {
    meta: {
      title: "Moroccan Farm Weather & Drip Irrigation — Naturella",
      description:
        "Free Open-Meteo agricultural forecast for Moroccan regions: spray windows, heat/frost alerts, and drip-irrigation guidance per crop.",
    },
    eyebrow: "WEATHER & IRRIGATION • FREE",
    headline: "Field weather & drip-irrigation companion",
    subtitle:
      "Check if today is safe for spraying, spot heat or frost stress early, and follow a simple drip-irrigation guide tailored to your Moroccan region and crop.",
    backHome: "Back to home",
    goToDiagnostic: "Check plant with camera",
    offlineNotice:
      "You are offline — showing the latest cached forecast.",
    fallbackNotice:
      "Live weather data is temporarily unavailable — showing baseline estimates.",
    regionLabel: "Moroccan agricultural region",
    searchPlaceLabel: "Moroccan city, town, or village",
    searchPlacePlaceholder: "Search any city or village (e.g., Ouirgane, Taroudant, Azrou...)",
    searchingPlaces: "Searching Moroccan locations...",
    noPlacesFound: "No matching town or village found — try another spelling.",
    quickRegionsLabel: "Or pick a quick region",
    cropLabel: "Crop or tree",
    applyButton: "Update forecast",
    regions: {
      atlas: {
        name: "Atlas Mountains (Ouirgane, Al Haouz)",
        note: "Cool nights with winter frost risk and moderate mountain summers.",
      },
      saiss_fez: {
        name: "Saïss, Fez & Meknes",
        note: "Fertile plain for olives, almonds, and cereals with warm summers.",
      },
      gharb_loukkos: {
        name: "Gharb, Loukkos & North",
        note: "Higher humidity and seasonal rainfall suited to citrus and vegetables.",
      },
      souss_haouz: {
        name: "Souss-Massa, Tadla & Haouz",
        note: "High sunshine and evaporation requiring well-timed drip irrigation.",
      },
      oriental_oasis: {
        name: "Oriental & Oasis regions",
        note: "Arid climate with high ET₀; irrigate early morning and mulch soil.",
      },
    },
    crops: {
      olive: {
        name: "Olive",
        tip: "Drought-hardy, but steady drip watering at flowering and fruit set protects yield.",
      },
      almond: {
        name: "Almond",
        tip: "Avoid waterlogging roots and keep moisture steady during kernel filling.",
      },
      cherry_apple: {
        name: "Cherry, apple & peach",
        tip: "Stone and pome fruits are sensitive to water stress during fruit sizing.",
      },
      citrus: {
        name: "Citrus",
        tip: "Sudden dry-wet swings cause young fruit drop; keep intervals consistent.",
      },
      fig_pomegranate: {
        name: "Fig & pomegranate",
        tip: "Keep watering steady near harvest to reduce pomegranate fruit splitting.",
      },
      tomato_veg: {
        name: "Vegetables (tomato, potato...)",
        tip: "Short daily drip runs early in the morning reduce leaf fungal pressure.",
      },
      cereals: {
        name: "Cereals & pulses",
        tip: "Prioritize supplemental irrigation at tillering and heading if rains are delayed.",
      },
    },
    currentSectionTitle: "Today's field conditions & spray window",
    tempLabel: "Temperature",
    humidityLabel: "Humidity",
    windLabel: "Wind",
    rainLabel: "Precipitation",
    alertTitles: {
      good_to_spray: "Good day to spray",
      too_windy: "Too windy — hold spraying",
      rain_risk: "Rain expected — delay spraying",
      heat_stress: "Heat stress alert",
      frost_risk: "Night frost alert",
    },
    alertDescriptions: {
      good_to_spray:
        "Light winds and low rain chance. Safe window for orchard care and early-morning or late-afternoon spraying.",
      too_windy:
        "High wind causes spray drift and reduces effectiveness. Wait for calmer conditions.",
      rain_risk:
        "Expected rain will wash treatments off leaves. Wait for a dry window.",
      heat_stress:
        "High temperatures today. Avoid midday spraying to prevent leaf scorch and monitor drip lines.",
      frost_risk:
        "Low night temperatures expected. Protect young seedlings and avoid late nitrogen applications.",
    },
    irrigation: {
      title: "Drip-irrigation guide",
      subtitle:
        "Practical estimate adjusted using today's evapotranspiration (ET₀) and rainfall:",
      amountLabel: "Recommended amount",
      perTreeUnit: "L / tree",
      perM2Unit: "L / m²",
      intervalLabel: "Schedule",
      everyDay: "Every day",
      everyNDays: "Every {n} days",
      bestWindowLabel: "Best watering window",
      earlyMorning: "Early morning (05:30 - 08:30)",
      dusk: "Late afternoon (after 17:30)",
      skipRainBadge: "Sufficient rain today — skip irrigation",
      heatBoostBadge: "Increased water need due to heat & high ET₀",
      et0Label: "Daily evapotranspiration (ET₀)",
      cropTipLabel: "Crop-specific note",
    },
    forecast: {
      title: "7-day orchard planning forecast",
      subtitle:
        "Daily temperature range, rain, peak wind, and spray suitability.",
      windPrefix: "Wind",
      rainPrefix: "Rain",
      et0Prefix: "ET₀",
      empty: "Detailed forecast is temporarily unavailable.",
    },
  },
};
