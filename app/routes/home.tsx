import { useEffect, useState } from "react";
import { data } from "react-router";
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
import { sendContactEmail } from "../lib/email.server";
import type { Route } from "./+types/home";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ContactActionData =
  | {
      ok: true;
      error: null;
      fieldErrors: null;
    }
  | {
      ok: false;
      error: "validation" | "send_failed";
      fieldErrors: Partial<
        Record<"fullName" | "email" | "subject" | "message", true>
      > | null;
    };

function getFormString(formData: FormData, key: string, maxLength: number) {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  const fullName = getFormString(formData, "fullName", 150);
  const email = getFormString(formData, "email", 254);
  const phone = getFormString(formData, "phone", 50);
  const organization = getFormString(formData, "organization", 150);
  const subject = getFormString(formData, "subject", 100);
  const subjectLabel = getFormString(formData, "subjectLabel", 150);
  const message = getFormString(formData, "message", 5000);
  const lang = getFormString(formData, "lang", 10);

  const fieldErrors: Partial<
    Record<"fullName" | "email" | "subject" | "message", true>
  > = {};

  if (fullName.length < 2) fieldErrors.fullName = true;
  if (!EMAIL_REGEX.test(email)) fieldErrors.email = true;
  if (subject.length === 0) fieldErrors.subject = true;
  if (message.length < 10) fieldErrors.message = true;

  if (Object.keys(fieldErrors).length > 0) {
    return data<ContactActionData>(
      {
        ok: false,
        error: "validation",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    await sendContactEmail({
      fullName,
      email,
      phone: phone || undefined,
      organization: organization || undefined,
      subject,
      subjectLabel: subjectLabel || undefined,
      message,
      lang: lang || undefined,
    });

    return data<ContactActionData>({
      ok: true,
      error: null,
      fieldErrors: null,
    });
  } catch (error) {
    console.error("Contact form email failed:", error);
    return data<ContactActionData>(
      {
        ok: false,
        error: "send_failed",
        fieldErrors: null,
      },
      { status: 500 }
    );
  }
}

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
        lang={lang}
        t={t}
        selectedSubject={selectedSubject}
        onSubjectChange={setSelectedSubject}
        prefilledNote={prefilledNote}
      />
    </div>
  );
}
