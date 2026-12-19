import { useEffect, useState } from "react";
import { data, redirect } from "react-router";
import {
  type ActivityLogItem,
  FarmLedgerView,
  type ParcelItem,
  type SyncedScanSummary,
} from "../components/FarmLedgerView";
import { Navbar } from "../components/Navbar";
import { farmCopy, type ParcelActivityType } from "../i18n/farm";
import { type Language, translations } from "../i18n/translations";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import {
  clearFarmerAccountCookie,
  createFarmerAccountCookie,
  getCurrentFarmerAccount,
  getOrCreateFarmerToken,
  hashPin,
  normalizeMoroccanPhone,
  verifyPin,
} from "../lib/farmer-session.server";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import type { Route } from "./+types/farm";

const LANG_STORAGE_KEY = "naturella_lang";
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
const PIN_REGEX = /^\d{4,6}$/;
const VALID_ACTIVITY_TYPES = new Set<ParcelActivityType>([
  "irrigation",
  "pruning",
  "fertilizing",
  "spray",
  "expense",
  "harvest",
]);

export async function loader({ request }: Route.LoaderArgs) {
  const dbConfigured = isDatabaseConfigured();
  const farmer = dbConfigured ? await getCurrentFarmerAccount(request) : null;
  const pestAlerts = await getRegionalPestAlerts(farmer?.region);

  if (!dbConfigured || !farmer) {
    return {
      dbConfigured,
      farmer,
      parcels: [] as ParcelItem[],
      activities: [] as ActivityLogItem[],
      syncedScans: [] as SyncedScanSummary[],
      pestAlerts,
    };
  }

  const [parcelRows, activityRows, scanRows] = await Promise.all([
    prisma.farmParcel.findMany({
      where: { farmerId: farmer.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.parcelActivity.findMany({
      where: { farmerId: farmer.id },
      orderBy: { date: "desc" },
      take: 50,
    }),
    prisma.plantDiagnosis.findMany({
      where: { farmerId: farmer.id },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        plantName: true,
        healthStatus: true,
        createdAt: true,
        agronomistNote: true,
      },
    }),
  ]);

  const parcels: ParcelItem[] = parcelRows.map((p) => ({
    id: p.id,
    name: p.name,
    cropType: p.cropType,
    region: p.region,
    locationName: p.locationName,
    areaHa: p.areaHa,
    treeCount: p.treeCount,
    createdAt: p.createdAt.toISOString(),
  }));

  const activities: ActivityLogItem[] = activityRows.map((a) => ({
    id: a.id,
    parcelId: a.parcelId,
    type: (VALID_ACTIVITY_TYPES.has(a.type as ParcelActivityType)
      ? a.type
      : "expense") as ParcelActivityType,
    title: a.title,
    quantity: a.quantity,
    costMad: a.costMad,
    revenueMad: a.revenueMad,
    date: a.date.toISOString(),
  }));

  const syncedScans: SyncedScanSummary[] = scanRows.map((s) => ({
    id: s.id,
    plantName: s.plantName,
    healthStatus: s.healthStatus,
    createdAt: s.createdAt.toISOString(),
    agronomistNote: s.agronomistNote,
  }));

  return {
    dbConfigured: true,
    farmer,
    parcels,
    activities,
    syncedScans,
    pestAlerts,
  };
}

export async function action({ request }: Route.ActionArgs) {
  if (!isDatabaseConfigured()) {
    return data({ ok: false, authError: "db_unavailable" }, { status: 503 });
  }

  const formData = await request.formData();
  const intent = String(formData.get("intent") || "");

  if (intent === "logout") {
    return redirect("/farm", {
      headers: { "Set-Cookie": clearFarmerAccountCookie() },
    });
  }

  if (intent === "register") {
    const fullName = String(formData.get("fullName") || "").trim().slice(0, 80);
    const region = String(formData.get("region") || "atlas").trim().slice(0, 60);
    const phone = normalizeMoroccanPhone(String(formData.get("phone") || ""));
    const pin = String(formData.get("pin") || "").trim();

    if (fullName.length < 2) {
      return data({ ok: false, authError: "invalid_name" }, { status: 400 });
    }
    if (!phone) {
      return data({ ok: false, authError: "invalid_phone" }, { status: 400 });
    }
    if (!PIN_REGEX.test(pin)) {
      return data({ ok: false, authError: "invalid_pin" }, { status: 400 });
    }

    const existing = await prisma.farmerAccount.findUnique({ where: { phone } });
    if (existing) {
      return data({ ok: false, authError: "phone_exists" }, { status: 409 });
    }

    const created = await prisma.farmerAccount.create({
      data: {
        fullName,
        phone,
        region,
        pinHash: hashPin(pin),
        lastLoginAt: new Date(),
      },
    });

    const { deviceToken } = getOrCreateFarmerToken(request);
    await prisma.plantDiagnosis.updateMany({
      where: { deviceToken, farmerId: null },
      data: { farmerId: created.id },
    });

    return redirect("/farm", {
      headers: { "Set-Cookie": createFarmerAccountCookie(request, created.id) },
    });
  }

  if (intent === "login") {
    const phone = normalizeMoroccanPhone(String(formData.get("phone") || ""));
    const pin = String(formData.get("pin") || "").trim();

    if (!phone || !PIN_REGEX.test(pin)) {
      return data(
        { ok: false, authError: "invalid_credentials" },
        { status: 401 }
      );
    }

    const account = await prisma.farmerAccount.findUnique({ where: { phone } });
    if (!account || !verifyPin(pin, account.pinHash)) {
      return data(
        { ok: false, authError: "invalid_credentials" },
        { status: 401 }
      );
    }

    await prisma.farmerAccount.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
    });

    const { deviceToken } = getOrCreateFarmerToken(request);
    await prisma.plantDiagnosis.updateMany({
      where: { deviceToken, farmerId: null },
      data: { farmerId: account.id },
    });

    return redirect("/farm", {
      headers: { "Set-Cookie": createFarmerAccountCookie(request, account.id) },
    });
  }

  const farmer = await getCurrentFarmerAccount(request);
  if (!farmer) {
    return data({ ok: false }, { status: 401 });
  }

  if (intent === "add_parcel") {
    const name = String(formData.get("name") || "").trim().slice(0, 80);
    const cropType = String(formData.get("cropType") || "olive")
      .trim()
      .slice(0, 50);
    const region = String(formData.get("region") || "").trim().slice(0, 60);
    const locationName = String(formData.get("locationName") || "")
      .trim()
      .slice(0, 80);
    const rawArea = String(formData.get("areaHa") || "").trim();
    const rawTrees = String(formData.get("treeCount") || "").trim();

    if (!name) return data({ ok: false }, { status: 400 });

    const areaHa =
      rawArea && Number.isFinite(Number(rawArea)) ? Number(rawArea) : null;
    const treeCount =
      rawTrees && Number.isInteger(Number(rawTrees))
        ? Number(rawTrees)
        : null;

    await prisma.farmParcel.create({
      data: {
        farmerId: farmer.id,
        name,
        cropType,
        region: region || null,
        locationName: locationName || null,
        areaHa,
        treeCount,
      },
    });

    return data({ ok: true });
  }

  if (intent === "delete_parcel") {
    const parcelId = String(formData.get("parcelId") || "").trim();
    if (!OBJECT_ID_REGEX.test(parcelId)) {
      return data({ ok: false }, { status: 400 });
    }

    await Promise.all([
      prisma.parcelActivity.deleteMany({
        where: { parcelId, farmerId: farmer.id },
      }),
      prisma.farmParcel.deleteMany({
        where: { id: parcelId, farmerId: farmer.id },
      }),
    ]);

    return data({ ok: true });
  }

  if (intent === "add_activity") {
    const parcelId = String(formData.get("parcelId") || "").trim();
    const rawType = String(formData.get("type") || "expense").trim();
    const type = VALID_ACTIVITY_TYPES.has(rawType as ParcelActivityType)
      ? rawType
      : "expense";
    const title = String(formData.get("title") || "").trim().slice(0, 120);
    const costMad = Math.max(0, Number(formData.get("costMad") || 0) || 0);
    const revenueMad = Math.max(
      0,
      Number(formData.get("revenueMad") || 0) || 0
    );
    const rawDate = String(formData.get("date") || "").trim();
    const parsedDate = rawDate ? new Date(`${rawDate}T12:00:00Z`) : new Date();
    const date = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    if (!OBJECT_ID_REGEX.test(parcelId) || !title) {
      return data({ ok: false }, { status: 400 });
    }

    const ownedParcel = await prisma.farmParcel.findFirst({
      where: { id: parcelId, farmerId: farmer.id },
      select: { id: true },
    });
    if (!ownedParcel) {
      return data({ ok: false }, { status: 403 });
    }

    await prisma.parcelActivity.create({
      data: {
        parcelId,
        farmerId: farmer.id,
        type,
        title,
        costMad,
        revenueMad,
        date,
      },
    });

    return data({ ok: true });
  }

  if (intent === "delete_activity") {
    const activityId = String(formData.get("activityId") || "").trim();
    if (!OBJECT_ID_REGEX.test(activityId)) {
      return data({ ok: false }, { status: 400 });
    }

    await prisma.parcelActivity.deleteMany({
      where: { id: activityId, farmerId: farmer.id },
    });

    return data({ ok: true });
  }

  return data({ ok: false }, { status: 400 });
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: farmCopy.ar.meta.title },
    { name: "description", content: farmCopy.ar.meta.description },
  ];
}

export default function FarmPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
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
    document.title = farmCopy[lang].meta.title;
  }, [lang]);

  const authError =
    actionData &&
    "authError" in actionData &&
    typeof actionData.authError === "string"
      ? actionData.authError
      : null;

  return (
    <div className="min-h-dvh bg-ivory text-forest">
      <Navbar
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        t={translations[lang].nav}
        forceLight
      />
      <FarmLedgerView
        lang={lang}
        dbConfigured={loaderData.dbConfigured}
        farmer={loaderData.farmer}
        authError={authError}
        parcels={loaderData.parcels}
        activities={loaderData.activities}
        syncedScans={loaderData.syncedScans}
        pestAlerts={loaderData.pestAlerts}
      />
    </div>
  );
}
