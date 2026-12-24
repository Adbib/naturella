import type { Language } from "./translations";

export type ParcelActivityType =
  | "irrigation"
  | "pruning"
  | "fertilizing"
  | "spray"
  | "expense"
  | "harvest";

export interface FarmCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  dbUnavailable: string;
  auth: {
    registerTab: string;
    loginTab: string;
    phoneLabel: string;
    phonePlaceholder: string;
    pinLabel: string;
    pinHint: string;
    fullNameLabel: string;
    regionLabel: string;
    registerButton: string;
    loginButton: string;
    logoutButton: string;
    errors: Record<string, string>;
  };
  alerts: {
    title: string;
    subtitle: string;
    reportsSuffix: string;
    empty: string;
  };
  summary: {
    parcelsCount: string;
    totalTrees: string;
    totalExpenses: string;
    totalRevenue: string;
    netBalance: string;
    currency: string;
  };
  parcels: {
    title: string;
    addTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    cropLabel: string;
    crops: Record<string, string>;
    regionLabel: string;
    regions: Record<string, string>;
    locationLabel: string;
    locationPlaceholder: string;
    searchingPlaces: string;
    noPlacesFound: string;
    areaLabel: string;
    treesLabel: string;
    addButton: string;
    deleteButton: string;
    empty: string;
    checkPlantLink: string;
    weatherLink: string;
    haUnit: string;
    treesUnit: string;
  };
  activities: {
    title: string;
    parcelLabel: string;
    typeLabel: string;
    types: Record<ParcelActivityType, string>;
    titleLabel: string;
    titlePlaceholder: string;
    quantityLabel: string;
    quantityPlaceholder: string;
    costLabel: string;
    revenueLabel: string;
    dateLabel: string;
    addButton: string;
    deleteButton: string;
    empty: string;
  };
  syncedScans: {
    title: string;
    subtitle: string;
    empty: string;
    openDiagnostic: string;
  };
  voice: {
    title: string;
    subtitle: string;
    tapToSpeak: string;
    tapToStop: string;
    recording: string;
    understanding: string;
    replay: string;
    stopAudio: string;
    confirmSave: string;
    cancelRetry: string;
    savedMessage: string;
    offlineNotice: string;
    micUnavailable: string;
    youSaid: string;
    newParcelBadge: string;
    expenseLabel: string;
    revenueLabel: string;
    chooseParcelPrompt: string;
    noParcelsYet: string;
    examplesTitle: string;
    examples: string[];
    crops: Record<string, string>;
    regions: Record<string, string>;
    errors: {
      notConfigured: string;
      rateLimited: string;
      upstreamFailed: string;
    };
  };
}

export const farmCopy: Record<Language, FarmCopy> = {
  ar: {
    meta: {
      title: "سجل الضيعة والقطع الفلاحية — ناتوريلا (Naturella)",
      description:
        "تتبع قطعك الفلاحية، السقي، المصاريف، المحصول، وتنبيهات الآفات الجهوية مجاناً.",
    },
    eyebrow: "سجل الضيعة • مجاني",
    headline: "إدارة قطعك الفلاحية ومصاريف الموسم",
    subtitle:
      "سجل برقم هاتفك ورمز سري بسيط لحفظ قطع البستان، عمليات السقي والتقليم، المصاريف والمداخيل، ومزامنة فحوصات النبات عبر أجهزتك.",
    backHome: "العودة للرئيسية",
    dbUnavailable: "قاعدة البيانات غير متصلة حالياً.",
    auth: {
      registerTab: "حساب فلاح جديد",
      loginTab: "دخول لحسابي",
      phoneLabel: "رقم الهاتف المغربي",
      phonePlaceholder: "06XXXXXXXX",
      pinLabel: "رمز سري (PIN)",
      pinHint: "4 إلى 6 أرقام",
      fullNameLabel: "الاسم الكامل",
      regionLabel: "الجهة / المنطقة",
      registerButton: "إنشاء سجل الضيعة",
      loginButton: "دخول لسجل الضيعة",
      logoutButton: "تسجيل الخروج",
      errors: {
        invalid_phone: "يرجى إدخال رقم هاتف مغربي صحيح (مثال: 0612345678).",
        invalid_pin: "الرمز السري يجب أن يتكون من 4 إلى 6 أرقام.",
        invalid_name: "يرجى إدخال الاسم الكامل.",
        phone_exists: "هذا الرقم مسجل مسبقاً — استعمل تبويب «دخول لحسابي».",
        invalid_credentials: "رقم الهاتف أو الرمز السري غير صحيح.",
      },
    },
    alerts: {
      title: "تنبيهات الآفات والأمراض الجهوية",
      subtitle: "بلاغات مستعجلة رصدها الفلاحون خلال آخر 14 يوماً:",
      reportsSuffix: "حالات مرصودة",
      empty: "لا توجد تنبيهات وبائية مستعجلة في منطقتك حالياً.",
    },
    summary: {
      parcelsCount: "القطع الفلاحية",
      totalTrees: "مجموع الأشجار",
      totalExpenses: "مجموع المصاريف",
      totalRevenue: "مجموع المداخيل",
      netBalance: "الصافي",
      currency: "درهم",
    },
    parcels: {
      title: "قطعي الفلاحية",
      addTitle: "إضافة قطعة أو بستان جديد",
      nameLabel: "اسم القطعة",
      namePlaceholder: "مثال: بستان الزيتون العلوي",
      cropLabel: "نوع الزراعة أو الشجرة",
      crops: {
        olive: "الزيتون",
        almond: "اللوز",
        cherry_apple: "حب الملوك والتفاح والخوخ",
        citrus: "الحوامض (البرتقال، المندرين، الليمون)",
        fig_pomegranate: "التين والرمان",
        date_palm: "نخيل التمر",
        argan: "الأركان",
        grape_vine: "العنب والكروم",
        avocado: "الأفوكادو",
        tomato_veg: "الخضروات (طماطم، فلفل، كوسة...)",
        potato_onion: "البطاطس والبصل",
        watermelon_melon: "الدلاح والبطيخ",
        cereals: "الحبوب (القمح، الشعير، الذرة)",
        legumes: "القطاني (الفول، العدس، الحمص)",
        herbs_aromatic: "الأعشاب العطرية والطبية (الزعتر، إكليل...)",
        forage: "الأعلاف والفصة",
        other: "زراعة أو شجرة أخرى",
      },
      regionLabel: "الجهة / المنطقة",
      regions: {
        atlas: "الأطلس والحوز (أوريكان، أسني، مراكش...)",
        saiss_fez: "سايس وفاس ومكناس",
        gharb_loukkos: "الغرب واللوكوس والقنيطرة",
        souss_haouz: "سوس ماسة (أكادير، تارودانت، تزنيت)",
        oriental_oasis: "الشرق (وجدة، بركان، الناظور)",
        draa_tafilalet: "درعة تافيلالت (الرشيدية، ورزازات، زاكورة)",
        tadla_khenifra: "بني ملال خنيفرة وتادلة",
        casa_settat: "الشاوية دكالة (سطات، الجديدة، برشيد)",
        tangier_rif: "طنجة تطوان الحسيمة والريف",
        sahara_south: "الأقاليم الجنوبية",
      },
      locationLabel: "المدينة أو القرية / الدوار",
      locationPlaceholder: "ابحث عن أي مدينة أو قرية بالمغرب...",
      searchingPlaces: "جاري البحث...",
      noPlacesFound: "لم يتم العثور على هذا الاسم — يمكنك كتابته يدوياً.",
      areaLabel: "المساحة (هكتار)",
      treesLabel: "عدد الأشجار",
      addButton: "إضافة القطعة",
      deleteButton: "حذف",
      empty: "لم تضف أي قطعة بعد. ابدأ بإضافة بستانك أو قطعة الزرع.",
      checkPlantLink: "فحص نبتة",
      weatherLink: "الطقس والسقي",
      haUnit: "هكتار",
      treesUnit: "شجرة",
    },
    activities: {
      title: "سجل العمليات والمصاريف والمحصول",
      parcelLabel: "القطعة",
      typeLabel: "نوع العملية",
      types: {
        irrigation: "سقي بالتنقيط",
        pruning: "تقليم / زبير",
        fertilizing: "تسميد / غبار",
        spray: "معالجة / رش",
        expense: "مصاريف ويد عاملة",
        harvest: "جني / محصول",
      },
      titleLabel: "التفاصيل",
      titlePlaceholder: "مثال: سقي 3 ساعات أو جني 450 كغ",
      quantityLabel: "الكمية (اختياري)",
      quantityPlaceholder: "مثال: 450 كغ / 3 ساعات",
      costLabel: "المصاريف (درهم)",
      revenueLabel: "المداخيل (درهم)",
      dateLabel: "التاريخ",
      addButton: "تسجيل العملية",
      deleteButton: "حذف",
      empty: "لا توجد عمليات مسجلة بعد.",
    },
    syncedScans: {
      title: "فحوصات النبات المحفوظة في حسابك",
      subtitle: "تظهر تلقائياً عند دخولك من أي هاتف.",
      empty: "لا توجد فحوصات مرتبطة بحسابك بعد.",
      openDiagnostic: "فحص جديد بالكاميرا",
    },
    voice: {
      title: "سجّل بالصوت بلا ما تكتب",
      subtitle:
        "ضغط على الميكروفون وهضر بالدارجة أو الفرنسية. تقدر تزيد أرض، مصروف، سقي، أو بيع محصول.",
      tapToSpeak: "ضغط هنا وهضر",
      tapToStop: "ضغط باش توقف",
      recording: "كنسمعك دابا... هضر على خاطرك",
      understanding: "كنفهم شنو قلتي...",
      replay: "عاود سمع",
      stopAudio: "وقف الصوت",
      confirmSave: "نعم، سجّلها",
      cancelRetry: "لا، عاود هضر",
      savedMessage: "تم التسجيل بنجاح!",
      offlineNotice:
        "خاصك الأنترنيت باش يفهم الصوت. ملي يرجع الأنترنيت عاود جرب.",
      micUnavailable:
        "ما قدرناش نفتحو الميكروفون. عطيه الإذن من المتصفح وجرب مرة أخرى.",
      youSaid: "سمعنا منك:",
      newParcelBadge: "أرض / قطعة جديدة",
      expenseLabel: "مصروف",
      revenueLabel: "مدخول / بيع",
      chooseParcelPrompt: "اختار القطعة لي بغيتي تسجّل فيها:",
      noParcelsYet:
        "ما عندكش قطعة مسجّلة باقي. قول مثلا: زيد أرض ديال الزيتون فيها 50 شجرة.",
      examplesTitle: "أمثلة تقدر تقولها:",
      examples: [
        "خلصت 200 درهم في الغبار",
        "سقيت الزيتون 3 ساعات اليوم",
        "بعت الزيتون ب 1500 درهم",
        "زيد أرض جديدة ديال اللوز فيها 40 شجرة",
      ],
      crops: {
        olive: "الزيتون",
        almond: "اللوز",
        cherry_apple: "حب الملوك والتفاح",
        citrus: "الحوامض / الليمون",
        fig_pomegranate: "التين والرمان",
        tomato_veg: "الخضر والطماطم",
        cereals: "الحبوب (القمح / الشعير)",
      },
      regions: {
        atlas: "الأطلس",
        saiss_fez: "سايس / فاس / مكناس",
        gharb_loukkos: "الغرب / اللوكوس",
        souss_haouz: "سوس / الحوز",
        oriental_oasis: "الشرق / الواحات",
      },
      errors: {
        notConfigured: "خدمة الصوت غير مفعّلة حالياً.",
        rateLimited: "وصّلنا للحد المؤقت. جرب من بعد شوية.",
        upstreamFailed: "ما قدرناش نفهمو الصوت دابا. عاود هضر بصوت واضح.",
      },
    },
  },
  fr: {
    meta: {
      title: "Carnet de Ferme & Parcelles — Naturella",
      description:
        "Suivez vos parcelles, l'irrigation, les dépenses, les récoltes et les alertes phytosanitaires régionales au Maroc.",
    },
    eyebrow: "CARNET DE PARCELLE • GRATUIT",
    headline: "Suivi des parcelles, coûts et récoltes",
    subtitle:
      "Connectez-vous avec votre téléphone et un code PIN pour enregistrer vos vergers, interventions, charges, récoltes et synchroniser vos diagnostics.",
    backHome: "Retour à l'accueil",
    dbUnavailable: "Base de données momentanément indisponible.",
    auth: {
      registerTab: "Nouveau compte",
      loginTab: "Connexion",
      phoneLabel: "Téléphone marocain",
      phonePlaceholder: "06XXXXXXXX",
      pinLabel: "Code PIN",
      pinHint: "4 à 6 chiffres",
      fullNameLabel: "Nom complet",
      regionLabel: "Région",
      registerButton: "Créer mon carnet",
      loginButton: "Ouvrir mon carnet",
      logoutButton: "Déconnexion",
      errors: {
        invalid_phone: "Numéro de téléphone marocain invalide (ex : 0612345678).",
        invalid_pin: "Le code PIN doit contenir 4 à 6 chiffres.",
        invalid_name: "Veuillez saisir votre nom complet.",
        phone_exists: "Ce numéro existe déjà — utilisez l'onglet Connexion.",
        invalid_credentials: "Téléphone ou code PIN incorrect.",
      },
    },
    alerts: {
      title: "Alertes phytosanitaires régionales",
      subtitle: "Signalements urgents observés ces 14 derniers jours :",
      reportsSuffix: "signalements",
      empty: "Aucune alerte urgente récente dans votre zone.",
    },
    summary: {
      parcelsCount: "Parcelles",
      totalTrees: "Arbres",
      totalExpenses: "Dépenses",
      totalRevenue: "Recettes",
      netBalance: "Solde net",
      currency: "MAD",
    },
    parcels: {
      title: "Mes parcelles",
      addTitle: "Ajouter une parcelle ou un verger",
      nameLabel: "Nom de la parcelle",
      namePlaceholder: "Ex : Verger Olivier Nord",
      cropLabel: "Culture ou arbre",
      crops: {
        olive: "Olivier",
        almond: "Amandier",
        cherry_apple: "Cerisier, pommier, pêcher",
        citrus: "Agrumes (oranger, clémentinier, citronnier)",
        fig_pomegranate: "Figuier & grenadier",
        date_palm: "Palmier dattier",
        argan: "Arganier",
        grape_vine: "Vigne & raisin",
        avocado: "Avocatier",
        tomato_veg: "Maraîchage (tomate, poivron, courgette...)",
        potato_onion: "Pomme de terre & oignon",
        watermelon_melon: "Pastèque & melon",
        cereals: "Céréales (blé, orge, maïs)",
        legumes: "Légumineuses (fève, lentille, pois chiche)",
        herbs_aromatic: "Plantes aromatiques & médicinales",
        forage: "Fourrages & luzerne",
        other: "Autre culture",
      },
      regionLabel: "Région",
      regions: {
        atlas: "Atlas & Al Haouz (Ouirgane, Asni, Marrakech)",
        saiss_fez: "Saïss, Fès & Meknès",
        gharb_loukkos: "Gharb, Loukkos & Kénitra",
        souss_haouz: "Souss-Massa (Agadir, Taroudant, Tiznit)",
        oriental_oasis: "Oriental (Oujda, Berkane, Nador)",
        draa_tafilalet: "Drâa-Tafilalet (Errachidia, Ouarzazate, Zagora)",
        tadla_khenifra: "Béni Mellal-Khénifra & Tadla",
        casa_settat: "Casablanca-Settat & Doukkala",
        tangier_rif: "Tanger-Tétouan-Al Hoceïma",
        sahara_south: "Régions du Sud",
      },
      locationLabel: "Ville, village ou commune",
      locationPlaceholder: "Rechercher une ville ou un village du Maroc...",
      searchingPlaces: "Recherche...",
      noPlacesFound: "Aucune localité trouvée — vous pouvez la saisir librement.",
      areaLabel: "Surface (ha)",
      treesLabel: "Nombre d'arbres",
      addButton: "Ajouter la parcelle",
      deleteButton: "Supprimer",
      empty: "Aucune parcelle enregistrée pour le moment.",
      checkPlantLink: "Diagnostic",
      weatherLink: "Météo & Eau",
      haUnit: "ha",
      treesUnit: "arbres",
    },
    activities: {
      title: "Journal des travaux, charges & récoltes",
      parcelLabel: "Parcelle",
      typeLabel: "Type",
      types: {
        irrigation: "Irrigation goutte-à-goutte",
        pruning: "Taille",
        fertilizing: "Fertilisation / Compost",
        spray: "Traitement",
        expense: "Dépense / Main-d'œuvre",
        harvest: "Récolte",
      },
      titleLabel: "Libellé",
      titlePlaceholder: "Ex : Arrosage 3h ou Récolte 450 kg",
      quantityLabel: "Quantité (optionnel)",
      quantityPlaceholder: "Ex : 450 kg / 3h",
      costLabel: "Coût (MAD)",
      revenueLabel: "Recette (MAD)",
      dateLabel: "Date",
      addButton: "Enregistrer",
      deleteButton: "Supprimer",
      empty: "Aucune opération enregistrée.",
    },
    syncedScans: {
      title: "Diagnostics synchronisés",
      subtitle: "Accessibles sur tous vos appareils.",
      empty: "Aucun diagnostic lié à ce compte.",
      openDiagnostic: "Nouveau diagnostic",
    },
    voice: {
      title: "Ajoutez tout par la voix, sans formulaire",
      subtitle:
        "Appuyez sur le micro et parlez en darija ou en français : dépense, terrain, irrigation ou récolte.",
      tapToSpeak: "Appuyer pour parler",
      tapToStop: "Appuyer pour arrêter",
      recording: "Écoute en cours… parlez naturellement",
      understanding: "Compréhension de votre message…",
      replay: "Réécouter",
      stopAudio: "Arrêter le son",
      confirmSave: "Oui, enregistrer",
      cancelRetry: "Non, réessayer",
      savedMessage: "Enregistré avec succès !",
      offlineNotice:
        "Une connexion internet est nécessaire pour comprendre la voix.",
      micUnavailable:
        "Microphone indisponible. Autorisez l'accès au micro dans votre navigateur.",
      youSaid: "Vous avez dit :",
      newParcelBadge: "Nouvelle parcelle",
      expenseLabel: "Dépense",
      revenueLabel: "Recette / Vente",
      chooseParcelPrompt: "Choisissez la parcelle concernée :",
      noParcelsYet:
        "Aucune parcelle encore. Dites par exemple : ajoute un verger d'oliviers de 50 arbres.",
      examplesTitle: "Exemples à dire :",
      examples: [
        "J'ai dépensé 200 dirhams pour l'engrais",
        "Arrosage des oliviers 3 heures aujourd'hui",
        "Vente d'olives pour 1500 dirhams",
        "Ajoute une parcelle d'amandiers avec 40 arbres",
      ],
      crops: {
        olive: "Olivier",
        almond: "Amandier",
        cherry_apple: "Cerisier & Pommier",
        citrus: "Agrumes",
        fig_pomegranate: "Figuier & Grenadier",
        tomato_veg: "Tomates & Maraîchage",
        cereals: "Céréales",
      },
      regions: {
        atlas: "Atlas",
        saiss_fez: "Saïss / Fès / Meknès",
        gharb_loukkos: "Gharb / Loukkos",
        souss_haouz: "Souss / Haouz",
        oriental_oasis: "Oriental / Oasis",
      },
      errors: {
        notConfigured: "Le service vocal n'est pas configuré pour le moment.",
        rateLimited: "Limite temporaire atteinte. Réessayez dans un instant.",
        upstreamFailed: "Impossible de comprendre l'audio. Réessayez clairement.",
      },
    },
  },
  en: {
    meta: {
      title: "Farm Parcel Log & Cooperative Alerts — Naturella",
      description:
        "Track your orchard parcels, drip irrigation, expenses, harvest yields, and regional pest alerts in Morocco.",
    },
    eyebrow: "FARM LEDGER • FREE",
    headline: "Manage parcels, field tasks & harvest balance",
    subtitle:
      "Sign in with your phone number and a simple PIN to log orchard parcels, irrigation runs, expenses, and yields, and sync your plant scans across devices.",
    backHome: "Back to home",
    dbUnavailable: "Database is temporarily unavailable.",
    auth: {
      registerTab: "New farmer account",
      loginTab: "Sign in",
      phoneLabel: "Moroccan phone number",
      phonePlaceholder: "06XXXXXXXX",
      pinLabel: "PIN code",
      pinHint: "4 to 6 digits",
      fullNameLabel: "Full name",
      regionLabel: "Region",
      registerButton: "Create farm ledger",
      loginButton: "Open farm ledger",
      logoutButton: "Sign out",
      errors: {
        invalid_phone: "Please enter a valid Moroccan phone number (e.g., 0612345678).",
        invalid_pin: "PIN must be 4 to 6 digits.",
        invalid_name: "Please enter your full name.",
        phone_exists: "This phone is already registered — switch to Sign in.",
        invalid_credentials: "Incorrect phone number or PIN.",
      },
    },
    alerts: {
      title: "Regional pest & disease early warnings",
      subtitle: "Urgent cases reported by farmers in the past 14 days:",
      reportsSuffix: "reports",
      empty: "No urgent regional outbreaks reported right now.",
    },
    summary: {
      parcelsCount: "Parcels",
      totalTrees: "Total trees",
      totalExpenses: "Expenses",
      totalRevenue: "Revenue",
      netBalance: "Net balance",
      currency: "MAD",
    },
    parcels: {
      title: "My parcels",
      addTitle: "Add a new parcel or orchard",
      nameLabel: "Parcel name",
      namePlaceholder: "e.g., Upper Olive Grove",
      cropLabel: "Crop or tree",
      crops: {
        olive: "Olive",
        almond: "Almond",
        cherry_apple: "Cherry, apple & peach",
        citrus: "Citrus (orange, clementine, lemon)",
        fig_pomegranate: "Fig & pomegranate",
        date_palm: "Date palm",
        argan: "Argan",
        grape_vine: "Grapevine",
        avocado: "Avocado",
        tomato_veg: "Vegetables (tomato, pepper, zucchini...)",
        potato_onion: "Potato & onion",
        watermelon_melon: "Watermelon & melon",
        cereals: "Cereals (wheat, barley, corn)",
        legumes: "Pulses (fava bean, lentil, chickpea)",
        herbs_aromatic: "Aromatic & medicinal herbs",
        forage: "Forage & alfalfa",
        other: "Other crop",
      },
      regionLabel: "Region",
      regions: {
        atlas: "Atlas & Al Haouz (Ouirgane, Asni, Marrakech)",
        saiss_fez: "Saïss, Fez & Meknes",
        gharb_loukkos: "Gharb, Loukkos & Kenitra",
        souss_haouz: "Souss-Massa (Agadir, Taroudant, Tiznit)",
        oriental_oasis: "Oriental (Oujda, Berkane, Nador)",
        draa_tafilalet: "Drâa-Tafilalet (Errachidia, Ouarzazate, Zagora)",
        tadla_khenifra: "Béni Mellal-Khénifra & Tadla",
        casa_settat: "Casablanca-Settat & Doukkala",
        tangier_rif: "Tangier-Tetouan-Al Hoceima",
        sahara_south: "Southern Regions",
      },
      locationLabel: "City, town, or village",
      locationPlaceholder: "Search any Moroccan city or village...",
      searchingPlaces: "Searching...",
      noPlacesFound: "No match found — you can keep typing it manually.",
      areaLabel: "Area (ha)",
      treesLabel: "Tree count",
      addButton: "Add parcel",
      deleteButton: "Delete",
      empty: "No parcels yet. Add your first orchard or field parcel.",
      checkPlantLink: "Check plant",
      weatherLink: "Weather & Drip",
      haUnit: "ha",
      treesUnit: "trees",
    },
    activities: {
      title: "Field tasks, expenses & harvest log",
      parcelLabel: "Parcel",
      typeLabel: "Type",
      types: {
        irrigation: "Drip irrigation",
        pruning: "Pruning",
        fertilizing: "Fertilizing / Compost",
        spray: "Treatment / Spray",
        expense: "Expense / Labor",
        harvest: "Harvest",
      },
      titleLabel: "Description",
      titlePlaceholder: "e.g., 3h drip run or 450 kg harvest",
      quantityLabel: "Quantity (optional)",
      quantityPlaceholder: "e.g., 450 kg / 3h",
      costLabel: "Cost (MAD)",
      revenueLabel: "Revenue (MAD)",
      dateLabel: "Date",
      addButton: "Log entry",
      deleteButton: "Delete",
      empty: "No activity entries yet.",
    },
    syncedScans: {
      title: "Synced plant diagnostics",
      subtitle: "Available across any phone you sign in from.",
      empty: "No plant scans linked to your account yet.",
      openDiagnostic: "New camera scan",
    },
    voice: {
      title: "Add anything by voice — no forms needed",
      subtitle:
        "Tap the big microphone and speak naturally to add a land parcel, expense, irrigation, or harvest.",
      tapToSpeak: "Tap to speak",
      tapToStop: "Tap to stop",
      recording: "Listening… speak naturally",
      understanding: "Understanding what you said…",
      replay: "Listen again",
      stopAudio: "Stop audio",
      confirmSave: "Yes, save it",
      cancelRetry: "No, try again",
      savedMessage: "Saved successfully!",
      offlineNotice:
        "Internet is needed to understand voice commands. Please reconnect and try again.",
      micUnavailable:
        "Microphone unavailable. Please allow microphone access in your browser.",
      youSaid: "We heard:",
      newParcelBadge: "New land / parcel",
      expenseLabel: "Expense",
      revenueLabel: "Revenue / Sale",
      chooseParcelPrompt: "Tap the parcel for this entry:",
      noParcelsYet:
        "You have no parcels yet. Try saying: add a new olive grove with 50 trees.",
      examplesTitle: "Examples you can say:",
      examples: [
        "I spent 200 dirhams on fertilizer",
        "Watered olives for 3 hours today",
        "Sold olives for 1500 dirhams",
        "Add an almond field with 40 trees",
      ],
      crops: {
        olive: "Olive",
        almond: "Almond",
        cherry_apple: "Cherry & Apple",
        citrus: "Citrus",
        fig_pomegranate: "Fig & Pomegranate",
        tomato_veg: "Tomatoes & Vegetables",
        cereals: "Cereals",
      },
      regions: {
        atlas: "Atlas",
        saiss_fez: "Saiss / Fez / Meknes",
        gharb_loukkos: "Gharb / Loukkos",
        souss_haouz: "Souss / Haouz",
        oriental_oasis: "Oriental / Oasis",
      },
      errors: {
        notConfigured: "Voice service is not configured right now.",
        rateLimited: "Temporary limit reached. Please try again shortly.",
        upstreamFailed: "Could not understand the audio. Please try again clearly.",
      },
    },
  },
};
