import type { Language } from "../i18n/translations";

export const LIVESTOCK_SPECIES = [
  "sheep",
  "goat",
  "cow",
  "poultry",
  "equine",
  "rabbit",
  "beehive",
  "other",
] as const;

export type LivestockSpecies = (typeof LIVESTOCK_SPECIES)[number];

export const LIVESTOCK_EVENT_TYPES = [
  "feed",
  "purchase",
  "vet",
  "vaccination",
  "sale",
  "milk_eggs",
  "birth",
  "death",
  "other",
] as const;

export type LivestockEventType = (typeof LIVESTOCK_EVENT_TYPES)[number];

export interface LivestockGroupItem {
  id: string;
  name: string;
  species: LivestockSpecies;
  count: number;
  breed: string | null;
  region: string | null;
  notes: string | null;
  createdAt: string;
}

export interface LivestockEventItem {
  id: string;
  groupId: string;
  type: LivestockEventType;
  title: string;
  headCountDelta: number;
  costMad: number;
  revenueMad: number;
  date: string;
  nextDueDate: string | null;
}

export function normalizeLivestockSpecies(raw: unknown): LivestockSpecies {
  const value = String(raw || "").trim().toLowerCase();
  if ((LIVESTOCK_SPECIES as readonly string[]).includes(value)) {
    return value as LivestockSpecies;
  }
  return "sheep";
}

export function normalizeLivestockEventType(raw: unknown): LivestockEventType {
  const value = String(raw || "").trim().toLowerCase();
  if ((LIVESTOCK_EVENT_TYPES as readonly string[]).includes(value)) {
    return value as LivestockEventType;
  }
  return "feed";
}

/**
 * Safely applies a headcount change (births +, sales/losses -) without going below 0.
 */
export function applyHeadCountDelta(currentCount: number, delta: number): number {
  const safeCurrent = Number.isFinite(currentCount) ? Math.max(0, Math.round(currentCount)) : 0;
  const safeDelta = Number.isFinite(delta) ? Math.round(delta) : 0;
  return Math.max(0, safeCurrent + safeDelta);
}

/**
 * Returns upcoming vaccination/vet reminders due within the next `windowDays`
 * (including overdue reminders from the past 3 days).
 */
export function getUpcomingLivestockReminders(
  events: LivestockEventItem[],
  now = new Date(),
  windowDays = 14
): LivestockEventItem[] {
  const minTs = now.getTime() - 3 * 24 * 60 * 60 * 1000;
  const maxTs = now.getTime() + windowDays * 24 * 60 * 60 * 1000;

  return events
    .filter((ev) => {
      if (!ev.nextDueDate) return false;
      const dueTs = new Date(ev.nextDueDate).getTime();
      return Number.isFinite(dueTs) && dueTs >= minTs && dueTs <= maxTs;
    })
    .sort((a, b) => (a.nextDueDate || "").localeCompare(b.nextDueDate || ""));
}

export const SPECIES_EMOJI: Record<LivestockSpecies, string> = {
  sheep: "🐑",
  goat: "🐐",
  cow: "🐄",
  poultry: "🐔",
  equine: "🐴",
  rabbit: "🐇",
  beehive: "🐝",
  other: "🐾",
};

export interface LivestockCopy {
  tabLabel: string;
  parcelsTabLabel: string;
  summaryAnimals: string;
  title: string;
  subtitle: string;
  addGroupTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  speciesLabel: string;
  countLabel: string;
  breedLabel: string;
  breedPlaceholder: string;
  addGroupButton: string;
  deleteButton: string;
  emptyGroups: string;
  headUnit: string;
  hiveUnit: string;
  remindersTitle: string;
  dueLabel: string;
  eventFormTitle: string;
  groupLabel: string;
  eventTypeLabel: string;
  eventTitleLabel: string;
  eventTitlePlaceholder: string;
  deltaLabel: string;
  deltaHint: string;
  costLabel: string;
  revenueLabel: string;
  dateLabel: string;
  nextDueLabel: string;
  addEventButton: string;
  eventsTitle: string;
  emptyEvents: string;
  needGroupFirst: string;
  modeExpense: string;
  modeSale: string;
  modeCare: string;
  quickExpense: string;
  quickSale: string;
  groupExpenses: string;
  groupRevenue: string;
  groupNet: string;
  savedBadge: string;
  saveError: string;
  amountPlaceholder: string;
  titlePlaceholderExpense: string;
  titlePlaceholderSale: string;
  titlePlaceholderCare: string;
  soldCountHint: string;
  boughtCountHint: string;
  currency: string;
  species: Record<LivestockSpecies, string>;
  eventTypes: Record<LivestockEventType, string>;
}

export const livestockCopy: Record<Language, LivestockCopy> = {
  ar: {
    tabLabel: "الماشية والحيوانات",
    parcelsTabLabel: "القطع والمحاصيل",
    summaryAnimals: "مجموع الرؤوس / الخلايا",
    title: "قطيعك والحيوانات في الضيعة",
    subtitle:
      "تتبع الأغنام، الماعز، الأبقار، الدواجن، الدواب أو خلايا النحل — مع تذكيرات التلقيح، مصاريف العلف ومداخيل البيع والحليب.",
    addGroupTitle: "إضافة قطيع أو نوع حيوانات جديد",
    nameLabel: "الاسم / المجموعة",
    namePlaceholder: "مثال: نعاج الصردي أو أبقار الحليب",
    speciesLabel: "نوع الحيوان",
    countLabel: "العدد",
    breedLabel: "السلالة (اختياري)",
    breedPlaceholder: "مثال: الصردي / تمحضيت",
    addGroupButton: "إضافة المجموعة",
    deleteButton: "حذف",
    emptyGroups: "لم تضف أي حيوانات بعد. أضف الغنم أو الأبقار أو الدواجن لتتبعها.",
    headUnit: "رأس",
    hiveUnit: "خلية",
    remindersTitle: "تذكيرات التلقيح والبيطري القريبة",
    dueLabel: "موعد الاستحقاق:",
    eventFormTitle: "تسجيل علف، تلقيح، ولادة أو بيع",
    groupLabel: "المجموعة",
    eventTypeLabel: "نوع العملية",
    eventTitleLabel: "الوصف",
    eventTitlePlaceholder: "مثال: كيس شعير أو تلقيح الجدري أو بيع خروف",
    deltaLabel: "تغيير العدد (اختياري)",
    deltaHint: "مثال: +2 للولادة، -1 للبيع أو النفوق",
    costLabel: "المصروف (درهم)",
    revenueLabel: "المدخول (درهم)",
    dateLabel: "التاريخ",
    nextDueLabel: "تاريخ التذكير القادم (اختياري)",
    addEventButton: "تسجيل العملية",
    eventsTitle: "سجل أحداث الماشية والمصاريف",
    emptyEvents: "لا توجد أحداث مسجلة للماشية بعد.",
    needGroupFirst:
      "أضف أولاً مجموعة حيوانات (مثل: أغنام أو أبقار) لتتمكن من تسجيل المصاريف والمبيعات.",
    modeExpense: "مصروف",
    modeSale: "بيع / مدخول",
    modeCare: "تلقيح / ولادة / عناية",
    quickExpense: "+ مصروف",
    quickSale: "+ بيع",
    groupExpenses: "مصاريف الماشية",
    groupRevenue: "مبيعات ومداخيل الماشية",
    groupNet: "صافي الماشية",
    savedBadge: "تم التسجيل بنجاح!",
    saveError: "تعذر حفظ العملية. تحقق من البيانات أو من اتصال قاعدة البيانات.",
    amountPlaceholder: "مثال: 500",
    titlePlaceholderExpense: "مثال: كيس شعير، دواء بيطري، أو شراء خروف",
    titlePlaceholderSale: "مثال: بيع خروفين، حليب، بيض أو عسل",
    titlePlaceholderCare: "مثال: تلقيح الجدري أو ولادة خروفين",
    soldCountHint: "عدد المباعة (ينقص من القطيع تلقائياً)",
    boughtCountHint: "عدد المشتراة (يُضاف للقطيع تلقائياً)",
    currency: "درهم",
    species: {
      sheep: "أغنام / نعاج",
      goat: "ماعز",
      cow: "أبقار",
      poultry: "دواجن",
      equine: "خيل / بغال / حمير",
      rabbit: "أرانب",
      beehive: "خلايا نحل",
      other: "حيوانات أخرى",
    },
    eventTypes: {
      feed: "علف وتبن",
      purchase: "شراء حيوانات",
      vet: "طبيب بيطري / دواء",
      vaccination: "تلقيح / وقاية",
      birth: "ولادة جديدة",
      sale: "بيع حيوانات",
      milk_eggs: "مدخول حليب / بيض / عسل",
      death: "نفوق / خسارة",
      other: "أخرى",
    },
  },
  fr: {
    tabLabel: "Élevage & Animaux",
    parcelsTabLabel: "Parcelles & Cultures",
    summaryAnimals: "Animaux / Ruches",
    title: "Votre cheptel & animaux de la ferme",
    subtitle:
      "Suivez moutons, chèvres, vaches, volailles, équidés ou ruches — avec rappels de vaccination, frais d'aliments et revenus de vente ou lait.",
    addGroupTitle: "Ajouter un troupeau ou groupe d'animaux",
    nameLabel: "Nom du groupe",
    namePlaceholder: "Ex. Brebis Sardi ou Vaches laitières",
    speciesLabel: "Espèce",
    countLabel: "Effectif",
    breedLabel: "Race (optionnel)",
    breedPlaceholder: "Ex. Sardi / Timahdite",
    addGroupButton: "Ajouter le groupe",
    deleteButton: "Supprimer",
    emptyGroups:
      "Aucun animal enregistré pour le moment. Ajoutez vos moutons, vaches ou volailles.",
    headUnit: "tête(s)",
    hiveUnit: "ruche(s)",
    remindersTitle: "Rappels vaccination & vétérinaire",
    dueLabel: "Prévu le :",
    eventFormTitle: "Enregistrer aliment, soin, naissance ou vente",
    groupLabel: "Groupe",
    eventTypeLabel: "Type d'événement",
    eventTitleLabel: "Détails",
    eventTitlePlaceholder: "Ex. Sac d'orge, vaccin ou vente d'agneau",
    deltaLabel: "Variation d'effectif (optionnel)",
    deltaHint: "Ex. +2 naissance, -1 vente ou perte",
    costLabel: "Dépense (MAD)",
    revenueLabel: "Recette (MAD)",
    dateLabel: "Date",
    nextDueLabel: "Prochain rappel (optionnel)",
    addEventButton: "Enregistrer",
    eventsTitle: "Historique élevage & finances",
    emptyEvents: "Aucun événement d'élevage enregistré.",
    needGroupFirst:
      "Ajoutez d'abord un troupeau ou groupe d'animaux pour enregistrer vos dépenses et ventes.",
    modeExpense: "Dépense",
    modeSale: "Vente / Recette",
    modeCare: "Soin / Naissance",
    quickExpense: "+ Dépense",
    quickSale: "+ Vente",
    groupExpenses: "Dépenses élevage",
    groupRevenue: "Ventes & revenus élevage",
    groupNet: "Solde élevage",
    savedBadge: "Enregistré !",
    saveError: "Impossible d'enregistrer. Vérifiez les champs ou la base de données.",
    amountPlaceholder: "Ex. 500",
    titlePlaceholderExpense: "Ex. Sac d'orge, vétérinaire ou achat d'agneau",
    titlePlaceholderSale: "Ex. Vente de 2 agneaux, lait, œufs ou miel",
    titlePlaceholderCare: "Ex. Vaccin ou naissance de 2 agneaux",
    soldCountHint: "Nombre vendu (déduit automatiquement)",
    boughtCountHint: "Nombre acheté (ajouté automatiquement)",
    currency: "MAD",
    species: {
      sheep: "Moutons / Brebis",
      goat: "Chèvres",
      cow: "Vaches / Bovins",
      poultry: "Volailles",
      equine: "Ânes / Mulets / Chevaux",
      rabbit: "Lapins",
      beehive: "Ruches (Apiculture)",
      other: "Autres animaux",
    },
    eventTypes: {
      feed: "Alimentation / Fourrage",
      purchase: "Achat d'animaux",
      vet: "Soin vétérinaire",
      vaccination: "Vaccination / Vermifuge",
      birth: "Naissance",
      sale: "Vente d'animaux",
      milk_eggs: "Revenu lait / œufs / miel",
      death: "Perte / Mortalité",
      other: "Autre",
    },
  },
  en: {
    tabLabel: "Livestock & Animals",
    parcelsTabLabel: "Parcels & Crops",
    summaryAnimals: "Total head / hives",
    title: "Your Farm Livestock & Animals",
    subtitle:
      "Track sheep, goats, cows, poultry, working animals, or beehives — with vaccination reminders, feed costs, and milk/sales revenue.",
    addGroupTitle: "Add a herd, flock, or animal group",
    nameLabel: "Group name",
    namePlaceholder: "e.g. Sardi Sheep or Dairy Cows",
    speciesLabel: "Animal type",
    countLabel: "Count",
    breedLabel: "Breed (optional)",
    breedPlaceholder: "e.g. Sardi / Timahdite",
    addGroupButton: "Add group",
    deleteButton: "Delete",
    emptyGroups:
      "No animals added yet. Add your sheep, goats, cows, or poultry to track them.",
    headUnit: "head",
    hiveUnit: "hive(s)",
    remindersTitle: "Upcoming Vaccination & Vet Reminders",
    dueLabel: "Due:",
    eventFormTitle: "Log feed, vet care, birth, or sale",
    groupLabel: "Group",
    eventTypeLabel: "Event type",
    eventTitleLabel: "Description",
    eventTitlePlaceholder: "e.g. Barley feed, vaccine, or lamb sale",
    deltaLabel: "Headcount change (optional)",
    deltaHint: "e.g. +2 birth, -1 sold or lost",
    costLabel: "Cost (MAD)",
    revenueLabel: "Revenue (MAD)",
    dateLabel: "Date",
    nextDueLabel: "Next reminder date (optional)",
    addEventButton: "Log event",
    eventsTitle: "Livestock Activity & Financial Log",
    emptyEvents: "No livestock events recorded yet.",
    needGroupFirst:
      "Add an animal group first (e.g. Sheep or Cows) to start logging expenses and sales.",
    modeExpense: "Expense",
    modeSale: "Sale / Income",
    modeCare: "Care / Birth",
    quickExpense: "+ Expense",
    quickSale: "+ Sale",
    groupExpenses: "Livestock expenses",
    groupRevenue: "Livestock sales & income",
    groupNet: "Livestock net",
    savedBadge: "Saved!",
    saveError: "Could not save event. Please check fields and database connection.",
    amountPlaceholder: "e.g. 500",
    titlePlaceholderExpense: "e.g. Barley feed, vet bill, or buying a lamb",
    titlePlaceholderSale: "e.g. Sold 2 lambs, milk, eggs, or honey",
    titlePlaceholderCare: "e.g. Sheep pox vaccine or 2 newborn lambs",
    soldCountHint: "Head sold (auto-subtracted from count)",
    boughtCountHint: "Head bought (auto-added to count)",
    currency: "MAD",
    species: {
      sheep: "Sheep",
      goat: "Goats",
      cow: "Cows / Cattle",
      poultry: "Poultry",
      equine: "Donkeys / Mules / Horses",
      rabbit: "Rabbits",
      beehive: "Beehives",
      other: "Other animals",
    },
    eventTypes: {
      feed: "Feed & fodder",
      purchase: "Animal purchase",
      vet: "Vet & medicine",
      vaccination: "Vaccination / deworming",
      birth: "New birth",
      sale: "Animal sale",
      milk_eggs: "Milk / eggs / honey income",
      death: "Loss / mortality",
      other: "Other",
    },
  },
};
