import { useEffect, useState } from "react";
import { Navbar } from "../components/Navbar";
import { WeatherIrrigationView } from "../components/WeatherIrrigationView";
import { type Language, translations } from "../i18n/translations";
import { weatherCopy } from "../i18n/weather";
import {
  getWeatherCompanionData,
  normalizeCropId,
  normalizeRegionId,
} from "../lib/weather-irrigation.server";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import type { Route } from "./+types/weather";

const LANG_STORAGE_KEY = "naturella_lang";

function parseMoroccoCoordinate(
  raw: string | null,
  min: number,
  max: number
): number | null {
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const regionId = normalizeRegionId(url.searchParams.get("region"));
  const cropId = normalizeCropId(url.searchParams.get("crop"));
  const lat = parseMoroccoCoordinate(url.searchParams.get("lat"), 20.5, 36.2);
  const lon = parseMoroccoCoordinate(url.searchParams.get("lon"), -17.5, -0.9);
  const locationName = url.searchParams.get("location")?.trim().slice(0, 100);

  const [weather, pestAlerts] = await Promise.all([
    getWeatherCompanionData(
      regionId,
      cropId,
      lat !== null && lon !== null
        ? { latitude: lat, longitude: lon, name: locationName || undefined }
        : undefined
    ),
    getRegionalPestAlerts(locationName || regionId),
  ]);

  return { weather, pestAlerts };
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
      />
    </div>
  );
}
