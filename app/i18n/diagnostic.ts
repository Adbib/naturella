import type { Language } from "./translations";

export interface DiagnosticCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  goToWeather: string;
  tipsTitle: string;
  tips: string[];
  captureSectionTitle: string;
  openLiveCamera: string;
  closeLiveCamera: string;
  takePhotoNow: string;
  captureCameraButton: string;
  uploadGalleryButton: string;
  retakeButton: string;
  cameraUnavailable: string;
  compressedBadge: string;
  preparingImage: string;
  contextFieldsetLegend: string;
  cropLabel: string;
  crops: { value: string; label: string }[];
  partLabel: string;
  parts: { value: string; label: string }[];
  regionLabel: string;
  regions: { value: string; label: string }[];
  noteLabel: string;
  notePlaceholder: string;
  analyzeButton: string;
  analyzingButton: string;
  noImageError: string;
  errors: {
    notConfiguredTitle: string;
    notConfiguredBody: string;
    rateLimited: string;
    invalidImage: string;
    upstreamFailed: string;
    dbUnavailable: string;
  };
  results: {
    title: string;
    listen: string;
    stopListening: string;
    darijaHeading: string;
    summaryHeading: string;
    problemsHeading: string;
    noProblemsDetected: string;
    stepsHeading: string;
    preventionHeading: string;
    safetyHeading: string;
    askAgronomist: string;
    whatsappUrgent: string;
    whatsappShare: string;
    newScan: string;
    notAPlantTitle: string;
    qualityLabels: Record<"good" | "blurry" | "too_dark" | "too_far", string>;
    statusLabels: Record<"healthy" | "attention" | "urgent" | "uncertain", string>;
    confidenceLabels: Record<"high" | "medium" | "low", string>;
    categoryLabels: Record<
      "disease" | "pest" | "nutrient" | "water_stress" | "weather" | "other",
      string
    >;
    likelihoodLabels: Record<"high" | "medium" | "low", string>;
    confidencePrefix: string;
    providerPrefix: string;
    agronomistReviewTitle: string;
    reviewedByPrefix: string;
  };
  followUp: {
    title: string;
    subtitle: string;
    questionLabel: string;
    placeholder: string;
    send: string;
    sending: string;
    voiceStart: string;
    voiceStop: string;
    farmerTag: string;
    advisorTag: string;
    emptyQuestion: string;
  };
  pwa: {
    installButton: string;
    installHint: string;
    offlineBanner: string;
    offlineActionDisabled: string;
  };
  history: {
    title: string;
    subtitle: string;
    dbNotConfigured: string;
    empty: string;
    clearAll: string;
    openScan: string;
    deleteScan: string;
  };
}

export const diagnosticCopy: Record<Language, DiagnosticCopy> = {
  ar: {
    meta: {
      title: "فحص صحة النباتات والأشجار — ناتوريلا (Naturella)",
      description:
        "أداة مجانية للفلاح المغربي لفحص أوراق وثمار الأشجار والمحاصيل بالكاميرا وتحديد الأمراض والآفات ونصائح العناية المستدامة.",
    },
    eyebrow: "مساعد الفلاح الذكي • مجاني",
    headline: "افحص نبتتك أو شجرتك بالكاميرا",
    subtitle:
      "صوّر الورقة أو الثمرة أو الجذع المصاب للحصول على تشخيص أولي سريع ونصائح عملية بالعربية والدارجة المغربية، مع إمكانية الاستماع صوتياً.",
    backHome: "العودة للرئيسية",
    goToWeather: "الطقس والسقي بالتنقيط",
    tipsTitle: "باش يكون الفحص دقيق:",
    tips: [
      "قرّب الكاميرا مزيان للورقة أو البلاصة اللي فيها المشكل.",
      "صوّر في ضوء النهار الطبيعي وبعيد على الظل القوي.",
      "حاول تركز على ورقة أو ثمرة وحدة واضحة.",
    ],
    captureSectionTitle: "1. التقط صورة أو اخترها من الهاتف",
    openLiveCamera: "فتح الكاميرا المباشرة",
    closeLiveCamera: "إغلاق الكاميرا",
    takePhotoNow: "التقاط الصورة",
    captureCameraButton: "تصوير بالكاميرا",
    uploadGalleryButton: "اختيار من الصور",
    retakeButton: "تغيير الصورة",
    cameraUnavailable:
      "تعذر فتح الكاميرا المباشرة في هذا المتصفح. يمكنك استعمال زر «تصوير بالكاميرا» أو «اختيار من الصور».",
    compressedBadge: "تم تصغير الصورة تلقائياً لتوفير الأنترنت",
    preparingImage: "جاري تجهيز وضغط الصورة...",
    contextFieldsetLegend: "2. معلومات سريعة (اختياري — تزيد دقة التشخيص)",
    cropLabel: "نوع الشجرة أو الزرع",
    crops: [
      { value: "", label: "غير محدد (تحديد تلقائي)" },
      { value: "olive", label: "الزيتون (Olivier)" },
      { value: "almond", label: "اللوز (Amandier)" },
      { value: "cherry_apple", label: "حب الملوك والتفاح والخوخ" },
      { value: "citrus", label: "الحوامض / الليمون" },
      { value: "fig_pomegranate", label: "التين والرمان" },
      { value: "tomato_veg", label: "الخضروات (طماطم، بطاطس...)" },
      { value: "cereals", label: "الحبوب والقطاني" },
      { value: "other", label: "نبات أو شجرة أخرى" },
    ],
    partLabel: "الجزء المصاب",
    parts: [
      { value: "leaf", label: "الأوراق" },
      { value: "fruit", label: "الثمار" },
      { value: "stem", label: "الأغصان / الجذع" },
      { value: "whole", label: "النبتة كاملة / التربة" },
    ],
    regionLabel: "المنطقة / المناخ بالمغرب",
    regions: [
      { value: "", label: "كل مناطق المغرب" },
      { value: "tanger_tetouan_al_hoceima", label: "طنجة - تطوان - الحسيمة" },
      { value: "oriental", label: "الشرق" },
      { value: "fes_meknes", label: "فاس - مكناس" },
      { value: "rabat_sale_kenitra", label: "الرباط - سلا - القنيطرة" },
      { value: "beni_mellal_khenifra", label: "بني ملال - خنيفرة" },
      { value: "casablanca_settat", label: "الدار البيضاء - سطات" },
      { value: "marrakech_safi", label: "مراكش - آسفي (الحوز / الأطلس)" },
      { value: "draa_tafilalet", label: "درعة - تافيلالت" },
      { value: "souss_massa", label: "سوس - ماسة" },
      { value: "guelmim_oued_noun", label: "كلميم - واد نون" },
      { value: "laayoune_sakia_el_hamra", label: "العيون - الساقية الحمراء" },
      { value: "dakhla_oued_ed_dahab", label: "الداخلة - وادي الذهب" },
    ],
    noteLabel: "ملاحظة إضافية (السقي، تغير اللون، الحشرات...)",
    notePlaceholder: "مثال: بدات الأوراق كتصفر من تحت هادي سيمانة...",
    analyzeButton: "تحليل الصورة الآن",
    analyzingButton: "جاري فحص النبتة...",
    noImageError: "يرجى التقاط صورة أو اختيارها أولاً قبل بدء التحليل.",
    errors: {
      notConfiguredTitle: "خدمة الذكاء الاصطناعي غير مفعّلة بعد على الخادم",
      notConfiguredBody:
        "لتشغيل الفحص المجاني، أضف مفتاح GEMINI_API_KEY (مجاني من Google AI Studio) في ملف .env على الخادم.",
      rateLimited:
        "تم بلوغ الحد المجاني المؤقت للطلبات. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.",
      invalidImage:
        "ملف الصورة غير صالح أو حجمه كبير جداً. يرجى اختيار صورة JPG أو PNG واضحة.",
      upstreamFailed:
        "حدث مشكل تقني أثناء الاتصال بخدمة التحليل. تأكد من الأنترنت وحاول مرة أخرى.",
      dbUnavailable:
        "تعذر الاتصال بقاعدة البيانات حالياً. يرجى المحاولة بعد قليل.",
    },
    results: {
      title: "نتيجة الفحص الأولي",
      listen: "استمع للنتيجة",
      stopListening: "إيقاف الصوت",
      darijaHeading: "الخلاصة بالدارجة المغربية",
      summaryHeading: "التشخيص العام",
      problemsHeading: "المشاكل المحتملة",
      noProblemsDetected: "لم يتم رصد أمراض أو آفات واضحة في هذه الصورة.",
      stepsHeading: "شنو خاصك دير دابا (خطوات عملية)",
      preventionHeading: "نصائح للوقاية والعناية",
      safetyHeading: "تنبيه السلامة الفلاحية",
      askAgronomist: "استشارة خبير ناتوريلا عبر الموقع",
      whatsappUrgent: "إرسال عاجل عبر واتساب للخبير الفلاحي",
      whatsappShare: "مشاركة النتيجة عبر واتساب",
      newScan: "فحص صورة جديدة",
      notAPlantTitle: "الصورة لا تبدو لنبتة أو شجرة واضحة",
      qualityLabels: {
        good: "جودة الصورة: جيدة",
        blurry: "الصورة غير واضحة (مضببة)",
        too_dark: "الإضاءة ضعيفة جداً",
        too_far: "الصورة بعيدة جداً عن الإصابة",
      },
      statusLabels: {
        healthy: "حالة سليمة",
        attention: "تحتاج عناية ومتابعة",
        urgent: "حالة مستعجلة",
        uncertain: "غير مؤكد — أعد التصوير",
      },
      confidenceLabels: {
        high: "ثقة عالية",
        medium: "ثقة متوسطة",
        low: "ثقة منخفضة",
      },
      categoryLabels: {
        disease: "مرض فطري / بكتيري",
        pest: "حشرات / آفات",
        nutrient: "نقص التغذية",
        water_stress: "إجهاد مائي / سقي",
        weather: "تأثير الطقس والحرارة",
        other: "عامل آخر",
      },
      likelihoodLabels: {
        high: "احتمال كبير",
        medium: "احتمال متوسط",
        low: "احتمال ضعيف",
      },
      confidencePrefix: "درجة الدقة:",
      providerPrefix: "تم التحليل عبر:",
      agronomistReviewTitle: "توصية المهندس الفلاحي (ناتوريلا)",
      reviewedByPrefix: "بإشراف:",
    },
    followUp: {
      title: "سؤال متابعة حول نفس الصورة",
      subtitle:
        "عندك سؤال إضافي؟ اكتبه أو تكلّم بالميكروفون (مثلاً: انتشر في 5 شجرات، شنو نزبر؟).",
      questionLabel: "سؤالك الإضافي",
      placeholder: "مثال: انتشر في 5 شجرات، واش نقطع الأغصان المصابة دابا؟",
      send: "إرسال السؤال",
      sending: "جاري التحليل...",
      voiceStart: "تكلّم",
      voiceStop: "إيقاف الميكروفون",
      farmerTag: "سؤال الفلاح",
      advisorTag: "توجيه المساعد",
      emptyQuestion: "اكتب أو سجّل سؤالك أولاً.",
    },
    pwa: {
      installButton: "تثبيت التطبيق على الهاتف",
      installHint: "تثبيت سريع للعمل في البستان وقراءة الفحوصات بدون أنترنت.",
      offlineBanner:
        "أنت الآن بدون أنترنت — يمكنك تصفح الفحوصات المحفوظة والاستماع إليها في البستان.",
      offlineActionDisabled:
        "التحليل الجديد يتطلب الأنترنت، لكن سجل الفحوصات متاح بدون شبكة.",
    },
    history: {
      title: "سجل الفحوصات المحفوظ في قاعدة البيانات",
      subtitle:
        "يتم حفظ جميع الفحوصات في قاعدة بيانات ناتوريلا للرجوع إليها في أي وقت.",
      dbNotConfigured:
        "قاعدة البيانات غير متصلة حالياً (تحقق من DATABASE_URL في الخادم).",
      empty: "لا توجد فحوصات محفوظة بعد.",
      clearAll: "مسح السجل",
      openScan: "عرض النتيجة",
      deleteScan: "حذف",
    },
  },
  fr: {
    meta: {
      title: "Diagnostic des Plantes par Caméra — Naturella (ناتوريلا)",
      description:
        "Outil gratuit pour les agriculteurs marocains : photographiez une feuille ou un fruit pour identifier les maladies, ravageurs et stress hydrique.",
    },
    eyebrow: "ASSISTANT AGRICOLE • GRATUIT",
    headline: "Analysez vos plantes et vergers par caméra",
    subtitle:
      "Prenez en photo une feuille, un fruit ou une branche pour obtenir un pré-diagnostic rapide, des gestes durables adaptés au Maroc et une lecture audio.",
    backHome: "Retour à l'accueil",
    goToWeather: "Météo & Irrigation",
    tipsTitle: "Pour une analyse plus fiable :",
    tips: [
      "Approchez la caméra de la zone touchée (feuille, fruit ou rameau).",
      "Prenez la photo à la lumière du jour, sans ombre forte ni flou.",
      "Cadrez un seul symptôme bien net plutôt que l'arbre entier.",
    ],
    captureSectionTitle: "1. Capturer ou importer une photo",
    openLiveCamera: "Ouvrir la caméra en direct",
    closeLiveCamera: "Fermer la caméra",
    takePhotoNow: "Prendre la photo",
    captureCameraButton: "Photo par caméra",
    uploadGalleryButton: "Choisir dans la galerie",
    retakeButton: "Changer de photo",
    cameraUnavailable:
      "La caméra en direct n'est pas disponible sur ce navigateur. Utilisez « Photo par caméra » ou « Choisir dans la galerie ».",
    compressedBadge: "Image compressée automatiquement pour économiser la 3G/4G",
    preparingImage: "Compression de la photo en cours...",
    contextFieldsetLegend: "2. Contexte rapide (optionnel — améliore la précision)",
    cropLabel: "Culture ou arbre",
    crops: [
      { value: "", label: "Non précisé (détection automatique)" },
      { value: "olive", label: "Olivier" },
      { value: "almond", label: "Amandier" },
      { value: "cherry_apple", label: "Cerisier, pommier, pêcher" },
      { value: "citrus", label: "Agrumes (oranger, clémentinier...)" },
      { value: "fig_pomegranate", label: "Figuier & grenadier" },
      { value: "tomato_veg", label: "Maraîchage (tomate, pomme de terre...)" },
      { value: "cereals", label: "Céréales & légumineuses" },
      { value: "other", label: "Autre culture" },
    ],
    partLabel: "Partie observée",
    parts: [
      { value: "leaf", label: "Feuilles" },
      { value: "fruit", label: "Fruits" },
      { value: "stem", label: "Rameaux / Tronc" },
      { value: "whole", label: "Plante entière / Sol" },
    ],
    regionLabel: "Région du Maroc",
    regions: [
      { value: "", label: "Toutes régions du Maroc" },
      { value: "tanger_tetouan_al_hoceima", label: "Tanger-Tétouan-Al Hoceïma" },
      { value: "oriental", label: "L'Oriental" },
      { value: "fes_meknes", label: "Fès-Meknès" },
      { value: "rabat_sale_kenitra", label: "Rabat-Salé-Kénitra" },
      { value: "beni_mellal_khenifra", label: "Béni Mellal-Khénifra" },
      { value: "casablanca_settat", label: "Casablanca-Settat" },
      { value: "marrakech_safi", label: "Marrakech-Safi (Haouz / Atlas)" },
      { value: "draa_tafilalet", label: "Drâa-Tafilalet" },
      { value: "souss_massa", label: "Souss-Massa" },
      { value: "guelmim_oued_noun", label: "Guelmim-Oued Noun" },
      { value: "laayoune_sakia_el_hamra", label: "Laâyoune-Sakia El Hamra" },
      { value: "dakhla_oued_ed_dahab", label: "Dakhla-Oued Ed-Dahab" },
    ],
    noteLabel: "Observation complémentaire (irrigation, évolution...)",
    notePlaceholder:
      "Ex : jaunissement depuis 5 jours après les fortes chaleurs...",
    analyzeButton: "Analyser la plante",
    analyzingButton: "Analyse en cours...",
    noImageError: "Veuillez capturer ou sélectionner une photo avant d'analyser.",
    errors: {
      notConfiguredTitle: "Clé API IA non configurée sur le serveur",
      notConfiguredBody:
        "Ajoutez une clé gratuite GEMINI_API_KEY (Google AI Studio) dans le fichier .env du serveur pour activer l'analyse.",
      rateLimited:
        "Quota gratuit temporairement atteint. Patientez quelques minutes avant de réessayer.",
      invalidImage:
        "Format d'image invalide ou fichier trop lourd. Utilisez une photo JPG, PNG ou WebP.",
      upstreamFailed:
        "Impossible de joindre le service d'analyse pour le moment. Vérifiez votre connexion et réessayez.",
      dbUnavailable:
        "La base de données est momentanément indisponible. Veuillez réessayer.",
    },
    results: {
      title: "Résultat du pré-diagnostic",
      listen: "Écouter le résultat",
      stopListening: "Arrêter l'audio",
      darijaHeading: "Résumé simplifié",
      summaryHeading: "Observation générale",
      problemsHeading: "Causes probables",
      noProblemsDetected:
        "Aucune maladie ni ravageur évident détecté sur cette image.",
      stepsHeading: "Actions immédiates recommandées",
      preventionHeading: "Prévention & bonnes pratiques",
      safetyHeading: "Précaution agronomique",
      askAgronomist: "Demander l'avis d'un agronome Naturella",
      whatsappUrgent: "Envoyer d'urgence sur WhatsApp à l'agronome",
      whatsappShare: "Partager sur WhatsApp",
      newScan: "Nouvelle analyse",
      notAPlantTitle: "Aucune plante clairement détectée",
      qualityLabels: {
        good: "Qualité photo : bonne",
        blurry: "Photo floue — à reprendre",
        too_dark: "Éclairage insuffisant",
        too_far: "Photo trop éloignée",
      },
      statusLabels: {
        healthy: "Plante saine",
        attention: "À surveiller",
        urgent: "Action rapide conseillée",
        uncertain: "Incertain — reprendre la photo",
      },
      confidenceLabels: {
        high: "Confiance élevée",
        medium: "Confiance moyenne",
        low: "Confiance faible",
      },
      categoryLabels: {
        disease: "Maladie",
        pest: "Ravageur",
        nutrient: "Carence nutritive",
        water_stress: "Stress hydrique",
        weather: "Climat / Chaleur",
        other: "Autre",
      },
      likelihoodLabels: {
        high: "Probabilité élevée",
        medium: "Probabilité moyenne",
        low: "Probabilité faible",
      },
      confidencePrefix: "Fiabilité :",
      providerPrefix: "Modèle :",
      agronomistReviewTitle: "Avis officiel de l'agronome Naturella",
      reviewedByPrefix: "Validé par :",
    },
    followUp: {
      title: "Question de suivi sur cette photo",
      subtitle:
        "Posez une précision par écrit ou à la voix (ex : « Cela s'est propagé à 5 arbres, que dois-je tailler ? »).",
      questionLabel: "Votre question complémentaire",
      placeholder:
        "Ex : Cela s'est propagé à 5 oliviers, faut-il tailler maintenant ?",
      send: "Envoyer",
      sending: "Réponse en cours...",
      voiceStart: "Dicter",
      voiceStop: "Arrêter le micro",
      farmerTag: "Agriculteur",
      advisorTag: "Conseil IA",
      emptyQuestion: "Veuillez saisir ou dicter une question.",
    },
    pwa: {
      installButton: "Installer l'application",
      installHint: "Accès rapide au verger et historique consultable hors ligne.",
      offlineBanner:
        "Mode hors ligne — consultez et écoutez vos diagnostics enregistrés même sans réseau.",
      offlineActionDisabled:
        "Une connexion est requise pour une nouvelle analyse ; vos anciens diagnostics restent disponibles.",
    },
    history: {
      title: "Historique enregistré dans la base de données",
      subtitle:
        "Toutes vos analyses sont conservées dans la base de données Naturella pour un suivi durable.",
      dbNotConfigured:
        "La base de données n'est pas configurée (vérifiez DATABASE_URL sur le serveur).",
      empty: "Aucune analyse enregistrée pour le moment.",
      clearAll: "Tout effacer",
      openScan: "Ouvrir",
      deleteScan: "Supprimer",
    },
  },
  en: {
    meta: {
      title: "Camera Plant Health Diagnostic — Naturella",
      description:
        "Free camera-based plant diagnostic tool for Moroccan farmers: detect diseases, pests, nutrient deficiencies, and water stress.",
    },
    eyebrow: "FREE FARMER ASSISTANT",
    headline: "Analyze plants & orchards with your camera",
    subtitle:
      "Snap a close-up photo of an affected leaf, fruit, or branch for an instant pre-diagnosis, sustainable care steps tailored to Morocco, and audio playback.",
    backHome: "Back to home",
    goToWeather: "Weather & Drip Guide",
    tipsTitle: "Tips for an accurate scan:",
    tips: [
      "Move close to the affected leaf, fruit, or twig.",
      "Shoot in natural daylight and avoid harsh shadows or blur.",
      "Focus on one clear symptom rather than the whole tree.",
    ],
    captureSectionTitle: "1. Capture or upload a photo",
    openLiveCamera: "Open live camera",
    closeLiveCamera: "Close camera",
    takePhotoNow: "Capture photo",
    captureCameraButton: "Take photo",
    uploadGalleryButton: "Choose from gallery",
    retakeButton: "Change photo",
    cameraUnavailable:
      "Live camera preview is unavailable in this browser. Use “Take photo” or “Choose from gallery”.",
    compressedBadge: "Auto-compressed for fast upload on rural 3G/4G",
    preparingImage: "Compressing photo...",
    contextFieldsetLegend: "2. Quick field context (optional — improves accuracy)",
    cropLabel: "Crop or tree",
    crops: [
      { value: "", label: "Not specified (auto-detect)" },
      { value: "olive", label: "Olive" },
      { value: "almond", label: "Almond" },
      { value: "cherry_apple", label: "Cherry, apple, peach" },
      { value: "citrus", label: "Citrus" },
      { value: "fig_pomegranate", label: "Fig & pomegranate" },
      { value: "tomato_veg", label: "Vegetables (tomato, potato...)" },
      { value: "cereals", label: "Cereals & pulses" },
      { value: "other", label: "Other crop" },
    ],
    partLabel: "Affected part",
    parts: [
      { value: "leaf", label: "Leaves" },
      { value: "fruit", label: "Fruit" },
      { value: "stem", label: "Branches / Trunk" },
      { value: "whole", label: "Whole plant / Soil" },
    ],
    regionLabel: "Moroccan region",
    regions: [
      { value: "", label: "All regions of Morocco" },
      { value: "tanger_tetouan_al_hoceima", label: "Tanger-Tetouan-Al Hoceima" },
      { value: "oriental", label: "Oriental" },
      { value: "fes_meknes", label: "Fez-Meknes" },
      { value: "rabat_sale_kenitra", label: "Rabat-Sale-Kenitra" },
      { value: "beni_mellal_khenifra", label: "Beni Mellal-Khenifra" },
      { value: "casablanca_settat", label: "Casablanca-Settat" },
      { value: "marrakech_safi", label: "Marrakech-Safi (Haouz / Atlas)" },
      { value: "draa_tafilalet", label: "Draa-Tafilalet" },
      { value: "souss_massa", label: "Souss-Massa" },
      { value: "guelmim_oued_noun", label: "Guelmim-Oued Noun" },
      { value: "laayoune_sakia_el_hamra", label: "Laayoune-Sakia El Hamra" },
      { value: "dakhla_oued_ed_dahab", label: "Dakhla-Oued Ed-Dahab" },
    ],
    noteLabel: "Additional note (watering, spread, insects...)",
    notePlaceholder: "e.g., leaves started yellowing 5 days ago...",
    analyzeButton: "Analyze plant",
    analyzingButton: "Analyzing photo...",
    noImageError: "Please take or select a photo before analyzing.",
    errors: {
      notConfiguredTitle: "AI API key not configured on server",
      notConfiguredBody:
        "Add a free GEMINI_API_KEY (from Google AI Studio) to your server .env file to enable live plant diagnostics.",
      rateLimited:
        "Free API quota temporarily reached. Please wait a few minutes and try again.",
      invalidImage:
        "Invalid or oversized image file. Please choose a clear JPG, PNG, or WebP photo.",
      upstreamFailed:
        "Could not reach the AI analysis service right now. Check your connection and try again.",
      dbUnavailable:
        "Database is currently unavailable. Please try again in a moment.",
    },
    results: {
      title: "Pre-diagnosis result",
      listen: "Listen aloud",
      stopListening: "Stop audio",
      darijaHeading: "Plain summary",
      summaryHeading: "Overview",
      problemsHeading: "Likely issues",
      noProblemsDetected: "No obvious disease or pest detected in this image.",
      stepsHeading: "Immediate practical steps",
      preventionHeading: "Prevention & care",
      safetyHeading: "Agronomic safety note",
      askAgronomist: "Ask a Naturella agronomist via form",
      whatsappUrgent: "Urgent WhatsApp escalation to agronomist",
      whatsappShare: "Share via WhatsApp",
      newScan: "Scan another plant",
      notAPlantTitle: "No clear plant detected",
      qualityLabels: {
        good: "Photo quality: good",
        blurry: "Photo is blurry — please retake",
        too_dark: "Lighting is too dark",
        too_far: "Photo is too far away",
      },
      statusLabels: {
        healthy: "Healthy",
        attention: "Needs attention",
        urgent: "Urgent care advised",
        uncertain: "Uncertain — retake photo",
      },
      confidenceLabels: {
        high: "High confidence",
        medium: "Medium confidence",
        low: "Low confidence",
      },
      categoryLabels: {
        disease: "Disease",
        pest: "Pest",
        nutrient: "Nutrient deficiency",
        water_stress: "Water stress",
        weather: "Weather / Heat",
        other: "Other",
      },
      likelihoodLabels: {
        high: "High likelihood",
        medium: "Medium likelihood",
        low: "Low likelihood",
      },
      confidencePrefix: "Confidence:",
      providerPrefix: "Analyzed with:",
      agronomistReviewTitle: "Official Naturella Agronomist Review",
      reviewedByPrefix: "Reviewed by:",
    },
    followUp: {
      title: "Follow-up Q&A on this scan",
      subtitle:
        "Ask a follow-up by text or voice (e.g., “It spread to 5 trees, what should I prune?”).",
      questionLabel: "Your follow-up question",
      placeholder: "e.g., It spread to 5 trees, what branches should I prune?",
      send: "Ask",
      sending: "Thinking...",
      voiceStart: "Speak",
      voiceStop: "Stop mic",
      farmerTag: "Farmer",
      advisorTag: "Advisor",
      emptyQuestion: "Please enter or speak your question first.",
    },
    pwa: {
      installButton: "Add to Home Screen",
      installHint: "Install for quick orchard access and offline history.",
      offlineBanner:
        "You are offline — you can still browse and listen to your saved scan history.",
      offlineActionDisabled:
        "Internet is needed for new AI scans, while saved history works offline.",
    },
    history: {
      title: "Saved diagnosis history (Database)",
      subtitle:
        "All scans are saved in the Naturella database so you can revisit them anytime.",
      dbNotConfigured:
        "Database is not configured on the server (check DATABASE_URL).",
      empty: "No saved scans yet.",
      clearAll: "Clear history",
      openScan: "View",
      deleteScan: "Remove",
    },
  },
};
