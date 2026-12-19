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
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import { sendContactEmail } from "../lib/email.server";
import type { Route } from "./+types/home";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export interface LiveImpactMetrics {
  totalScans: number;
  totalParcels: number;
  totalFarmers: number;
  totalReviewed: number;
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const diagnosisId = url.searchParams.get("diagnosisId")?.trim() || "";

  let liveMetrics: LiveImpactMetrics | null = null;
  let diagnosisPrefill: {
    id: string;
    lang: string;
    plantName: string;
    healthStatus: string;
    summary: string;
    darijaSummary: string;
    problemNames: string;
  } | null = null;

  if (!isDatabaseConfigured()) {
    return { diagnosisPrefill, liveMetrics };
  }

  try {
    const [totalScans, totalParcels, totalFarmers, totalReviewed, prefillRow] =
      await Promise.all([
        prisma.plantDiagnosis.count(),
        prisma.farmParcel.count(),
        prisma.farmerAccount.count(),
        prisma.plantDiagnosis.count({
          where: { reviewStatus: { in: ["reviewed", "resolved"] } },
        }),
        OBJECT_ID_REGEX.test(diagnosisId)
          ? prisma.plantDiagnosis.findUnique({
              where: { id: diagnosisId },
              select: {
                id: true,
                lang: true,
                plantName: true,
                healthStatus: true,
                summary: true,
                darijaSummary: true,
                possibleProblems: true,
              },
            })
          : Promise.resolve(null),
      ]);

    liveMetrics = {
      totalScans,
      totalParcels,
      totalFarmers,
      totalReviewed,
    };

    if (prefillRow) {
      diagnosisPrefill = {
        id: prefillRow.id,
        lang: prefillRow.lang,
        plantName: prefillRow.plantName,
        healthStatus: prefillRow.healthStatus,
        summary: prefillRow.summary,
        darijaSummary: prefillRow.darijaSummary ?? "",
        problemNames: prefillRow.possibleProblems.map((p) => p.name).join(", "),
      };
    }

    return { diagnosisPrefill, liveMetrics };
  } catch (dbError) {
    console.error("Failed to load home data from MongoDB:", dbError);
    return { diagnosisPrefill, liveMetrics };
  }
}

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
  const rawDiagnosisId = getFormString(formData, "diagnosisId", 40);
  const diagnosisId = OBJECT_ID_REGEX.test(rawDiagnosisId)
    ? rawDiagnosisId
    : null;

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

  let emailError: unknown = null;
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
  } catch (error) {
    emailError = error;
    console.error("Contact form email failed:", error);
  }

  if (isDatabaseConfigured()) {
    try {
      await prisma.contactInquiry.create({
        data: {
          fullName,
          email,
          phone: phone || null,
          organization: organization || null,
          subject,
          subjectLabel: subjectLabel || null,
          message,
          lang: lang || "ar",
          emailSent: emailError === null,
          diagnosisId,
        },
      });
    } catch (dbError) {
      console.error("Failed to save contact inquiry to MongoDB:", dbError);
    }
  }

  if (emailError !== null) {
    return data<ContactActionData>(
      {
        ok: false,
        error: "send_failed",
        fieldErrors: null,
      },
      { status: 500 }
    );
  }

  return data<ContactActionData>({
    ok: true,
    error: null,
    fieldErrors: null,
  });
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: translations.ar.meta.title },
    { name: "description", content: translations.ar.meta.description },
  ];
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const [lang, setLang] = useState<Language>("ar");
  const [selectedSubject, setSelectedSubject] = useState<string>(
    loaderData.diagnosisPrefill ? "partnership" : "general"
  );
  const [diagnosisId, setDiagnosisId] = useState<string | null>(
    loaderData.diagnosisPrefill?.id ?? null
  );
  const [prefilledNote, setPrefilledNote] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const t = translations[lang];

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("naturella_lang");
      if (savedLang === "ar" || savedLang === "fr" || savedLang === "en") {
        setLang(savedLang);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const prefill = loaderData.diagnosisPrefill;
    if (!prefill) return;

    setSelectedSubject("partnership");
    setDiagnosisId(prefill.id);
    const issues = prefill.problemNames || "-";
    const summaryText = prefill.darijaSummary || prefill.summary;
    const text =
      lang === "ar"
        ? `مرحباً فريق ناتوريلا، قمت بفحص صورة (${prefill.plantName}) عبر المساعد الذكي.\nالحالة: ${prefill.healthStatus}\nالمشاكل المحتملة: ${issues}\nالملخص: ${summaryText}\nأرجو مساعدتي بتوجيه فلاحي أدق.`
        : lang === "fr"
          ? `Bonjour Naturella, j'ai effectué un pré-diagnostic photo (${prefill.plantName}).\nStatut : ${prefill.healthStatus}\nCauses probables : ${issues}\nRésumé : ${prefill.summary}\nMerci de m'orienter avec l'avis d'un agronome.`
          : `Hello Naturella, I ran a camera plant check (${prefill.plantName}).\nStatus: ${prefill.healthStatus}\nLikely issues: ${issues}\nSummary: ${prefill.summary}\nPlease share an agronomist's advice.`;
    setPrefilledNote({ id: Date.now(), text });
  }, [loaderData.diagnosisPrefill, lang]);

  const handleChangeLanguage = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem("naturella_lang", nextLang);
    } catch {
      // Ignore storage errors
    }
  };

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

      <Navbar lang={lang} onChangeLanguage={handleChangeLanguage} t={t.nav} />

      <main id="main-content" tabIndex={-1}>
        <HeroSection t={t.hero} />
        <AboutSection t={t.about} />
        <ActivitiesSection t={t.activities} />
        <ProductsSection t={t.products} onSelectInquiry={handleSelectInquiry} />
        <SustainabilitySection t={t.sustainability} />
        <ImpactSection t={t.impact} liveMetrics={loaderData.liveMetrics} />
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
        diagnosisId={diagnosisId}
      />
    </div>
  );
}
