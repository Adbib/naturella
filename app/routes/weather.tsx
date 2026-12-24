import { useEffect, useState } from "react";
import { Navbar } from "../components/Navbar";
import { WeatherIrrigationView } from "../components/WeatherIrrigationView";
import { type Language, translations } from "../i18n/translations";
import { weatherCopy } from "../i18n/weather";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import { getCurrentFarmerAccount } from "../lib/farmer-session.server";
import {
  getWeatherCompanionData,
  normalizeCropId,
  normalizeRegionId,
} from "../lib/weather-irrigation.server";
import {
  normalizeIrrigationType,
  normalizeSoilType,
  parseMoroccoLat,
  parseMoroccoLon,
} from "../lib/parcel-agronomy";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import type { Route } from "./+types/weather";

const LANG_STORAGE_KEY = "naturella_lang";
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const parcelId = url.searchParams.get("parcelId")?.trim() || "";

  let parcels: Array<{
    id: string;
    name: string;
    cropType: string;
    region: string | null;
    locationName: string | null;
    latitude: number | null;
    longitude: number | null;
    soilType: string | null;
    irrigationType: string | null;
  }> = [];

  if (isDatabaseConfigured()) {
    const farmer = await getCurrentFarmerAccount(request);
    if (farmer) {
      parcels = await prisma.farmParcel.findMany({
        where: { farmerId: farmer.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          cropType: true,
          region: true,
          locationName: true,
          latitude: true,
          longitude: true,
          soilType: true,
          irrigationType: true,
        },
      });
    }
  }

  const matchedParcel = OBJECT_ID_REGEX.test(parcelId)
    ? parcels.find((p) => p.id === parcelId)
    : undefined;

  const regionId = normalizeRegionId(
    url.searchParams.get("region") || matchedParcel?.region
  );
  const cropId = normalizeCropId(
    url.searchParams.get("crop") || matchedParcel?.cropType
  );
  const soilType = normalizeSoilType(
    url.searchParams.get("soil") || matchedParcel?.soilType
  );
  const irrigationType = normalizeIrrigationType(
    url.searchParams.get("irrigation") || matchedParcel?.irrigationType
  );
  const lat =
    parseMoroccoLat(url.searchParams.get("lat")) ??
    matchedParcel?.latitude ??
    null;
  const lon =
    parseMoroccoLon(url.searchParams.get("lon")) ??
    matchedParcel?.longitude ??
    null;
  const locationName = (
    url.searchParams.get("location")?.trim() ||
    matchedParcel?.locationName ||
    matchedParcel?.name ||
    ""
  ).slice(0, 100);

  const [weather, pestAlerts] = await Promise.all([
    getWeatherCompanionData(
      regionId,
      cropId,
      lat !== null && lon !== null
        ? { latitude: lat, longitude: lon, name: locationName || undefined }
        : undefined,
      { soilType, irrigationType }
    ),
    getRegionalPestAlerts(locationName || regionId),
  ]);

  return {
    weather,
    pestAlerts,
    parcels,
    activeParcelId: matchedParcel?.id ?? null,
  };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: weatherCopy.ar.meta.title },
    { name: "description", content: weatherCopy.ar.meta.description },
  ];
}

export default function WeatherPage({ loaderData }: Route.ComponentProps) {
  const [lang, setLang] = useState<Language>("ar");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ar" || saved === "fr" || saved === "en") {
        setLang(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChangeLanguage = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  const navT = translations[lang].nav;
  const copy = weatherCopy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = copy.meta.title;
  }, [lang, copy.meta.title]);

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <a href="#main-content" className="skip-link visually-hidden">
        {translations[lang].skipToContent}
      </a>

      <Navbar
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        t={navT}
        forceLight
      />

      <WeatherIrrigationView
        lang={lang}
        weather={loaderData.weather}
        pestAlerts={loaderData.pestAlerts}
        parcels={loaderData.parcels}
        activeParcelId={loaderData.activeParcelId}
      />
    </div>
  );
}
