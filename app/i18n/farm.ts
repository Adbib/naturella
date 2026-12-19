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
    regionLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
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
      cropLabel: "نوع الزراعة",
      regionLabel: "المنطقة",
      locationLabel: "الدوار / الجماعة (اختياري)",
      locationPlaceholder: "مثال: أوريكان",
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
      cropLabel: "Culture",
      regionLabel: "Région",
      locationLabel: "Commune / Douar (optionnel)",
      locationPlaceholder: "Ex : Ouirgane",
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
      cropLabel: "Crop",
      regionLabel: "Region",
      locationLabel: "Town / Village (optional)",
      locationPlaceholder: "e.g., Ouirgane",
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
  },
};
