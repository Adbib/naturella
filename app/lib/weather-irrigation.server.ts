import {
  MOROCCAN_REGIONS,
  resolveCanonicalRegionId,
  type MoroccanRegionCoords,
  type MoroccanRegionId,
} from "./morocco-regions";
import {
  IRRIGATION_MODIFIERS,
  normalizeIrrigationType,
  normalizeSoilType,
  SOIL_MODIFIERS,
  type IrrigationSystemType,
  type SoilType,
} from "./parcel-agronomy";

export { MOROCCAN_REGIONS, type MoroccanRegionCoords, type MoroccanRegionId };

export type WeatherLang = "ar" | "fr" | "en";

export type CropIrrigationId =
  | "olive"
  | "almond"
  | "cherry_apple"
  | "citrus"
  | "fig_pomegranate"
  | "tomato_veg"
  | "cereals";

export type FieldAlertLevel =
  | "good_to_spray"
  | "too_windy"
  | "rain_risk"
  | "heat_stress"
  | "frost_risk";

export interface DailyForecastItem {
  date: string;
  tempMax: number;
  tempMin: number;
  rainMm: number;
  rainProb: number;
  windMaxKmh: number;
  et0Mm: number;
  sprayStatus: FieldAlertLevel;
}

export interface IrrigationPlan {
  cropId: CropIrrigationId;
  soilType: SoilType;
  irrigationType: IrrigationSystemType;
  isRainfed: boolean;
  dripSavingsPercent: number;
  /** Liters per tree/day (orchards) or liters per m2/day (vegetables/cereals) */
  baseAmountPerUnit: number;
  adjustedAmountPerUnit: number;
  unitType: "tree" | "m2";
  /** Recommended days between irrigation runs */
  intervalDays: number;
  skipDueToRain: boolean;
  heatBoostApplied: boolean;
  bestWindow: "early_morning" | "dusk";
}

export interface WeatherCompanionData {
  regionId: MoroccanRegionId;
  locationName?: string;
  latitude: number;
  longitude: number;
  isExactGps?: boolean;
  cropId: CropIrrigationId;
  fetchedAt: string;
  isLive: boolean;
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
  };
  primaryAlert: FieldAlertLevel;
  alerts: FieldAlertLevel[];
  daily: DailyForecastItem[];
  irrigation: IrrigationPlan;
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    precipitation?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
    et0_fao_evapotranspiration?: number[];
  };
}

const CACHE_TTL_MS = 20 * 60 * 1000;
const weatherCache = new Map<
  string,
  { expiresAt: number; payload: OpenMeteoResponse }
>();

export function normalizeRegionId(raw?: string | null): MoroccanRegionId {
  return resolveCanonicalRegionId(raw);
}

export function normalizeCropId(raw?: string | null): CropIrrigationId {
  if (
    raw === "olive" ||
    raw === "almond" ||
    raw === "cherry_apple" ||
    raw === "citrus" ||
    raw === "fig_pomegranate" ||
    raw === "tomato_veg" ||
    raw === "cereals"
  ) {
    return raw;
  }
  return "olive";
}

function classifyDayAlert(params: {
  tempMax: number;
  tempMin: number;
  rainMm: number;
  rainProb: number;
  windMaxKmh: number;
}): { primary: FieldAlertLevel; all: FieldAlertLevel[] } {
  const alerts: FieldAlertLevel[] = [];

  if (params.tempMin <= 2) {
    alerts.push("frost_risk");
  }
  if (params.tempMax >= 34) {
    alerts.push("heat_stress");
  }
  if (params.windMaxKmh >= 18) {
    alerts.push("too_windy");
  }
  if (params.rainMm >= 1.5 || params.rainProb >= 55) {
    alerts.push("rain_risk");
  }

  if (alerts.length === 0) {
    alerts.push("good_to_spray");
  }

  return { primary: alerts[0], all: alerts };
}

const CROP_BASE_DRIP: Record<
  CropIrrigationId,
  { baseLiters: number; unitType: "tree" | "m2"; defaultIntervalDays: number }
> = {
  olive: { baseLiters: 45, unitType: "tree", defaultIntervalDays: 4 },
  almond: { baseLiters: 40, unitType: "tree", defaultIntervalDays: 4 },
  cherry_apple: { baseLiters: 50, unitType: "tree", defaultIntervalDays: 3 },
  citrus: { baseLiters: 55, unitType: "tree", defaultIntervalDays: 3 },
  fig_pomegranate: { baseLiters: 38, unitType: "tree", defaultIntervalDays: 4 },
  tomato_veg: { baseLiters: 5, unitType: "m2", defaultIntervalDays: 1 },
  cereals: { baseLiters: 4, unitType: "m2", defaultIntervalDays: 6 },
};

export function computeIrrigationPlan(
  cropId: CropIrrigationId,
  today: DailyForecastItem | undefined,
  agronomy?: {
    soilType?: SoilType | string | null;
    irrigationType?: IrrigationSystemType | string | null;
  }
): IrrigationPlan {
  const cfg = CROP_BASE_DRIP[cropId];
  const soilType = normalizeSoilType(agronomy?.soilType);
  const irrigationType = normalizeIrrigationType(agronomy?.irrigationType);
  const soilMod = SOIL_MODIFIERS[soilType];
  const sysMod = IRRIGATION_MODIFIERS[irrigationType];
  const isRainfed = irrigationType === "rainfed";

  const rainMm = today?.rainMm ?? 0;
  const et0 = today?.et0Mm ?? 4.2;
  const tempMax = today?.tempMax ?? 24;

  const skipDueToRain = rainMm >= 8;
  const heatBoostApplied = !isRainfed && (tempMax >= 33 || et0 >= 6);

  // Scale base water need around baseline Moroccan ET0 (~4.5 mm/day), soil & system
  const etFactor = Math.min(1.35, Math.max(0.75, et0 / 4.5));
  const rawAdjusted =
    cfg.baseLiters * etFactor * soilMod.volumeFactor * sysMod.waterFactor;
  const adjustedAmountPerUnit =
    isRainfed || skipDueToRain ? 0 : Math.max(1, Math.round(rawAdjusted));

  const baseInterval = cfg.defaultIntervalDays + soilMod.intervalDeltaDays;
  const heatAdjusted = heatBoostApplied ? baseInterval - 1 : baseInterval;
  const intervalDays = Math.max(1, Math.min(10, heatAdjusted));

  return {
    cropId,
    soilType,
    irrigationType,
    isRainfed,
    dripSavingsPercent: sysMod.savingsIfDripPercent,
    baseAmountPerUnit: cfg.baseLiters,
    adjustedAmountPerUnit,
    unitType: cfg.unitType,
    intervalDays,
    skipDueToRain,
    heatBoostApplied,
    bestWindow: tempMax >= 30 ? "early_morning" : "dusk",
  };
}

async function fetchOpenMeteo(
  latitude: number,
  longitude: number
): Promise<{ payload: OpenMeteoResponse; isLive: boolean }> {
  const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { payload: cached.payload, isLive: true };
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation"
  );
  url.searchParams.set(
    "daily",
    "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration"
  );
  url.searchParams.set("timezone", "Africa/Casablanca");
  url.searchParams.set("forecast_days", "7");

  try {
    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const payload = (await response.json()) as OpenMeteoResponse;
    weatherCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });
    return { payload, isLive: true };
  } catch (error) {
    console.warn("Open-Meteo fetch failed, using cached/fallback data:", error);
    if (cached) {
      return { payload: cached.payload, isLive: false };
    }
    return { payload: {}, isLive: false };
  }
}

export interface CustomLocationInput {
  latitude: number;
  longitude: number;
  name?: string;
}

export async function getWeatherCompanionData(
  regionId: MoroccanRegionId,
  cropId: CropIrrigationId,
  customLocation?: CustomLocationInput,
  agronomy?: {
    soilType?: SoilType | string | null;
    irrigationType?: IrrigationSystemType | string | null;
  }
): Promise<WeatherCompanionData> {
  const coords =
    MOROCCAN_REGIONS.find((r) => r.id === regionId) ?? MOROCCAN_REGIONS[0];
  const targetLat = customLocation?.latitude ?? coords.latitude;
  const targetLon = customLocation?.longitude ?? coords.longitude;
  const { payload, isLive } = await fetchOpenMeteo(targetLat, targetLon);

  const times = payload.daily?.time ?? [];
  const maxTemps = payload.daily?.temperature_2m_max ?? [];
  const minTemps = payload.daily?.temperature_2m_min ?? [];
  const rains = payload.daily?.precipitation_sum ?? [];
  const rainProbs = payload.daily?.precipitation_probability_max ?? [];
  const winds = payload.daily?.wind_speed_10m_max ?? [];
  const et0s = payload.daily?.et0_fao_evapotranspiration ?? [];

  const daily: DailyForecastItem[] = times.slice(0, 7).map((date, i) => {
    const tempMax = Math.round(maxTemps[i] ?? 24);
    const tempMin = Math.round(minTemps[i] ?? 12);
    const rainMm = Number((rains[i] ?? 0).toFixed(1));
    const rainProb = Math.round(rainProbs[i] ?? 0);
    const windMaxKmh = Math.round(winds[i] ?? 10);
    const et0Mm = Number((et0s[i] ?? 4).toFixed(1));
    const { primary } = classifyDayAlert({
      tempMax,
      tempMin,
      rainMm,
      rainProb,
      windMaxKmh,
    });

    return {
      date,
      tempMax,
      tempMin,
      rainMm,
      rainProb,
      windMaxKmh,
      et0Mm,
      sprayStatus: primary,
    };
  });

  const currentTemp = Math.round(payload.current?.temperature_2m ?? 22);
  const currentHumidity = Math.round(payload.current?.relative_humidity_2m ?? 48);
  const currentWind = Math.round(payload.current?.wind_speed_10m ?? 10);
  const currentRain = Number((payload.current?.precipitation ?? 0).toFixed(1));

  const today = daily[0];
  const todayCheck = classifyDayAlert({
    tempMax: today?.tempMax ?? currentTemp,
    tempMin: today?.tempMin ?? 12,
    rainMm: Math.max(today?.rainMm ?? 0, currentRain),
    rainProb: today?.rainProb ?? 0,
    windMaxKmh: Math.max(today?.windMaxKmh ?? 0, currentWind),
  });

  return {
    regionId: coords.id,
    locationName: customLocation?.name,
    latitude: targetLat,
    longitude: targetLon,
    isExactGps: Boolean(customLocation),
    cropId,
    fetchedAt: new Date().toISOString(),
    isLive,
    current: {
      temperature: currentTemp,
      humidity: currentHumidity,
      windSpeed: currentWind,
      precipitation: currentRain,
    },
    primaryAlert: todayCheck.primary,
    alerts: todayCheck.all,
    daily,
    irrigation: computeIrrigationPlan(cropId, today, agronomy),
  };
}
