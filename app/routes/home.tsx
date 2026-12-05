import { useEffect, useState } from "react";
import { AboutSection } from "../components/AboutSection";
import { ActivitiesSection } from "../components/ActivitiesSection";
import { ContactFooterSection } from "../components/ContactFooterSection";
import { HeritageSection } from "../components/HeritageSection";
import { HeroSection } from "../components/HeroSection";
import { ImpactSection } from "../components/ImpactSection";
import { Navbar } from "../components/Navbar";
import { PartnershipsSection } from "../components/PartnershipsSection";
import { ProductsSection } from "../components/ProductsSection";
import { SustainabilitySection } from "../components/SustainabilitySection";
import { type Language, translations } from "../i18n/translations";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: translations.ar.meta.title },
    { name: "description", content: translations.ar.meta.description },
  ];
}

export default function Home() {
  const [lang, setLang] = useState<Language>("ar");
  const [selectedSubject, setSelectedSubject] = useState<string>("general");
  const [prefilledNote, setPrefilledNote] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t.meta.title;
  }, [lang, t.meta.title]);

  const handleSelectInquiry = (subject: string, productTitle?: string) => {
    setSelectedSubject(subject);
    if (productTitle) {
      const text =
        lang === "fr"
          ? `Bonjour Naturella, je souhaite obtenir des informations sur la catégorie : ${productTitle}.`
          : lang === "ar"
            ? `مرحباً ناتوريلا، أود الحصول على معلومات حول فئة: ${productTitle}.`
            : `Hello Naturella, I would like more information about the category: ${productTitle}.`;
      setPrefilledNote({ id: Date.now(), text });
    }
  };

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <a href="#main-content" className="skip-link visually-hidden">
        {t.skipToContent}
      </a>

      <Navbar lang={lang} onChangeLanguage={setLang} t={t.nav} />

      <main id="main-content" tabIndex={-1}>
        <HeroSection t={t.hero} />
        <AboutSection t={t.about} />
        <ActivitiesSection t={t.activities} />
        <ProductsSection t={t.products} onSelectInquiry={handleSelectInquiry} />
        <SustainabilitySection t={t.sustainability} />
        <ImpactSection t={t.impact} />
        <HeritageSection t={t.heritage} onSelectInquiry={handleSelectInquiry} />
        <PartnershipsSection
          t={t.partnerships}
          onSelectInquiry={handleSelectInquiry}
        />
      </main>

      <ContactFooterSection
        t={t}
        selectedSubject={selectedSubject}
        onSubjectChange={setSelectedSubject}
        prefilledNote={prefilledNote}
      />
    </div>
  );
}
