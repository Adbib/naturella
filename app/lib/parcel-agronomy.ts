import type { Language } from "../i18n/translations";

export const SOIL_TYPES = [
  "loam",
  "clay",
  "sandy",
  "rocky",
  "silt",
] as const;

export type SoilType = (typeof SOIL_TYPES)[number];

export const IRRIGATION_TYPES = [
  "drip",
  "flood",
  "sprinkler",
  "rainfed",
] as const;

export type IrrigationSystemType = (typeof IRRIGATION_TYPES)[number];

export function normalizeSoilType(raw?: unknown): SoilType {
  const value = String(raw || "").trim().toLowerCase();
  if ((SOIL_TYPES as readonly string[]).includes(value)) {
    return value as SoilType;
  }
  return "loam";
}

export function normalizeIrrigationType(raw?: unknown): IrrigationSystemType {
  const value = String(raw || "").trim().toLowerCase();
  if ((IRRIGATION_TYPES as readonly string[]).includes(value)) {
    return value as IrrigationSystemType;
  }
  return "drip";
}

export function parseMoroccoCoordinate(
  raw: unknown,
  min: number,
  max: number
): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return Math.round(num * 10000) / 10000;
}

export const parseMoroccoLat = (raw: unknown) =>
  parseMoroccoCoordinate(raw, 20.5, 36.2);
export const parseMoroccoLon = (raw: unknown) =>
  parseMoroccoCoordinate(raw, -17.5, -0.9);

/**
 * Water retention & frequency modifiers calibrated for Moroccan soils.
 */
export const SOIL_MODIFIERS: Record<
  SoilType,
  { volumeFactor: number; intervalDeltaDays: number }
> = {
  loam: { volumeFactor: 1.0, intervalDeltaDays: 0 },
  silt: { volumeFactor: 1.0, intervalDeltaDays: 0 },
  clay: { volumeFactor: 1.1, intervalDeltaDays: 1 },
  sandy: { volumeFactor: 0.85, intervalDeltaDays: -1 },
  rocky: { volumeFactor: 0.9, intervalDeltaDays: -1 },
};

/**
 * Relative water required vs. high-efficiency drip irrigation (1.0).
 */
export const IRRIGATION_MODIFIERS: Record<
  IrrigationSystemType,
  { waterFactor: number; savingsIfDripPercent: number }
> = {
  drip: { waterFactor: 1.0, savingsIfDripPercent: 0 },
  sprinkler: { waterFactor: 1.2, savingsIfDripPercent: 17 },
  flood: { waterFactor: 1.45, savingsIfDripPercent: 31 },
  rainfed: { waterFactor: 0, savingsIfDripPercent: 0 },
};

export interface ParcelAgronomyCopy {
  soilLabel: string;
  irrigationLabel: string;
  gpsLabel: string;
  useMyGps: string;
  locating: string;
  gpsSaved: string;
  gpsError: string;
  clearGps: string;
  saveGpsHere: string;
  exactGpsBadge: string;
  rainfedNote: string;
  dripSavingsNote: (pct: number) => string;
  soils: Record<SoilType, string>;
  systems: Record<IrrigationSystemType, string>;
}

export const parcelAgronomyCopy: Record<Language, ParcelAgronomyCopy> = {
  ar: {
    soilLabel: "نوع التربة",
    irrigationLabel: "طريقة السقي",
    gpsLabel: "موقع GPS الدقيق (اختياري)",
    useMyGps: "تحديد موقعي الحالي (GPS)",
    locating: "جاري تحديد الموقع...",
    gpsSaved: "تم التقاط الإحداثيات",
    gpsError: "تعذر تحديد الموقع. فعّل GPS بالمتصفح أو اختر الجهة.",
    clearGps: "مسح",
    saveGpsHere: "حفظ GPS الآن",
    exactGpsBadge: "طقس دقيق لموقع القطعة (GPS)",
    rainfedNote:
      "هذه القطعة بورية (تعتمد على الأمطار) — ركز على حراثة التربة والحفاظ على الرطوبة بالغطاء العضوي.",
    dripSavingsNote: (pct) =>
      `التحويل إلى السقي بالتنقيط يمكن أن يوفر حوالي ${pct}% من الماء لنفس المحصول.`,
    soils: {
      loam: "طميية متوازنة",
      clay: "طينية (تحتفظ بالماء)",
      sandy: "رملية (تصريف سريع)",
      rocky: "حجرية / جبلية",
      silt: "غرينية خصبة",
    },
    systems: {
      drip: "سقي بالتنقيط",
      flood: "سقي بالساقية / الغمر",
      sprinkler: "سقي بالرش",
      rainfed: "بورية (على المطر)",
    },
  },
  fr: {
    soilLabel: "Type de sol",
    irrigationLabel: "Système d'irrigation",
    gpsLabel: "Position GPS exacte (optionnel)",
    useMyGps: "Utiliser ma position GPS",
    locating: "Localisation...",
    gpsSaved: "Coordonnées enregistrées",
    gpsError: "Impossible de récupérer le GPS. Vérifiez les permissions.",
    clearGps: "Effacer",
    saveGpsHere: "Enregistrer GPS ici",
    exactGpsBadge: "Météo exacte de la parcelle (GPS)",
    rainfedNote:
      "Parcelle en culture pluviale (bour) — privilégiez le paillage organique et le travail du sol pour conserver l'humidité.",
    dripSavingsNote: (pct) =>
      `Passer au goutte-à-goutte peut économiser environ ${pct} % d'eau pour la même culture.`,
    soils: {
      loam: "Limoneux équilibré",
      clay: "Argileux (forte rétention)",
      sandy: "Sableux (drainage rapide)",
      rocky: "Rocailleux / montagne",
      silt: "Silteux fertile",
    },
    systems: {
      drip: "Goutte-à-goutte",
      flood: "Gravitaire / seguiya",
      sprinkler: "Aspersion",
      rainfed: "Bour (pluvial)",
    },
  },
  en: {
    soilLabel: "Soil type",
    irrigationLabel: "Irrigation system",
    gpsLabel: "Exact GPS location (optional)",
    useMyGps: "Use my current GPS",
    locating: "Locating...",
    gpsSaved: "Coordinates captured",
    gpsError: "Could not read GPS. Check browser location permissions.",
    clearGps: "Clear",
    saveGpsHere: "Save GPS here",
    exactGpsBadge: "Exact parcel weather (GPS)",
    rainfedNote:
      "Rainfed (bour) parcel — focus on organic mulching and soil moisture conservation instead of scheduled pumping.",
    dripSavingsNote: (pct) =>
      `Switching to drip irrigation could save roughly ${pct}% of water for this same crop.`,
    soils: {
      loam: "Balanced loam",
      clay: "Clay (retains water)",
      sandy: "Sandy (fast drainage)",
      rocky: "Rocky / mountain",
      silt: "Fertile silt",
    },
    systems: {
      drip: "Drip irrigation",
      flood: "Flood / furrow (seguiya)",
      sprinkler: "Sprinkler",
      rainfed: "Rainfed (bour)",
    },
  },
};
