import { useEffect, useState } from "react";
import { data, redirect } from "react-router";
import {
  AdminDashboardView,
  type AdminInquiryItem,
  type AdminScanItem,
  type StaffUserSummary,
} from "../components/AdminDashboardView";
import { Navbar } from "../components/Navbar";
import { type Language, translations } from "../i18n/translations";
import {
  clearStaffSessionCookie,
  createStaffSessionCookie,
  getCurrentStaffUser,
  hashPassword,
  hasPermission,
  normalizePermissions,
  normalizeRole,
  ROLE_DEFAULT_PERMISSIONS,
  verifyPassword,
} from "../lib/admin-auth.server";
import {
  normalizeAgronomistCategory,
  normalizeAgronomistSeverity,
  PUBLIC_AI_LABEL,
} from "../lib/ai-metrics";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import {
  broadcastRegionalAlert,
  notifyFarmerOfAgronomistReview,
} from "../lib/notifications.server";
import {
  getRegionalOutbreakOverview,
  getRegionalPestAlerts,
  type RegionalOutbreakOverview,
} from "../lib/pest-alerts.server";
import {
  getWeatherCompanionData,
  MOROCCAN_REGIONS,
  normalizeRegionId,
} from "../lib/weather-irrigation.server";
import type { Route } from "./+types/admin";

const LANG_STORAGE_KEY = "naturella_lang";
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function loader({ request }: Route.LoaderArgs) {
  const dbConfigured = isDatabaseConfigured();
  if (!dbConfigured) {
    return {
      dbConfigured: false,
      hasUsers: false,
      currentUser: null as StaffUserSummary | null,
      scans: [] as AdminScanItem[],
      inquiries: [] as AdminInquiryItem[],
      staffUsers: [] as StaffUserSummary[],
      outbreakOverview: null as RegionalOutbreakOverview | null,
    };
  }

  let userCount = 0;
  try {
    userCount = await prisma.user.count();
  } catch (error) {
    console.error("Failed to count staff users:", error);
  }

  const hasUsers = userCount > 0;
  const currentUser = hasUsers ? await getCurrentStaffUser(request) : null;

  if (!currentUser) {
    return {
      dbConfigured: true,
      hasUsers,
      currentUser: null as StaffUserSummary | null,
      scans: [] as AdminScanItem[],
      inquiries: [] as AdminInquiryItem[],
      staffUsers: [] as StaffUserSummary[],
      outbreakOverview: null as RegionalOutbreakOverview | null,
    };
  }

  const canReadScans = hasPermission(currentUser, "scans:read");
  const canReadInquiries = hasPermission(currentUser, "inquiries:read");
  const canManageUsers = hasPermission(currentUser, "users:manage");

  try {
    const [scanRows, inquiryRows, userRows, outbreakOverview] =
      await Promise.all([
        canReadScans
          ? prisma.plantDiagnosis.findMany({
              orderBy: { createdAt: "desc" },
              take: 40,
            })
          : Promise.resolve([]),
        canReadInquiries
          ? prisma.contactInquiry.findMany({
              orderBy: { createdAt: "desc" },
              take: 40,
            })
          : Promise.resolve([]),
        canManageUsers
          ? prisma.user.findMany({
              orderBy: { createdAt: "asc" },
              select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                permissions: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
              },
            })
          : Promise.resolve([]),
        canReadScans
          ? getRegionalOutbreakOverview(30)
          : Promise.resolve(null),
      ]);

    const scans: AdminScanItem[] = scanRows.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      lang: row.lang,
      cropType: row.cropType,
      plantPart: row.plantPart,
      region: row.region,
      farmerNote: row.farmerNote,
      plantName: row.plantName,
      healthStatus: row.healthStatus,
      confidence: row.confidence,
      summary: row.summary,
      darijaSummary: row.darijaSummary,
      needsAgronomist: row.needsAgronomist,
      providerUsed: PUBLIC_AI_LABEL,
      farmerPhone: row.farmerPhone ?? null,
      thumbnailDataUrl: row.thumbnailDataUrl,
      imageDataUrl: row.imageDataUrl ?? row.thumbnailDataUrl,
      possibleProblems: row.possibleProblems.map((p) => ({
        name: p.name,
        category: p.category,
        likelihood: p.likelihood,
      })),
      followUps: (row.followUps ?? []).map((f) => ({
        question: f.question,
        answer: f.answer,
        createdAt: f.createdAt.toISOString(),
      })),
      reviewStatus: row.reviewStatus,
      agronomistNote: row.agronomistNote,
      agronomistLabel: row.agronomistLabel ?? null,
      agronomistCategory: row.agronomistCategory ?? null,
      agronomistSeverity: row.agronomistSeverity ?? null,
      aiAgreed: typeof row.aiAgreed === "boolean" ? row.aiAgreed : null,
      reviewedBy: row.reviewedBy,
      reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    }));

    const inquiries: AdminInquiryItem[] = inquiryRows.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      organization: row.organization,
      subjectLabel: row.subjectLabel,
      subject: row.subject,
      message: row.message,
      emailSent: row.emailSent,
      status: row.status,
      diagnosisId: row.diagnosisId,
    }));

    const staffUsers: StaffUserSummary[] = userRows.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: normalizeRole(u.role),
      permissions: normalizePermissions(u.permissions),
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    }));

    return {
      dbConfigured: true,
      hasUsers,
      currentUser,
      scans,
      inquiries,
      staffUsers,
      outbreakOverview,
    };
  } catch (error) {
    console.error("Failed to load admin portal data:", error);
    return {
      dbConfigured: true,
      hasUsers,
      currentUser,
      scans: [] as AdminScanItem[],
      inquiries: [] as AdminInquiryItem[],
      staffUsers: [] as StaffUserSummary[],
      outbreakOverview: null as RegionalOutbreakOverview | null,
    };
  }
}

export async function action({ request }: Route.ActionArgs) {
  if (!isDatabaseConfigured()) {
    return data({ ok: false, error: "db_unavailable" }, { status: 503 });
  }

  const formData = await request.formData();
  const intent = String(formData.get("intent") || "");

  if (intent === "logout") {
    return redirect("/admin", {
      headers: { "Set-Cookie": clearStaffSessionCookie() },
    });
  }

  if (intent === "bootstrap_admin") {
    const existingCount = await prisma.user.count();
    if (existingCount > 0) {
      return redirect("/admin");
    }

    const fullName = String(formData.get("fullName") || "").trim().slice(0, 80);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (
      fullName.length < 2 ||
      !EMAIL_REGEX.test(email) ||
      password.length < 8
    ) {
      return data({ ok: false, authError: "invalid_input" }, { status: 400 });
    }

    try {
      const created = await prisma.user.create({
        data: {
          fullName,
          email,
          passwordHash: hashPassword(password),
          role: "admin",
          permissions: ROLE_DEFAULT_PERMISSIONS.admin,
          isActive: true,
          lastLoginAt: new Date(),
        },
      });

      return redirect("/admin", {
        headers: {
          "Set-Cookie": createStaffSessionCookie(request, created.id),
        },
      });
    } catch (error) {
      console.error("Failed to bootstrap admin user:", error);
      return data({ ok: false, authError: "bootstrap_failed" }, { status: 500 });
    }
  }

  if (intent === "login") {
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (!EMAIL_REGEX.test(email) || !password) {
      return data(
        { ok: false, authError: "invalid_credentials" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return data(
        { ok: false, authError: "invalid_credentials" },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return data(
        { ok: false, authError: "account_disabled" },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return redirect("/admin", {
      headers: { "Set-Cookie": createStaffSessionCookie(request, user.id) },
    });
  }

  const currentUser = await getCurrentStaffUser(request);
  if (!currentUser) {
    return data({ ok: false }, { status: 401 });
  }

  if (intent === "review_scan") {
    if (!hasPermission(currentUser, "scans:review")) {
      return data({ ok: false }, { status: 403 });
    }

    const scanId = String(formData.get("scanId") || "").trim();
    const reviewStatus = String(
      formData.get("reviewStatus") || "reviewed"
    ).trim();
    const agronomistNote = String(formData.get("agronomistNote") || "")
      .trim()
      .slice(0, 1200);
    const agronomistLabel = String(formData.get("agronomistLabel") || "")
      .trim()
      .slice(0, 120);
    const agronomistCategory = normalizeAgronomistCategory(
      formData.get("agronomistCategory")
    );
    const agronomistSeverity = normalizeAgronomistSeverity(
      formData.get("agronomistSeverity")
    );
    const rawAgreed = String(formData.get("aiAgreed") || "").trim();
    const aiAgreed =
      rawAgreed === "true" ? true : rawAgreed === "false" ? false : null;

    if (!OBJECT_ID_REGEX.test(scanId)) {
      return data({ ok: false }, { status: 400 });
    }

    const validStatus =
      reviewStatus === "pending" ||
      reviewStatus === "reviewed" ||
      reviewStatus === "resolved"
        ? reviewStatus
        : "reviewed";

    const updated = await prisma.plantDiagnosis.update({
      where: { id: scanId },
      data: {
        reviewStatus: validStatus,
        reviewedBy: currentUser.fullName,
        reviewedByUserId: currentUser.id,
        agronomistNote: agronomistNote || null,
        agronomistLabel: agronomistLabel || null,
        agronomistCategory,
        agronomistSeverity,
        aiAgreed,
        reviewedAt: new Date(),
      },
      select: {
        id: true,
        plantName: true,
        region: true,
        deviceToken: true,
        farmerId: true,
        farmerPhone: true,
      },
    });

    let notifyResult = { webPushSent: 0, whatsappCloudSent: false };
    if (agronomistNote) {
      notifyResult = await notifyFarmerOfAgronomistReview({
        scanId: updated.id,
        plantName: updated.plantName,
        agronomistNote,
        reviewedBy: currentUser.fullName,
        deviceToken: updated.deviceToken,
        farmerId: updated.farmerId,
        farmerPhone: updated.farmerPhone,
        region: updated.region,
      });
    }

    return data({ ok: true, notifyResult });
  }

  if (intent === "broadcast_alerts") {
    if (!hasPermission(currentUser, "scans:review")) {
      return data({ ok: false }, { status: 403 });
    }

    let pushSent = 0;
    let waSent = 0;

    const pestAlerts = await getRegionalPestAlerts();
    for (const alert of pestAlerts) {
      if (alert.reportCount < 2) continue;
      const res = await broadcastRegionalAlert({
        kind: "pest_alert",
        region: alert.region,
        title: `Naturella — ${alert.problemName}`,
        body: `${alert.reportCount} recent reports on ${alert.cropName} in ${alert.region}. Inspect your orchard early.`,
        url: "/farm",
      });
      pushSent += res.webPushSent;
      waSent += res.whatsappSent;
    }

    for (const regionCoords of MOROCCAN_REGIONS) {
      const weather = await getWeatherCompanionData(regionCoords.id, "olive");
      if (weather.primaryAlert === "good_to_spray") continue;
      const res = await broadcastRegionalAlert({
        kind: "weather_alert",
        region: regionCoords.id,
        title: `Naturella — ${weather.primaryAlert.replace("_", " ")} (${regionCoords.id})`,
        body: `Temp max ${weather.daily[0]?.tempMax ?? weather.current.temperature}°C, wind ${weather.daily[0]?.windMaxKmh ?? weather.current.windSpeed} km/h. Check irrigation & spraying guidance.`,
        url: `/weather?region=${encodeURIComponent(regionCoords.id)}`,
      });
      pushSent += res.webPushSent;
      waSent += res.whatsappSent;
    }

    return data({
      ok: true,
      broadcastResult: { pushSent, waSent },
    });
  }

  if (intent === "broadcast_region_alert") {
    if (!hasPermission(currentUser, "scans:review")) {
      return data({ ok: false }, { status: 403 });
    }

    const region = normalizeRegionId(String(formData.get("region") || ""));
    const rawKind = String(formData.get("kind") || "pest_alert");
    const kind = rawKind === "weather_alert" ? "weather_alert" : "pest_alert";
    const title = String(formData.get("title") || "").trim().slice(0, 120);
    const body = String(formData.get("body") || "").trim().slice(0, 320);
    const force = formData.get("force") === "true";

    if (!title || !body) {
      return data({ ok: false, error: "invalid_input" }, { status: 400 });
    }

    const result = await broadcastRegionalAlert({
      kind,
      region,
      title,
      body,
      url:
        kind === "weather_alert"
          ? `/weather?region=${encodeURIComponent(region)}`
          : "/farm",
      force,
    });

    return data({
      ok: true,
      regionBroadcastResult: {
        region,
        ...result,
      },
    });
  }

  if (intent === "update_inquiry") {
    if (!hasPermission(currentUser, "inquiries:manage")) {
      return data({ ok: false }, { status: 403 });
    }

    const inquiryId = String(formData.get("inquiryId") || "").trim();
    const status = String(formData.get("status") || "new").trim();

    if (!OBJECT_ID_REGEX.test(inquiryId)) {
      return data({ ok: false }, { status: 400 });
    }

    const validStatus =
      status === "new" || status === "replied" || status === "closed"
        ? status
        : "new";

    await prisma.contactInquiry.update({
      where: { id: inquiryId },
      data: { status: validStatus },
    });

    return data({ ok: true });
  }

  if (intent === "create_user") {
    if (!hasPermission(currentUser, "users:manage")) {
      return data({ ok: false }, { status: 403 });
    }

    const fullName = String(formData.get("fullName") || "").trim().slice(0, 80);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const role = normalizeRole(String(formData.get("role") || "staff"));
    const rawPerms = formData
      .getAll("permissions")
      .map((v) => String(v));
    const permissions =
      role === "admin"
        ? ROLE_DEFAULT_PERMISSIONS.admin
        : normalizePermissions(rawPerms);

    if (
      fullName.length < 2 ||
      !EMAIL_REGEX.test(email) ||
      password.length < 8
    ) {
      return data({ ok: false, error: "invalid_input" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return data({ ok: false, error: "duplicate_email" }, { status: 409 });
    }

    await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash: hashPassword(password),
        role,
        permissions,
        isActive: true,
      },
    });

    return data({ ok: true });
  }

  if (intent === "update_user") {
    if (!hasPermission(currentUser, "users:manage")) {
      return data({ ok: false }, { status: 403 });
    }

    const userId = String(formData.get("userId") || "").trim();
    if (!OBJECT_ID_REGEX.test(userId)) {
      return data({ ok: false }, { status: 400 });
    }

    const isSelf = userId === currentUser.id;
    const role = isSelf
      ? currentUser.role
      : normalizeRole(String(formData.get("role") || "staff"));
    const isActive = isSelf ? true : formData.get("isActive") === "true";
    const rawPerms = formData
      .getAll("permissions")
      .map((v) => String(v));
    const permissions =
      role === "admin"
        ? ROLE_DEFAULT_PERMISSIONS.admin
        : normalizePermissions(rawPerms);

    await prisma.user.update({
      where: { id: userId },
      data: { role, isActive, permissions },
    });

    return data({ ok: true });
  }

  return data({ ok: false }, { status: 400 });
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Naturella — Staff & Agronomist Portal" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export default function AdminPage({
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
      <AdminDashboardView
        lang={lang}
        dbConfigured={loaderData.dbConfigured}
        hasUsers={loaderData.hasUsers}
        currentUser={loaderData.currentUser}
        authError={authError}
        scans={loaderData.scans}
        inquiries={loaderData.inquiries}
        staffUsers={loaderData.staffUsers}
        outbreakOverview={loaderData.outbreakOverview}
      />
    </div>
  );
}
