import type { Language } from "../i18n/translations";

export const MOROCCO_REGION_IDS = [
  "tanger_tetouan_al_hoceima",
  "oriental",
  "fes_meknes",
  "rabat_sale_kenitra",
  "beni_mellal_khenifra",
  "casablanca_settat",
  "marrakech_safi",
  "draa_tafilalet",
  "souss_massa",
  "guelmim_oued_noun",
  "laayoune_sakia_el_hamra",
  "dakhla_oued_ed_dahab",
] as const;

export type MoroccanRegionId = (typeof MOROCCO_REGION_IDS)[number];

export interface MoroccanRegionCoords {
  id: MoroccanRegionId;
  latitude: number;
  longitude: number;
}

/**
 * All 12 official administrative regions of Morocco (since the 2015 reform),
 * ordered North to South with representative agricultural hub coordinates.
 */
export const MOROCCAN_REGIONS: MoroccanRegionCoords[] = [
  { id: "tanger_tetouan_al_hoceima", latitude: 35.57, longitude: -5.37 }, // Tétouan / Tanger / Loukkos north
  { id: "oriental", latitude: 34.68, longitude: -1.91 }, // Oujda / Berkane
  { id: "fes_meknes", latitude: 34.033, longitude: -5.0 }, // Fès / Meknès / Saïss
  { id: "rabat_sale_kenitra", latitude: 34.261, longitude: -6.58 }, // Kénitra / Gharb / Rabat
  { id: "beni_mellal_khenifra", latitude: 32.337, longitude: -6.349 }, // Béni Mellal / Tadla / Khénifra
  { id: "casablanca_settat", latitude: 33.0, longitude: -7.62 }, // Settat / Chaouia / Casablanca
  { id: "marrakech_safi", latitude: 31.63, longitude: -8.01 }, // Marrakech / Al Haouz / Ouirgane / Safi
  { id: "draa_tafilalet", latitude: 31.931, longitude: -4.424 }, // Errachidia / Tafilalet / Drâa
  { id: "souss_massa", latitude: 30.427, longitude: -9.598 }, // Agadir / Taroudant / Souss-Massa
  { id: "guelmim_oued_noun", latitude: 28.987, longitude: -10.057 }, // Guelmim / Oued Noun
  { id: "laayoune_sakia_el_hamra", latitude: 27.153, longitude: -13.203 }, // Laâyoune / Sakia El Hamra
  { id: "dakhla_oued_ed_dahab", latitude: 23.685, longitude: -15.958 }, // Dakhla / Oued Ed-Dahab
];

export const MOROCCO_REGION_LABELS: Record<
  MoroccanRegionId,
  Record<Language, string>
> = {
  tanger_tetouan_al_hoceima: {
    ar: "طنجة - تطوان - الحسيمة",
    fr: "Tanger-Tétouan-Al Hoceïma",
    en: "Tanger-Tetouan-Al Hoceima",
  },
  oriental: {
    ar: "الشرق",
    fr: "L'Oriental",
    en: "Oriental",
  },
  fes_meknes: {
    ar: "فاس - مكناس",
    fr: "Fès-Meknès",
    en: "Fez-Meknes",
  },
  rabat_sale_kenitra: {
    ar: "الرباط - سلا - القنيطرة",
    fr: "Rabat-Salé-Kénitra",
    en: "Rabat-Sale-Kenitra",
  },
  beni_mellal_khenifra: {
    ar: "بني ملال - خنيفرة",
    fr: "Béni Mellal-Khénifra",
    en: "Beni Mellal-Khenifra",
  },
  casablanca_settat: {
    ar: "الدار البيضاء - سطات",
    fr: "Casablanca-Settat",
    en: "Casablanca-Settat",
  },
  marrakech_safi: {
    ar: "مراكش - آسفي",
    fr: "Marrakech-Safi",
    en: "Marrakech-Safi",
  },
  draa_tafilalet: {
    ar: "درعة - تافيلالت",
    fr: "Drâa-Tafilalet",
    en: "Draa-Tafilalet",
  },
  souss_massa: {
    ar: "سوس - ماسة",
    fr: "Souss-Massa",
    en: "Souss-Massa",
  },
  guelmim_oued_noun: {
    ar: "كلميم - واد نون",
    fr: "Guelmim-Oued Noun",
    en: "Guelmim-Oued Noun",
  },
  laayoune_sakia_el_hamra: {
    ar: "العيون - الساقية الحمراء",
    fr: "Laâyoune-Sakia El Hamra",
    en: "Laayoune-Sakia El Hamra",
  },
  dakhla_oued_ed_dahab: {
    ar: "الداخلة - وادي الذهب",
    fr: "Dakhla-Oued Ed-Dahab",
    en: "Dakhla-Oued Ed-Dahab",
  },
};

export const MOROCCO_REGION_SHORT_LABELS: Record<
  MoroccanRegionId,
  Record<Language, string>
> = {
  tanger_tetouan_al_hoceima: { ar: "طنجة/تطوان", fr: "Tanger-Tétouan", en: "Tangier" },
  oriental: { ar: "الشرق", fr: "Oriental", en: "Oriental" },
  fes_meknes: { ar: "فاس/مكناس", fr: "Fès-Meknès", en: "Fez-Meknes" },
  rabat_sale_kenitra: { ar: "الرباط/الغرب", fr: "Rabat-Kénitra", en: "Rabat-Gharb" },
  beni_mellal_khenifra: { ar: "بني ملال", fr: "Béni Mellal", en: "Beni Mellal" },
  casablanca_settat: { ar: "البيضاء/سطات", fr: "Casa-Settat", en: "Casa-Settat" },
  marrakech_safi: { ar: "مراكش/الأطلس", fr: "Marrakech-Safi", en: "Marrakech" },
  draa_tafilalet: { ar: "درعة/تافيلالت", fr: "Drâa-Tafilalet", en: "Draa-Tafilalet" },
  souss_massa: { ar: "سوس ماسة", fr: "Souss-Massa", en: "Souss-Massa" },
  guelmim_oued_noun: { ar: "كلميم", fr: "Guelmim", en: "Guelmim" },
  laayoune_sakia_el_hamra: { ar: "العيون", fr: "Laâyoune", en: "Laayoune" },
  dakhla_oued_ed_dahab: { ar: "الداخلة", fr: "Dakhla", en: "Dakhla" },
};

export const MOROCCO_REGION_NOTES: Record<
  MoroccanRegionId,
  Record<Language, string>
> = {
  tanger_tetouan_al_hoceima: {
    ar: "أمطار ورطوبة شمالاً ملائمة للفواكه الحمراء، الزيتون والخضروات.",
    fr: "Pluviométrie et humidité favorables aux fruits rouges, olives et maraîchage.",
    en: "Higher northern rainfall suited to berries, olives, and vegetables.",
  },
  oriental: {
    ar: "جهة مشهورة بحوامض بركان، الزيتون واللوز مع مناخ شبه جاف.",
    fr: "Région phare des agrumes de Berkane, olives et amandiers en climat semi-aride.",
    en: "Known for Berkane citrus, olives, and almonds in a semi-arid climate.",
  },
  fes_meknes: {
    ar: "سهل سايس الخصيب للزيتون، اللوز، التفاح والحبوب.",
    fr: "Plaine fertile du Saïss idéale pour l'olivier, l'amandier, le pommier et les céréales.",
    en: "Fertile Saiss plain suited to olives, almonds, apples, and cereals.",
  },
  rabat_sale_kenitra: {
    ar: "سهل الغرب واللوكوس: حوامض، خضروات، قصب السكر وحبوب.",
    fr: "Plaines du Gharb et Loukkos : agrumes, maraîchage et grandes cultures.",
    en: "Gharb & Loukkos plains: citrus, vegetables, and field crops.",
  },
  beni_mellal_khenifra: {
    ar: "سهل تادلة وجبال الأطلس المتوسط: حوامض، زيتون وتفاح.",
    fr: "Plaine du Tadla et Moyen Atlas : agrumes, oliviers et pommiers.",
    en: "Tadla plain & Middle Atlas: citrus, olives, and apples.",
  },
  casablanca_settat: {
    ar: "الشاوية ودكالة: حبوب، خضروات وزراعات ساحلية.",
    fr: "Chaouia et Doukkala : céréales, maraîchage et cultures côtières.",
    en: "Chaouia & Doukkala: cereals, vegetables, and coastal farming.",
  },
  marrakech_safi: {
    ar: "الحوز والأطلس الكبير (أوريكان): زيتون، حب الملوك، تفاح ولوز.",
    fr: "Haouz & Haut Atlas (Ouirgane) : oliviers, cerisiers, pommiers et amandiers.",
    en: "Haouz & High Atlas (Ouirgane): olives, cherries, apples, and almonds.",
  },
  draa_tafilalet: {
    ar: "واحات درعة وتافيلالت: تمور، لوز، ورد عطري وحاجيات سقي عالية.",
    fr: "Oasis du Drâa-Tafilalet : dattes, amandiers, rose et forte évaporation.",
    en: "Draa-Tafilalet oases: dates, almonds, damask rose, and high ET₀.",
  },
  souss_massa: {
    ar: "شمس قوية وتبخر مرتفع: بواكر، طماطم، حوامض وأركان.",
    fr: "Forte insolation : primeurs, tomates, agrumes et arganier.",
    en: "High sunshine & ET₀: early vegetables, tomatoes, citrus, and argan.",
  },
  guelmim_oued_noun: {
    ar: "مناخ جاف وشبه صحراوي: صبار، زيتون، واحات ورعي.",
    fr: "Climat aride : figuier de Barbarie, oasis et élevage camelin/ovin.",
    en: "Arid gateway: prickly pear, oasis crops, and livestock herding.",
  },
  laayoune_sakia_el_hamra: {
    ar: "مناخ صحراوي ساحلي: رعي إبل وماشية وزراعات محمية محدودة.",
    fr: "Climat désertique côtier : élevage et cultures sous serre économes en eau.",
    en: "Coastal desert: livestock herding and water-efficient greenhouse plots.",
  },
  dakhla_oued_ed_dahab: {
    ar: "مناخ ساحلي معتدل: بواكر تحت البيوت المغطاة (طماطم، بطيخ) ورعي.",
    fr: "Climat côtier tempéré : primeurs sous serre (tomates, melons) et élevage.",
    en: "Mild coastal climate: greenhouse vegetables (tomatoes, melons) and livestock.",
  },
};

export type OutbreakSeverity = "none" | "low" | "medium" | "high";

export interface OutbreakProblemCluster {
  key: string;
  regionId: MoroccanRegionId;
  problemName: string;
  category: string;
  cropName: string;
  reportCount: number;
  urgentCount: number;
  lastReportedAt: string;
}

export interface RegionOutbreakSummary {
  regionId: MoroccanRegionId;
  latitude: number;
  longitude: number;
  totalScans: number;
  urgentCount: number;
  attentionCount: number;
  healthyCount: number;
  needsAgronomistCount: number;
  pendingReviewCount: number;
  severity: OutbreakSeverity;
  farmerReachCount: number;
  pushReachCount: number;
  crops: string[];
  topProblems: OutbreakProblemCluster[];
  lastScanAt: string | null;
}

export interface RegionalOutbreakOverview {
  windowDays: number;
  generatedAt: string;
  regions: RegionOutbreakSummary[];
  clusters: OutbreakProblemCluster[];
}

const LEGACY_REGION_MAP: Record<string, MoroccanRegionId> = {
  atlas: "marrakech_safi",
  saiss_fez: "fes_meknes",
  gharb_loukkos: "rabat_sale_kenitra",
  souss_haouz: "souss_massa",
  oriental_oasis: "draa_tafilalet",
  tadla_khenifra: "beni_mellal_khenifra",
  casa_settat: "casablanca_settat",
  tangier_rif: "tanger_tetouan_al_hoceima",
  sahara_south: "laayoune_sakia_el_hamra",
};

/**
 * Returns canonical + legacy aliases so queries can still match records saved
 * under the original 5 agro-zone IDs.
 */
export function getRegionAliases(regionId: MoroccanRegionId): string[] {
  const aliases: string[] = [regionId];
  for (const [legacy, mapped] of Object.entries(LEGACY_REGION_MAP)) {
    if (mapped === regionId) aliases.push(legacy);
  }
  return aliases;
}

/**
 * Maps any of the 12 official region IDs, legacy 5-region IDs, or free-text
 * Moroccan city/place names (Arabic, French, English) to one of the 12 official regions.
 */
export function resolveCanonicalRegionId(raw?: string | null): MoroccanRegionId {
  const value = (raw || "").trim().toLowerCase();
  if (!value) return "marrakech_safi";

  if ((MOROCCO_REGION_IDS as readonly string[]).includes(value)) {
    return value as MoroccanRegionId;
  }

  if (value in LEGACY_REGION_MAP) {
    return LEGACY_REGION_MAP[value];
  }

  if (/tanger|tangier|tétouan|tetouan|hoceima|chefchaouen|larache|ksar el kebir|ouezzane|asilah|طنجة|تطوان|الحسيمة|شفشاون|العرائش|وزان/.test(value)) {
    return "tanger_tetouan_al_hoceima";
  }
  if (/oujda|berkane|nador|taourirt|guercif|figuig|jerada|driouch|oriental|وجدة|بركان|الناظور|تاوريرت|جرسيف|فكيك|الشرق/.test(value)) {
    return "oriental";
  }
  if (/saiss|fez|fes|fès|mekn|sefrou|ifrane|taza|azrou|boulemane|el hajeb|taounate|moulay yacoub|سايس|فاس|مكناس|صفرو|إفران|تازة|أزرو|بولمان|الحاجب|تاونات/.test(value)) {
    return "fes_meknes";
  }
  if (/rabat|salé|sale|kénitra|kenitra|gharb|témara|temara|khémisset|khemisset|sidi kacem|sidi slimane|skhirat|الرباط|سلا|القنيطرة|قنيطرة|الغرب|تمارة|الخميسات|سيدي قاسم|سيدي سليمان/.test(value)) {
    return "rabat_sale_kenitra";
  }
  if (/béni mellal|beni mellal|khénifra|khenifra|azilal|fquih ben salah|khouribga|tadla|بني ملال|خنيفرة|أزيلال|ازيلال|الفقيه بن صالح|خريبكة|تادلة/.test(value)) {
    return "beni_mellal_khenifra";
  }
  if (/casablanca|casa|settat|el jadida|berrechid|benslimane|mohammedia|sidi bennour|doukkala|chaouia|الدار البيضاء|البيضاء|سطات|الجديدة|برشيد|بنسليمان|المحمدية|سيدي بنور|دكالة|الشاوية/.test(value)) {
    return "casablanca_settat";
  }
  if (/draa|drâa|tafilalet|errachidia|ouarzazate|zagora|tinghir|midelt|oasis|درعة|تافيلالت|الراشيدية|ورزازات|زاكورة|تنغير|ميدلت|واحة/.test(value)) {
    return "draa_tafilalet";
  }
  if (/souss|agadir|taroudant|tiznit|inezgane|chtouka|tata|سوس|أكادير|تارودانت|تزنيت|إنزكان|شتوكة|طاطا/.test(value)) {
    return "souss_massa";
  }
  if (/guelmim|tan-?tan|sidi ifni|assa|كلميم|طانطان|سيدي إفني|آسا|واد نون/.test(value)) {
    return "guelmim_oued_noun";
  }
  if (/laayoune|laâyoune|boujdour|tarfaya|smara|es-?semara|العيون|بوجدور|طرفاية|السمارة|الساقية الحمراء/.test(value)) {
    return "laayoune_sakia_el_hamra";
  }
  if (/dakhla|lagouira|aousserd|oued ed-?dahab|الداخلة|أوسرد|وادي الذهب/.test(value)) {
    return "dakhla_oued_ed_dahab";
  }
  if (/marrak|safi|essaouira|ouirgane|haouz|chichaoua|el kelaa|rehamna|youssoufia|atlas|مراكش|آسفي|الصويرة|أوريكان|اوريكان|الحوز|شيشاوة|الرحامنة|اليوسفية|أطلس/.test(value)) {
    return "marrakech_safi";
  }

  return "marrakech_safi";
}
