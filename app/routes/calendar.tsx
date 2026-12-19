import { useEffect, useState } from "react";
import { CropCalendarView } from "../components/CropCalendarView";
import { Navbar } from "../components/Navbar";
import { calendarCopy } from "../i18n/calendar";
import { type Language, translations } from "../i18n/translations";
import type { Route } from "./+types/calendar";

const LANG_STORAGE_KEY = "naturella_lang";

export function meta({}: Route.MetaArgs) {
  return [
    { title: calendarCopy.ar.meta.title },
    { name: "description", content: calendarCopy.ar.meta.description },
  ];
}

export default function CalendarPage() {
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

      <CropCalendarView lang={lang} />
    </div>
  );
}
