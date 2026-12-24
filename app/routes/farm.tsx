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
import { parseFarmVoiceCommand } from "../lib/farm-voice.server";
import {
  applyHeadCountDelta,
  normalizeLivestockEventType,
  normalizeLivestockSpecies,
  type LivestockEventItem,
  type LivestockGroupItem,
} from "../lib/livestock";
import {
  normalizeIrrigationType,
  normalizeSoilType,
  parseMoroccoLat,
  parseMoroccoLon,
} from "../lib/parcel-agronomy";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import {
  getWeatherCompanionData,
  normalizeCropId,
  normalizeRegionId,
  type WeatherCompanionData,
} from "../lib/weather-irrigation.server";
import {
  checkRateLimit,
  getClientIp,
  PlantDiagnosisError,
  type SupportedLang,
} from "../lib/plant-diagnosis.server";
import type { Route } from "./+types/farm";

const LANG_STORAGE_KEY = "naturella_lang";
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
const PIN_REGEX = /^\d{4,6}$/;
const MAX_VOICE_AUDIO_BYTES = 4 * 1024 * 1024;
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
      livestockGroups: [] as LivestockGroupItem[],
      livestockEvents: [] as LivestockEventItem[],
      syncedScans: [] as SyncedScanSummary[],
      pestAlerts,
      morningWeather: null as WeatherCompanionData | null,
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
        parcelId: true,
        plantName: true,
        healthStatus: true,
        createdAt: true,
        agronomistNote: true,
      },
    }),
  ]);

  let livestockGroups: LivestockGroupItem[] = [];
  let livestockEvents: LivestockEventItem[] = [];
  try {
    const [groupRows, eventRows] = await Promise.all([
      prisma.livestockGroup.findMany({
        where: { farmerId: farmer.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.livestockEvent.findMany({
        where: { farmerId: farmer.id },
        orderBy: { date: "desc" },
        take: 60,
      }),
    ]);

    livestockGroups = groupRows.map((g) => ({
      id: g.id,
      name: g.name,
      species: normalizeLivestockSpecies(g.species),
      count: g.count,
      breed: g.breed,
      region: g.region,
      notes: g.notes,
      createdAt: g.createdAt.toISOString(),
    }));

    livestockEvents = eventRows.map((ev) => ({
      id: ev.id,
      groupId: ev.groupId,
      type: normalizeLivestockEventType(ev.type),
      title: ev.title,
      headCountDelta: ev.headCountDelta,
      costMad: ev.costMad,
      revenueMad: ev.revenueMad,
      date: ev.date.toISOString(),
      nextDueDate: ev.nextDueDate ? ev.nextDueDate.toISOString() : null,
    }));
  } catch {
    // Gracefully stay operational if livestock collections are not pushed yet
  }

  const parcels: ParcelItem[] = parcelRows.map((p) => ({
    id: p.id,
    name: p.name,
    cropType: p.cropType,
    region: p.region,
    locationName: p.locationName,
    latitude: p.latitude ?? null,
    longitude: p.longitude ?? null,
    soilType: p.soilType ?? "loam",
    irrigationType: p.irrigationType ?? "drip",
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
    parcelId: s.parcelId ?? null,
    plantName: s.plantName,
    healthStatus: s.healthStatus,
    createdAt: s.createdAt.toISOString(),
    agronomistNote: s.agronomistNote,
  }));

  let morningWeather: WeatherCompanionData | null = null;
  try {
    const primaryParcel = parcels[0];
    const regionId = normalizeRegionId(primaryParcel?.region || farmer.region);
    const cropId = normalizeCropId(primaryParcel?.cropType);
    morningWeather = await getWeatherCompanionData(
      regionId,
      cropId,
      primaryParcel?.latitude != null && primaryParcel?.longitude != null
        ? {
            latitude: primaryParcel.latitude,
            longitude: primaryParcel.longitude,
            name: primaryParcel.locationName || primaryParcel.name,
          }
        : undefined,
      {
        soilType: primaryParcel?.soilType,
        irrigationType: primaryParcel?.irrigationType,
      }
    );
  } catch {
    morningWeather = null;
  }

  return {
    dbConfigured: true,
    farmer,
    parcels,
    activities,
    livestockGroups,
    livestockEvents,
    syncedScans,
    pestAlerts,
    morningWeather,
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

  if (intent === "voice_parse") {
    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      return data(
        { ok: false, voiceError: "rate_limited" as const },
        { status: 429 }
      );
    }

    const rawLang = String(formData.get("lang") || "ar");
    const lang: SupportedLang =
      rawLang === "fr" || rawLang === "en" || rawLang === "ar" ? rawLang : "ar";
    const textCommand = String(formData.get("textCommand") || "")
      .trim()
      .slice(0, 300);

    let audioBase64: string | undefined;
    let audioMimeType: string | undefined;
    const audioEntry = formData.get("audio");

    if (
      audioEntry instanceof File &&
      audioEntry.size > 0 &&
      audioEntry.size <= MAX_VOICE_AUDIO_BYTES
    ) {
      const buffer = Buffer.from(await audioEntry.arrayBuffer());
      audioBase64 = buffer.toString("base64");
      audioMimeType = audioEntry.type || "audio/webm";
    }

    if (!audioBase64 && !textCommand) {
      return data(
        { ok: false, voiceError: "upstream_failed" as const },
        { status: 400 }
      );
    }

    const [parcels, livestockGroups] = await Promise.all([
      prisma.farmParcel.findMany({
        where: { farmerId: farmer.id },
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, cropType: true, region: true },
      }),
      prisma.livestockGroup
        .findMany({
          where: { farmerId: farmer.id },
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, species: true, count: true },
        })
        .catch(() => []),
    ]);

    try {
      const voiceResult = await parseFarmVoiceCommand({
        lang,
        audioBase64,
        audioMimeType,
        textCommand: textCommand || undefined,
        defaultRegion: farmer.region,
        parcels,
        livestockGroups,
        todayIso: new Date().toISOString().slice(0, 10),
      });
      return data({ ok: true, voiceResult });
    } catch (error) {
      if (error instanceof PlantDiagnosisError) {
        const status =
          error.code === "not_configured"
            ? 503
            : error.code === "rate_limited"
              ? 429
              : 502;
        return data(
          {
            ok: false,
            voiceError:
              error.code === "not_configured" || error.code === "rate_limited"
                ? error.code
                : ("upstream_failed" as const),
          },
          { status }
        );
      }
      console.error("Farm voice parse error:", error);
      return data(
        { ok: false, voiceError: "upstream_failed" as const },
        { status: 500 }
      );
    }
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
    const latitude = parseMoroccoLat(formData.get("latitude"));
    const longitude = parseMoroccoLon(formData.get("longitude"));
    const soilType = normalizeSoilType(formData.get("soilType"));
    const irrigationType = normalizeIrrigationType(
      formData.get("irrigationType")
    );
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
        latitude: latitude !== null && longitude !== null ? latitude : null,
        longitude: latitude !== null && longitude !== null ? longitude : null,
        soilType,
        irrigationType,
        areaHa,
        treeCount,
      },
    });

    return data({ ok: true });
  }

  if (intent === "update_parcel_meta") {
    const parcelId = String(formData.get("parcelId") || "").trim();
    if (!OBJECT_ID_REGEX.test(parcelId)) {
      return data({ ok: false }, { status: 400 });
    }

    const owned = await prisma.farmParcel.findFirst({
      where: { id: parcelId, farmerId: farmer.id },
      select: { id: true },
    });
    if (!owned) return data({ ok: false }, { status: 403 });

    const updateData: {
      latitude?: number;
      longitude?: number;
      soilType?: string;
      irrigationType?: string;
    } = {};
    const lat = parseMoroccoLat(formData.get("latitude"));
    const lon = parseMoroccoLon(formData.get("longitude"));
    if (lat !== null && lon !== null) {
      updateData.latitude = lat;
      updateData.longitude = lon;
    }
    if (formData.has("soilType")) {
      updateData.soilType = normalizeSoilType(formData.get("soilType"));
    }
    if (formData.has("irrigationType")) {
      updateData.irrigationType = normalizeIrrigationType(
        formData.get("irrigationType")
      );
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.farmParcel.update({
        where: { id: owned.id },
        data: updateData,
      });
    }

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

  if (intent === "add_livestock") {
    const name = String(formData.get("name") || "").trim().slice(0, 80);
    const species = normalizeLivestockSpecies(formData.get("species"));
    const rawCount = Number(formData.get("count") || 1);
    const count = Number.isFinite(rawCount)
      ? Math.max(0, Math.round(rawCount))
      : 1;
    const breed = String(formData.get("breed") || "").trim().slice(0, 60);
    const region = String(formData.get("region") || "").trim().slice(0, 60);

    if (!name) return data({ ok: false, livestockError: "invalid_name" }, { status: 400 });

    try {
      await prisma.livestockGroup.create({
        data: {
          farmerId: farmer.id,
          name,
          species,
          count,
          breed: breed || null,
          region: region || farmer.region || null,
        },
      });
      return data({ ok: true });
    } catch (error) {
      console.error("Failed to create livestock group:", error);
      return data({ ok: false, livestockError: "db_error" }, { status: 500 });
    }
  }

  if (intent === "update_livestock_count") {
    const groupId = String(formData.get("groupId") || "").trim();
    const delta = Number(formData.get("delta") || 0);
    if (!OBJECT_ID_REGEX.test(groupId) || !Number.isFinite(delta)) {
      return data({ ok: false }, { status: 400 });
    }

    const existing = await prisma.livestockGroup.findFirst({
      where: { id: groupId, farmerId: farmer.id },
      select: { id: true, count: true },
    });
    if (!existing) return data({ ok: false }, { status: 404 });

    await prisma.livestockGroup.update({
      where: { id: existing.id },
      data: { count: applyHeadCountDelta(existing.count, delta) },
    });

    return data({ ok: true });
  }

  if (intent === "delete_livestock") {
    const groupId = String(formData.get("groupId") || "").trim();
    if (!OBJECT_ID_REGEX.test(groupId)) {
      return data({ ok: false }, { status: 400 });
    }

    await Promise.all([
      prisma.livestockEvent.deleteMany({
        where: { groupId, farmerId: farmer.id },
      }),
      prisma.livestockGroup.deleteMany({
        where: { id: groupId, farmerId: farmer.id },
      }),
    ]);

    return data({ ok: true });
  }

  if (intent === "add_livestock_event") {
    const groupId = String(formData.get("groupId") || "").trim();
    const type = normalizeLivestockEventType(formData.get("type"));
    const title = String(formData.get("title") || "").trim().slice(0, 120);
    const rawDelta = Number(formData.get("headCountDelta") || 0);
    const headCountDelta = Number.isFinite(rawDelta) ? Math.round(rawDelta) : 0;
    const costMad = Math.max(0, Number(formData.get("costMad") || 0) || 0);
    const revenueMad = Math.max(
      0,
      Number(formData.get("revenueMad") || 0) || 0
    );
    const rawDate = String(formData.get("date") || "").trim();
    const parsedDate = rawDate ? new Date(`${rawDate}T12:00:00Z`) : new Date();
    const date = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const rawNextDue = String(formData.get("nextDueDate") || "").trim();
    const parsedNextDue = rawNextDue ? new Date(`${rawNextDue}T12:00:00Z`) : null;
    const nextDueDate =
      parsedNextDue && !Number.isNaN(parsedNextDue.getTime())
        ? parsedNextDue
        : null;

    if (!OBJECT_ID_REGEX.test(groupId) || !title) {
      return data({ ok: false, livestockError: "invalid_input" }, { status: 400 });
    }

    try {
      const owned = await prisma.livestockGroup.findFirst({
        where: { id: groupId, farmerId: farmer.id },
        select: { id: true, count: true },
      });
      if (!owned) {
        return data({ ok: false, livestockError: "not_found" }, { status: 403 });
      }

      await prisma.livestockEvent.create({
        data: {
          groupId: owned.id,
          farmerId: farmer.id,
          type,
          title,
          headCountDelta,
          costMad,
          revenueMad,
          date,
          nextDueDate,
        },
      });

      if (headCountDelta !== 0) {
        await prisma.livestockGroup.update({
          where: { id: owned.id },
          data: { count: applyHeadCountDelta(owned.count, headCountDelta) },
        });
      }

      return data({ ok: true, livestockSaved: true });
    } catch (error) {
      console.error("Failed to save livestock event:", error);
      return data({ ok: false, livestockError: "db_error" }, { status: 500 });
    }
  }

  if (intent === "delete_livestock_event") {
    const eventId = String(formData.get("eventId") || "").trim();
    if (!OBJECT_ID_REGEX.test(eventId)) {
      return data({ ok: false }, { status: 400 });
    }

    await prisma.livestockEvent.deleteMany({
      where: { id: eventId, farmerId: farmer.id },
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
        livestockGroups={loaderData.livestockGroups}
        livestockEvents={loaderData.livestockEvents}
        syncedScans={loaderData.syncedScans}
        pestAlerts={loaderData.pestAlerts}
        morningWeather={loaderData.morningWeather}
      />
    </div>
  );
}
