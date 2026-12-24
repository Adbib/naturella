import { useEffect, useState } from "react";
import { CropCalendarView } from "../components/CropCalendarView";
import { Navbar } from "../components/Navbar";
import { calendarCopy } from "../i18n/calendar";
import { type Language, translations } from "../i18n/translations";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import { getCurrentFarmerAccount } from "../lib/farmer-session.server";
import type { Route } from "./+types/calendar";

const LANG_STORAGE_KEY = "naturella_lang";
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const parcelId = url.searchParams.get("parcelId")?.trim() || "";
  const explicitCrop = url.searchParams.get("crop")?.trim().slice(0, 60) || "";
  const explicitRegion = url.searchParams.get("region")?.trim().slice(0, 60) || "";

  let parcels: Array<{
    id: string;
    name: string;
    cropType: string;
    region: string | null;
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
        },
      });
    }
  }

  const matchedParcel = OBJECT_ID_REGEX.test(parcelId)
    ? parcels.find((p) => p.id === parcelId)
    : undefined;

  return {
    parcels,
    activeParcelId: matchedParcel?.id ?? null,
    initialCrop: explicitCrop || matchedParcel?.cropType || "",
    initialRegion: explicitRegion || matchedParcel?.region || "",
  };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: calendarCopy.ar.meta.title },
    { name: "description", content: calendarCopy.ar.meta.description },
  ];
}

export default function CalendarPage({ loaderData }: Route.ComponentProps) {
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

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = calendarCopy[lang].meta.title;
  }, [lang]);

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <a href="#main-content" className="skip-link visually-hidden">
        {translations[lang].skipToContent}
      </a>

      <Navbar
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        t={translations[lang].nav}
        forceLight
      />

      <CropCalendarView
        lang={lang}
        parcels={loaderData.parcels}
        activeParcelId={loaderData.activeParcelId}
        initialCrop={loaderData.initialCrop}
        initialRegion={loaderData.initialRegion}
      />
    </div>
  );
}
