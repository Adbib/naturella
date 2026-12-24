import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Leaf,
  Lock,
  LogOut,
  Mail,
  Map as MapIcon,
  MessageCircle,
  ShieldAlert,
  Stethoscope,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Form, useFetcher } from "react-router";
import type { Language } from "../i18n/translations";
import {
  AGRONOMIST_CATEGORIES,
  AGRONOMIST_SEVERITIES,
  computeAiAccuracyMetrics,
  PUBLIC_AI_LABEL,
} from "../lib/ai-metrics";
import {
  resolveCanonicalRegionId,
  type RegionalOutbreakOverview,
} from "../lib/morocco-regions";
import type { MoroccanRegionId } from "../lib/weather-irrigation.server";
import { AdminOutbreakMap, REGION_LABELS } from "./AdminOutbreakMap";

export type StaffPermission =
  | "scans:read"
  | "scans:review"
  | "inquiries:read"
  | "inquiries:manage"
  | "users:manage";

export type StaffRole = "admin" | "agronomist" | "staff";

export interface StaffUserSummary {
  id: string;
  fullName: string;
  email: string;
  role: StaffRole;
  permissions: StaffPermission[];
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AdminScanItem {
  id: string;
  createdAt: string;
  lang: string;
  cropType: string | null;
  plantPart: string | null;
  region: string | null;
  farmerNote: string | null;
  plantName: string;
  healthStatus: string;
  confidence: string;
  summary: string;
  darijaSummary: string | null;
  needsAgronomist: boolean;
  providerUsed: string;
  farmerPhone?: string | null;
  thumbnailDataUrl: string | null;
  imageDataUrl: string | null;
  possibleProblems: Array<{
    name: string;
    category: string;
    likelihood: string;
  }>;
  followUps: Array<{
    question: string;
    answer: string;
    createdAt: string;
  }>;
  reviewStatus: string;
  agronomistNote: string | null;
  agronomistLabel?: string | null;
  agronomistCategory?: string | null;
  agronomistSeverity?: string | null;
  aiAgreed?: boolean | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export interface AdminInquiryItem {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  subjectLabel: string | null;
  subject: string;
  message: string;
  emailSent: boolean;
  status: string;
  diagnosisId: string | null;
}

interface AdminDashboardViewProps {
  lang: Language;
  dbConfigured: boolean;
  hasUsers: boolean;
  currentUser: StaffUserSummary | null;
  authError: string | null;
  scans: AdminScanItem[];
  inquiries: AdminInquiryItem[];
  staffUsers: StaffUserSummary[];
  outbreakOverview: RegionalOutbreakOverview | null;
}

type AdminFilter =
  | "all"
  | "map"
  | "urgent"
  | "pending"
  | "reviewed"
  | "inquiries"
  | "staff";

const ALL_PERMS: StaffPermission[] = [
  "scans:read",
  "scans:review",
  "inquiries:read",
  "inquiries:manage",
  "users:manage",
];

const ROLE_PRESETS: Record<StaffRole, StaffPermission[]> = {
  admin: [...ALL_PERMS],
  agronomist: ["scans:read", "scans:review", "inquiries:read"],
  staff: ["scans:read", "inquiries:read", "inquiries:manage"],
};

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    dbErrorTitle: string;
    dbErrorBody: string;
    bootstrapTitle: string;
    bootstrapSubtitle: string;
    bootstrapButton: string;
    loginTitle: string;
    loginSubtitle: string;
    fullNameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    passwordHint: string;
    loginButton: string;
    authErrors: Record<string, string>;
    logout: string;
    stats: {
      totalScans: string;
      urgent: string;
      pending: string;
      inquiries: string;
    };
    filters: Record<AdminFilter, string>;
    roles: Record<StaffRole, string>;
    permissionLabels: Record<StaffPermission, string>;
    reviewStatusLabel: string;
    statuses: Record<"pending" | "reviewed" | "resolved", string>;
    noteLabel: string;
    notePlaceholder: string;
    saveReview: string;
    saving: string;
    savedBadge: string;
    emptyScans: string;
    emptyInquiries: string;
    linkedDiagnosis: string;
    inquiryStatusLabel: string;
    inquiryStatuses: Record<"new" | "replied" | "closed", string>;
    saveInquiry: string;
    staffSection: {
      createTitle: string;
      createButton: string;
      activeLabel: string;
      roleLabel: string;
      permissionsLabel: string;
      updateUser: string;
      activeBadge: string;
      disabledBadge: string;
      duplicateEmail: string;
      invalidInput: string;
      createdMessage: string;
    };
  }
> = {
  ar: {
    title: "بوابة الفريق والمهندسين الفلاحيين — ناتوريلا",
    subtitle:
      "مراجعة الفحوصات المستعجلة، إضافة التوصيات الرسمية، متابعة الرسائل، وإدارة صلاحيات الفريق.",
    dbErrorTitle: "قاعدة البيانات غير متصلة",
    dbErrorBody:
      "تحقق من إعداد DATABASE_URL في الخادم لتفعيل حسابات الفريق والصلاحيات.",
    bootstrapTitle: "إنشاء أول حساب مدير (Admin)",
    bootstrapSubtitle:
      "لا يوجد أي حساب موظف بعد. أنشئ أول حساب مدير لإدارة البوابة وإضافة المهندسين الفلاحيين.",
    bootstrapButton: "إنشاء حساب المدير والدخول",
    loginTitle: "دخول فريق ناتوريلا",
    loginSubtitle: "سجل الدخول بالبريد الإلكتروني وكلمة المرور.",
    fullNameLabel: "الاسم الكامل",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    passwordHint: "8 أحرف على الأقل",
    loginButton: "تسجيل الدخول",
    authErrors: {
      invalid_credentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      account_disabled: "هذا الحساب موقوف حالياً. تواصل مع المدير.",
      invalid_input: "يرجى إدخال جميع البيانات بشكل صحيح (كلمة المرور 8 أحرف على الأقل).",
      bootstrap_failed: "تعذر إنشاء الحساب الأول.",
    },
    logout: "تسجيل الخروج",
    stats: {
      totalScans: "إجمالي الفحوصات",
      urgent: "حالات مستعجلة",
      pending: "قيد المراجعة",
      inquiries: "رسائل التواصل",
    },
    filters: {
      all: "كل الفحوصات",
      map: "خريطة البؤر",
      urgent: "مستعجل / خبير",
      pending: "قيد الانتظار",
      reviewed: "تمت المراجعة",
      inquiries: "الرسائل",
      staff: "الفريق والصلاحيات",
    },
    roles: {
      admin: "مدير (Admin)",
      agronomist: "مهندس فلاحي",
      staff: "موظف متابعة",
    },
    permissionLabels: {
      "scans:read": "عرض الفحوصات",
      "scans:review": "تقييم وتوصية الفحوصات",
      "inquiries:read": "عرض رسائل التواصل",
      "inquiries:manage": "تحديث حالة الرسائل",
      "users:manage": "إدارة الفريق والصلاحيات",
    },
    reviewStatusLabel: "حالة المراجعة",
    statuses: {
      pending: "قيد الانتظار",
      reviewed: "تمت المراجعة",
      resolved: "تم الحل",
    },
    noteLabel: "توصية المهندس الفلاحي (تظهر للفلاح)",
    notePlaceholder: "اكتب التشخيص المؤكد أو التوصية العملية...",
    saveReview: "حفظ التوصية",
    saving: "جاري الحفظ...",
    savedBadge: "تم الحفظ",
    emptyScans: "لا توجد فحوصات مطابقة لهذا الفلتر.",
    emptyInquiries: "لا توجد رسائل تواصل مسجلة بعد.",
    linkedDiagnosis: "مرتبط بفحص",
    inquiryStatusLabel: "حالة الطلب",
    inquiryStatuses: {
      new: "جديد",
      replied: "تم الرد",
      closed: "مغلق",
    },
    saveInquiry: "تحديث الحالة",
    staffSection: {
      createTitle: "إضافة عضو جديد للفريق",
      createButton: "إضافة الحساب",
      activeLabel: "الحساب مفعل",
      roleLabel: "الدور",
      permissionsLabel: "الصلاحيات",
      updateUser: "حفظ الصلاحيات",
      activeBadge: "مفعل",
      disabledBadge: "موقوف",
      duplicateEmail: "هذا البريد الإلكتروني مسجل مسبقاً.",
      invalidInput: "تحقق من الاسم، البريد، وكلمة المرور (8 أحرف على الأقل).",
      createdMessage: "تمت إضافة العضو بنجاح.",
    },
  },
  fr: {
    title: "Portail Équipe & Agronomes — Naturella",
    subtitle:
      "Triez les diagnostics urgents, publiez des avis agronomiques officiels et gérez les accès de l'équipe.",
    dbErrorTitle: "Base de données non connectée",
    dbErrorBody:
      "Vérifiez DATABASE_URL sur le serveur pour activer les comptes et permissions.",
    bootstrapTitle: "Créer le premier compte Administrateur",
    bootstrapSubtitle:
      "Aucun utilisateur staff n'existe encore. Créez le premier administrateur pour démarrer.",
    bootstrapButton: "Créer l'administrateur et entrer",
    loginTitle: "Connexion équipe Naturella",
    loginSubtitle: "Connectez-vous avec votre email et mot de passe.",
    fullNameLabel: "Nom complet",
    emailLabel: "Email",
    passwordLabel: "Mot de passe",
    passwordHint: "8 caractères minimum",
    loginButton: "Se connecter",
    authErrors: {
      invalid_credentials: "Email ou mot de passe incorrect.",
      account_disabled: "Ce compte est désactivé. Contactez un administrateur.",
      invalid_input: "Vérifiez les champs (mot de passe de 8 caractères minimum).",
      bootstrap_failed: "Impossible de créer le premier compte.",
    },
    logout: "Déconnexion",
    stats: {
      totalScans: "Total analyses",
      urgent: "Urgent / Avis requis",
      pending: "En attente",
      inquiries: "Demandes contact",
    },
    filters: {
      all: "Toutes",
      map: "Carte foyers",
      urgent: "Urgentes",
      pending: "À revoir",
      reviewed: "Revues",
      inquiries: "Demandes",
      staff: "Équipe & Droits",
    },
    roles: {
      admin: "Administrateur",
      agronomist: "Agronome",
      staff: "Staff",
    },
    permissionLabels: {
      "scans:read": "Voir les analyses",
      "scans:review": "Valider / noter les analyses",
      "inquiries:read": "Voir les demandes",
      "inquiries:manage": "Gérer les demandes",
      "users:manage": "Gérer l'équipe & droits",
    },
    reviewStatusLabel: "Statut de suivi",
    statuses: {
      pending: "En attente",
      reviewed: "Vérifié",
      resolved: "Résolu",
    },
    noteLabel: "Avis officiel de l'agronome (visible côté agriculteur)",
    notePlaceholder: "Confirmez le diagnostic ou précisez la conduite à tenir...",
    saveReview: "Enregistrer l'avis",
    saving: "Enregistrement...",
    savedBadge: "Enregistré",
    emptyScans: "Aucune analyse pour ce filtre.",
    emptyInquiries: "Aucune demande enregistrée.",
    linkedDiagnosis: "Lié à l'analyse",
    inquiryStatusLabel: "Statut",
    inquiryStatuses: {
      new: "Nouveau",
      replied: "Répondu",
      closed: "Clôturé",
    },
    saveInquiry: "Mettre à jour",
    staffSection: {
      createTitle: "Ajouter un membre d'équipe",
      createButton: "Créer le compte",
      activeLabel: "Compte actif",
      roleLabel: "Rôle",
      permissionsLabel: "Permissions",
      updateUser: "Enregistrer",
      activeBadge: "Actif",
      disabledBadge: "Désactivé",
      duplicateEmail: "Cet email est déjà utilisé.",
      invalidInput: "Vérifiez le nom, l'email et le mot de passe (8+ car.).",
      createdMessage: "Compte créé avec succès.",
    },
  },
  en: {
    title: "Staff & Agronomist Portal — Naturella",
    subtitle:
      "Triage urgent plant scans, publish official agronomist notes, manage inquiries, and configure staff permissions.",
    dbErrorTitle: "Database not connected",
    dbErrorBody:
      "Configure DATABASE_URL on the server to enable staff accounts and permissions.",
    bootstrapTitle: "Create First Admin Account",
    bootstrapSubtitle:
      "No staff users exist yet. Create the first administrator account to manage the portal.",
    bootstrapButton: "Create Admin & Sign In",
    loginTitle: "Naturella Staff Sign-In",
    loginSubtitle: "Sign in with your staff email and password.",
    fullNameLabel: "Full name",
    emailLabel: "Email",
    passwordLabel: "Password",
    passwordHint: "At least 8 characters",
    loginButton: "Sign in",
    authErrors: {
      invalid_credentials: "Incorrect email or password.",
      account_disabled: "This account is disabled. Contact an administrator.",
      invalid_input: "Please check all fields (password must be at least 8 characters).",
      bootstrap_failed: "Could not create initial admin account.",
    },
    logout: "Sign out",
    stats: {
      totalScans: "Total scans",
      urgent: "Urgent / Expert needed",
      pending: "Pending review",
      inquiries: "Contact inquiries",
    },
    filters: {
      all: "All scans",
      map: "Outbreak map",
      urgent: "Urgent",
      pending: "Pending",
      reviewed: "Reviewed",
      inquiries: "Inquiries",
      staff: "Staff & Permissions",
    },
    roles: {
      admin: "Admin",
      agronomist: "Agronomist",
      staff: "Staff",
    },
    permissionLabels: {
      "scans:read": "View scans",
      "scans:review": "Review & annotate scans",
      "inquiries:read": "View inquiries",
      "inquiries:manage": "Update inquiry status",
      "users:manage": "Manage staff & permissions",
    },
    reviewStatusLabel: "Review status",
    statuses: {
      pending: "Pending",
      reviewed: "Reviewed",
      resolved: "Resolved",
    },
    noteLabel: "Official agronomist note (shown to farmer)",
    notePlaceholder: "Confirm diagnosis, pruning/irrigation advice, or ONCA referral...",
    saveReview: "Save review",
    saving: "Saving...",
    savedBadge: "Saved",
    emptyScans: "No scans match this filter.",
    emptyInquiries: "No contact inquiries recorded yet.",
    linkedDiagnosis: "Linked scan",
    inquiryStatusLabel: "Status",
    inquiryStatuses: {
      new: "New",
      replied: "Replied",
      closed: "Closed",
    },
    saveInquiry: "Update status",
    staffSection: {
      createTitle: "Add new staff member",
      createButton: "Create staff user",
      activeLabel: "Account active",
      roleLabel: "Role",
      permissionsLabel: "Permissions",
      updateUser: "Save permissions",
      activeBadge: "Active",
      disabledBadge: "Disabled",
      duplicateEmail: "A user with this email already exists.",
      invalidInput: "Check name, email, and password (8+ chars).",
      createdMessage: "Staff user created.",
    },
  },
};

function can(user: StaffUserSummary, perm: StaffPermission): boolean {
  return user.role === "admin" || user.permissions.includes(perm);
}

function ScanReviewCard({
  scan,
  canReview,
  onInspectPhoto,
  copy,
  lang,
}: {
  scan: AdminScanItem;
  canReview: boolean;
  onInspectPhoto: (photoUrl: string, title: string) => void;
  copy: (typeof COPY)["en"];
  lang: Language;
}) {
  const fetcher = useFetcher();
  const isSaving = fetcher.state !== "idle";
  const saved = Boolean(fetcher.state === "idle" && fetcher.data?.ok);
  const fullOrThumb = scan.imageDataUrl || scan.thumbnailDataUrl;
  const [labelValue, setLabelValue] = useState(scan.agronomistLabel ?? "");
  const [aiAgreedVal, setAiAgreedVal] = useState<string>(
    scan.aiAgreed === true ? "true" : scan.aiAgreed === false ? "false" : ""
  );
  const topAiProblem = scan.possibleProblems[0]?.name ?? "";

  return (
    <article className="rounded-2xl border border-beige bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-4">
        <div className="flex items-start gap-3.5">
          {fullOrThumb ? (
            <button
              type="button"
              onClick={() => onInspectPhoto(fullOrThumb, scan.plantName)}
              aria-label={`Zoom ${scan.plantName}`}
              className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-beige"
            >
              <img
                src={scan.thumbnailDataUrl || fullOrThumb}
                alt={scan.plantName}
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-forest-deep/45 opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
            </button>
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-parchment text-forest">
              <Leaf className="h-6 w-6" aria-hidden="true" />
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-xl font-semibold text-forest">
                {scan.plantName}
              </h3>
              {(scan.healthStatus === "urgent" || scan.needsAgronomist) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-clay/35 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-950">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  <span>{scan.healthStatus}</span>
                </span>
              )}
              <span className="rounded-full border border-beige bg-parchment px-2.5 py-0.5 text-xs font-medium text-olive">
                {scan.reviewStatus}
              </span>
            </div>

            <p className="mt-1 text-xs text-olive">
              {new Date(scan.createdAt).toLocaleString()} •{" "}
              {[scan.cropType, scan.plantPart, scan.region]
                .filter(Boolean)
                .join(" • ") || scan.lang.toUpperCase()}
            </p>
          </div>
        </div>

        <span className="text-[0.72rem] text-olive/80">
          {PUBLIC_AI_LABEL}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm text-earth">
        <p>{scan.darijaSummary || scan.summary}</p>
        {scan.farmerNote && (
          <p className="rounded-xl border border-beige bg-ivory px-3.5 py-2 text-xs text-olive">
            <strong>Note:</strong> {scan.farmerNote}
          </p>
        )}
        {scan.possibleProblems.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {scan.possibleProblems.map((p, i) => (
              <span
                key={`${p.name}-${i}`}
                className="rounded-lg border border-beige bg-parchment/70 px-2.5 py-1 text-xs text-forest"
              >
                {p.name} ({p.likelihood})
              </span>
            ))}
          </div>
        )}
        {scan.followUps.length > 0 && (
          <ul className="mt-2 space-y-1.5 rounded-xl border border-beige bg-ivory p-3 text-xs">
            {scan.followUps.map((f, i) => (
              <li key={i}>
                <span className="font-semibold text-forest">Q:</span>{" "}
                {f.question} — <span className="text-olive">{f.answer}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {canReview ? (
        <fetcher.Form
          method="post"
          className="mt-5 grid gap-3 border-t border-beige pt-4 sm:grid-cols-12"
        >
          <input type="hidden" name="intent" value="review_scan" />
          <input type="hidden" name="scanId" value={scan.id} />
          <input type="hidden" name="aiAgreed" value={aiAgreedVal} />

          {/* Structured Gold-Standard ML Labeling Row */}
          <div className="sm:col-span-5">
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-earth">
                {lang === "ar"
                  ? "التشخيص المؤكد (لـ ML)"
                  : lang === "fr"
                    ? "Diagnostic confirmé (ML)"
                    : "Confirmed label (ML)"}
              </label>
              {topAiProblem && labelValue !== topAiProblem && (
                <button
                  type="button"
                  onClick={() => setLabelValue(topAiProblem)}
                  className="cursor-pointer rounded-full border border-beige bg-parchment px-2 py-0.5 text-[10px] font-semibold text-forest hover:border-gold"
                >
                  {lang === "ar" ? "نسخ AI" : lang === "fr" ? "Copier IA" : "Copy AI"}
                </button>
              )}
            </div>
            <input
              type="text"
              name="agronomistLabel"
              maxLength={120}
              value={labelValue}
              onChange={(e) => setLabelValue(e.target.value)}
              placeholder={topAiProblem || (lang === "ar" ? "مثال: عين الطاووس" : "e.g. Peacock spot")}
              className="min-h-10 w-full rounded-xl border border-beige bg-ivory px-3 py-1.5 text-xs text-ink focus:border-forest"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-earth">
              {lang === "ar" ? "الفئة" : lang === "fr" ? "Catégorie" : "Category"}
            </label>
            <select
              name="agronomistCategory"
              defaultValue={scan.agronomistCategory ?? ""}
              className="min-h-10 w-full rounded-xl border border-beige bg-ivory px-2.5 py-1.5 text-xs text-ink focus:border-forest"
            >
              <option value="">—</option>
              {AGRONOMIST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-earth">
              {lang === "ar" ? "دقة الذكاء الاصطناعي" : lang === "fr" ? "Avis sur l'IA" : "AI accuracy verdict"}
            </label>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setAiAgreedVal(aiAgreedVal === "true" ? "" : "true")
                }
                className={`inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold transition-colors ${
                  aiAgreedVal === "true"
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-beige bg-ivory text-earth hover:border-emerald-500"
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === "ar" ? "صحيح" : lang === "fr" ? "Exact" : "Correct"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAiAgreedVal(aiAgreedVal === "false" ? "" : "false")
                }
                className={`inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold transition-colors ${
                  aiAgreedVal === "false"
                    ? "border-clay bg-clay text-white"
                    : "border-beige bg-ivory text-earth hover:border-clay"
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === "ar" ? "خطأ" : lang === "fr" ? "Inexact" : "Missed"}</span>
              </button>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-earth">
              {lang === "ar" ? "الخطورة المؤكدة" : lang === "fr" ? "Gravité confirmée" : "Confirmed severity"}
            </label>
            <select
              name="agronomistSeverity"
              defaultValue={scan.agronomistSeverity ?? scan.healthStatus}
              className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-xs text-ink focus:border-forest"
            >
              <option value="">—</option>
              {AGRONOMIST_SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-earth">
              {copy.reviewStatusLabel}
            </label>
            <select
              name="reviewStatus"
              defaultValue={scan.reviewStatus}
              className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink focus:border-forest"
            >
              <option value="pending">{copy.statuses.pending}</option>
              <option value="reviewed">{copy.statuses.reviewed}</option>
              <option value="resolved">{copy.statuses.resolved}</option>
            </select>
          </div>

          <div className="sm:col-span-6">
            <label className="mb-1 block text-xs font-semibold text-earth">
              {copy.noteLabel}
            </label>
            <textarea
              name="agronomistNote"
              rows={2}
              maxLength={1200}
              defaultValue={scan.agronomistNote ?? ""}
              placeholder={copy.notePlaceholder}
              className="w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink focus:border-forest"
            />
          </div>

          <div className="flex items-center justify-between gap-3 sm:col-span-12">
            <div className="text-xs text-olive">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.savedBadge}</span>
                </span>
              ) : scan.reviewedBy ? (
                <span>{scan.reviewedBy}</span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {scan.farmerPhone && scan.agronomistNote && (
                <a
                  href={`https://wa.me/${scan.farmerPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Naturella (${scan.plantName}): ${scan.agronomistNote}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-emerald-700/35 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>{isSaving ? copy.saving : copy.saveReview}</span>
              </button>
            </div>
          </div>
        </fetcher.Form>
      ) : (
        scan.agronomistNote && (
          <p className="mt-4 rounded-xl border border-emerald-700/25 bg-emerald-50 p-3 text-xs text-emerald-950">
            <strong>{scan.reviewedBy || "Agronomist"}:</strong>{" "}
            {scan.agronomistNote}
          </p>
        )
      )}
    </article>
  );
}

function InquiryCard({
  inquiry,
  canManage,
  copy,
}: {
  inquiry: AdminInquiryItem;
  canManage: boolean;
  copy: (typeof COPY)["en"];
}) {
  const fetcher = useFetcher();
  const isSaving = fetcher.state !== "idle";

  return (
    <article className="rounded-2xl border border-beige bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-beige pb-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-forest">
            {inquiry.fullName}{" "}
            {inquiry.organization && (
              <span className="text-sm font-normal text-olive">
                • {inquiry.organization}
              </span>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-olive">
            {inquiry.email}
            {inquiry.phone ? ` • ${inquiry.phone}` : ""} •{" "}
            {new Date(inquiry.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {inquiry.diagnosisId && (
            <span className="rounded-full border border-gold/40 bg-parchment px-2.5 py-0.5 text-xs font-semibold text-gold-muted">
              {copy.linkedDiagnosis}: {inquiry.diagnosisId.slice(-6)}
            </span>
          )}
          <span className="rounded-full border border-beige bg-ivory px-2.5 py-0.5 text-xs font-semibold text-forest">
            {inquiry.subjectLabel || inquiry.subject}
          </span>
        </div>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-earth">
        {inquiry.message}
      </p>

      {canManage && (
        <fetcher.Form
          method="post"
          className="mt-4 flex flex-wrap items-end gap-3 border-t border-beige pt-3"
        >
          <input type="hidden" name="intent" value="update_inquiry" />
          <input type="hidden" name="inquiryId" value={inquiry.id} />

          <div>
            <label className="mb-1 block text-xs font-semibold text-earth">
              {copy.inquiryStatusLabel}
            </label>
            <select
              name="status"
              defaultValue={inquiry.status}
              className="min-h-10 rounded-xl border border-beige bg-ivory px-3 py-1.5 text-sm text-ink focus:border-forest"
            >
              <option value="new">{copy.inquiryStatuses.new}</option>
              <option value="replied">{copy.inquiryStatuses.replied}</option>
              <option value="closed">{copy.inquiryStatuses.closed}</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="min-h-10 cursor-pointer rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {isSaving ? copy.saving : copy.saveInquiry}
          </button>
        </fetcher.Form>
      )}
    </article>
  );
}

function StaffMemberCard({
  member,
  isSelf,
  copy,
}: {
  member: StaffUserSummary;
  isSelf: boolean;
  copy: (typeof COPY)["en"];
}) {
  const fetcher = useFetcher();
  const [role, setRole] = useState<StaffRole>(member.role);
  const [perms, setPerms] = useState<StaffPermission[]>(member.permissions);
  const [isActive, setIsActive] = useState(member.isActive);

  const isSaving = fetcher.state !== "idle";
  const saved = Boolean(fetcher.state === "idle" && fetcher.data?.ok);

  const togglePerm = (perm: StaffPermission) => {
    setPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  return (
    <article className="rounded-2xl border border-beige bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige pb-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-forest">
            {member.fullName}
          </h3>
          <p className="text-xs text-olive">{member.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-beige bg-parchment px-2.5 py-0.5 text-xs font-semibold text-forest">
            {copy.roles[member.role]}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              member.isActive
                ? "border-emerald-700/30 bg-emerald-50 text-emerald-900"
                : "border-clay/35 bg-red-50 text-red-950"
            }`}
          >
            {member.isActive
              ? copy.staffSection.activeBadge
              : copy.staffSection.disabledBadge}
          </span>
        </div>
      </div>

      <fetcher.Form method="post" className="mt-4 space-y-4">
        <input type="hidden" name="intent" value="update_user" />
        <input type="hidden" name="userId" value={member.id} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-earth">
              {copy.staffSection.roleLabel}
            </label>
            <select
              name="role"
              value={role}
              disabled={isSelf}
              onChange={(e) => {
                const nextRole = e.target.value as StaffRole;
                setRole(nextRole);
                setPerms(ROLE_PRESETS[nextRole]);
              }}
              className="min-h-10 w-full rounded-xl border border-beige bg-ivory px-3 py-1.5 text-sm text-ink disabled:opacity-60"
            >
              <option value="admin">{copy.roles.admin}</option>
              <option value="agronomist">{copy.roles.agronomist}</option>
              <option value="staff">{copy.roles.staff}</option>
            </select>
            {isSelf && <input type="hidden" name="role" value={role} />}
          </div>

          <div className="flex items-end">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-forest">
              <input
                type="checkbox"
                name="isActive"
                value="true"
                checked={isActive}
                disabled={isSelf}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              <span>{copy.staffSection.activeLabel}</span>
            </label>
            {isSelf && <input type="hidden" name="isActive" value="true" />}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-earth">
            {copy.staffSection.permissionsLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_PERMS.map((perm) => {
              const checked = role === "admin" || perms.includes(perm);
              return (
                <label
                  key={perm}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-beige bg-ivory px-3 py-1.5 text-xs font-medium text-forest"
                >
                  <input
                    type="checkbox"
                    name="permissions"
                    value={perm}
                    checked={checked}
                    disabled={role === "admin"}
                    onChange={() => togglePerm(perm)}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>{copy.permissionLabels[perm]}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{copy.savedBadge}</span>
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="min-h-10 cursor-pointer rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {isSaving ? copy.saving : copy.staffSection.updateUser}
          </button>
        </div>
      </fetcher.Form>
    </article>
  );
}

function CreateStaffPanel({ copy }: { copy: (typeof COPY)["en"] }) {
  const fetcher = useFetcher();
  const [role, setRole] = useState<StaffRole>("agronomist");
  const [perms, setPerms] = useState<StaffPermission[]>(
    ROLE_PRESETS.agronomist
  );

  const isSaving = fetcher.state !== "idle";
  const data = fetcher.data as { ok?: boolean; error?: string } | undefined;

  const togglePerm = (perm: StaffPermission) => {
    setPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  return (
    <div className="rounded-2xl border border-gold/40 bg-parchment/60 p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <UserPlus className="h-5 w-5 text-forest" aria-hidden="true" />
        <h2 className="font-serif text-xl font-semibold text-forest">
          {copy.staffSection.createTitle}
        </h2>
      </div>

      <fetcher.Form method="post" className="mt-4 grid gap-4 sm:grid-cols-3">
        <input type="hidden" name="intent" value="create_user" />

        <div>
          <label className="mb-1 block text-xs font-semibold text-earth">
            {copy.fullNameLabel}
          </label>
          <input
            type="text"
            name="fullName"
            required
            maxLength={80}
            className="min-h-11 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-earth">
            {copy.emailLabel}
          </label>
          <input
            type="email"
            name="email"
            required
            maxLength={150}
            className="min-h-11 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-earth">
            {copy.passwordLabel}
          </label>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            placeholder={copy.passwordHint}
            className="min-h-11 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm text-ink"
          />
        </div>

        <div className="sm:col-span-1">
          <label className="mb-1 block text-xs font-semibold text-earth">
            {copy.staffSection.roleLabel}
          </label>
          <select
            name="role"
            value={role}
            onChange={(e) => {
              const nextRole = e.target.value as StaffRole;
              setRole(nextRole);
              setPerms(ROLE_PRESETS[nextRole]);
            }}
            className="min-h-11 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="agronomist">{copy.roles.agronomist}</option>
            <option value="staff">{copy.roles.staff}</option>
            <option value="admin">{copy.roles.admin}</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-xs font-semibold text-earth">
            {copy.staffSection.permissionsLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_PERMS.map((perm) => {
              const checked = role === "admin" || perms.includes(perm);
              return (
                <label
                  key={perm}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-beige bg-white px-3 py-1.5 text-xs font-medium text-forest"
                >
                  <input
                    type="checkbox"
                    name="permissions"
                    value={perm}
                    checked={checked}
                    disabled={role === "admin"}
                    onChange={() => togglePerm(perm)}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>{copy.permissionLabels[perm]}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-3">
          <div className="text-xs">
            {data?.ok && (
              <span className="font-semibold text-emerald-800">
                {copy.staffSection.createdMessage}
              </span>
            )}
            {data?.error === "duplicate_email" && (
              <span className="font-semibold text-clay">
                {copy.staffSection.duplicateEmail}
              </span>
            )}
            {data?.error === "invalid_input" && (
              <span className="font-semibold text-clay">
                {copy.staffSection.invalidInput}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="min-h-11 cursor-pointer rounded-full bg-forest px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {isSaving ? copy.saving : copy.staffSection.createButton}
          </button>
        </div>
      </fetcher.Form>
    </div>
  );
}

export function AdminDashboardView({
  lang,
  dbConfigured,
  hasUsers,
  currentUser,
  authError,
  scans,
  inquiries,
  staffUsers,
  outbreakOverview,
}: AdminDashboardViewProps) {
  const copy = COPY[lang];
  const [filter, setFilter] = useState<AdminFilter>("all");
  const [regionFilter, setRegionFilter] = useState<MoroccanRegionId | null>(
    null
  );
  const [focusedMapRegion, setFocusedMapRegion] =
    useState<MoroccanRegionId | null>(null);
  const [exportStatus, setExportStatus] = useState<
    "labeled" | "resolved" | "pending" | "all"
  >("labeled");
  const [exportFormat, setExportFormat] = useState<"csv" | "json" | "jsonl">(
    "csv"
  );
  const [exportIncludeImages, setExportIncludeImages] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (zoomPhoto && !dialog.open) {
      dialog.showModal();
    } else if (!zoomPhoto && dialog.open) {
      dialog.close();
    }
  }, [zoomPhoto]);

  if (!dbConfigured) {
    return (
      <main id="main-content" className="mx-auto max-w-xl px-5 pt-32 pb-20">
        <div className="rounded-2xl border border-amber-700/35 bg-amber-50 p-6 text-amber-950">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-2xl font-semibold">
                {copy.dbErrorTitle}
              </h1>
              <p className="mt-2 text-sm leading-relaxed">{copy.dbErrorBody}</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!hasUsers) {
    return (
      <main id="main-content" className="mx-auto max-w-md px-5 pt-32 pb-20">
        <div className="rounded-2xl border border-beige bg-white p-6 shadow-md sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-gold">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-forest">
            {copy.bootstrapTitle}
          </h1>
          <p className="mt-1.5 text-sm text-olive">{copy.bootstrapSubtitle}</p>

          <Form method="post" className="mt-6 space-y-4">
            <input type="hidden" name="intent" value="bootstrap_admin" />

            <div>
              <label
                htmlFor="bootstrap-name"
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {copy.fullNameLabel}
              </label>
              <input
                id="bootstrap-name"
                type="text"
                name="fullName"
                required
                maxLength={80}
                className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              />
            </div>

            <div>
              <label
                htmlFor="bootstrap-email"
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {copy.emailLabel}
              </label>
              <input
                id="bootstrap-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              />
            </div>

            <div>
              <label
                htmlFor="bootstrap-password"
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {copy.passwordLabel} ({copy.passwordHint})
              </label>
              <input
                id="bootstrap-password"
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-clay/35 bg-red-50 px-3.5 py-2.5 text-xs text-red-950"
              >
                {copy.authErrors[authError] || authError}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
            >
              {copy.bootstrapButton}
            </button>
          </Form>
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main id="main-content" className="mx-auto max-w-md px-5 pt-32 pb-20">
        <div className="rounded-2xl border border-beige bg-white p-6 shadow-md sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-gold">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-forest">
            {copy.loginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-olive">{copy.loginSubtitle}</p>

          <Form method="post" className="mt-6 space-y-4">
            <input type="hidden" name="intent" value="login" />

            <div>
              <label
                htmlFor="staff-email"
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {copy.emailLabel}
              </label>
              <input
                id="staff-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {copy.passwordLabel}
              </label>
              <input
                id="staff-password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-clay/35 bg-red-50 px-3.5 py-2.5 text-xs text-red-950"
              >
                {copy.authErrors[authError] || authError}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
            >
              {copy.loginButton}
            </button>
          </Form>
        </div>
      </main>
    );
  }

  const canReadScans = can(currentUser, "scans:read");
  const canReviewScans = can(currentUser, "scans:review");
  const canReadInquiries = can(currentUser, "inquiries:read");
  const canManageInquiries = can(currentUser, "inquiries:manage");
  const canManageUsers = can(currentUser, "users:manage");

  const availableTabs: AdminFilter[] = [
    ...(canReadScans
      ? (["all", "map", "urgent", "pending", "reviewed"] as AdminFilter[])
      : []),
    ...(canReadInquiries ? (["inquiries"] as AdminFilter[]) : []),
    ...(canManageUsers ? (["staff"] as AdminFilter[]) : []),
  ];

  const activeTab = availableTabs.includes(filter)
    ? filter
    : availableTabs[0] ?? "all";

  const urgentCount = scans.filter(
    (s) => s.healthStatus === "urgent" || s.needsAgronomist
  ).length;
  const pendingCount = scans.filter((s) => s.reviewStatus === "pending").length;

  const highRiskRegions = (outbreakOverview?.regions ?? []).filter(
    (r) => r.severity === "high"
  );

  const aiMetrics = computeAiAccuracyMetrics(scans);

  const filteredScans = scans.filter((s) => {
    if (regionFilter && resolveCanonicalRegionId(s.region) !== regionFilter) {
      return false;
    }
    if (activeTab === "urgent") {
      return s.healthStatus === "urgent" || s.needsAgronomist;
    }
    if (activeTab === "pending") return s.reviewStatus === "pending";
    if (activeTab === "reviewed") return s.reviewStatus !== "pending";
    return true;
  });

  return (
    <main id="main-content" className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-muted">
              <Stethoscope className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>
                {currentUser.fullName} • {copy.roles[currentUser.role]}
              </span>
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-earth">{copy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canReviewScans && (
              <Form method="post">
                <input type="hidden" name="intent" value="broadcast_alerts" />
                <button
                  type="submit"
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-amber-700/35 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100"
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lang === "ar"
                      ? "إرسال تنبيهات الجهات"
                      : lang === "fr"
                        ? "Diffuser alertes régionales"
                        : "Broadcast regional alerts"}
                  </span>
                </button>
              </Form>
            )}

            <Form method="post">
              <input type="hidden" name="intent" value="logout" />
              <button
                type="submit"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-xs font-semibold text-clay transition-colors hover:bg-parchment"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{copy.logout}</span>
              </button>
            </Form>
          </div>
        </div>

        {/* Summary Stats */}
        <dl className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-beige bg-white p-4">
            <dt className="text-xs font-semibold text-olive">
              {copy.stats.totalScans}
            </dt>
            <dd className="mt-1 font-serif text-3xl font-semibold text-forest">
              {scans.length}
            </dd>
          </div>
          <div className="rounded-2xl border border-clay/30 bg-red-50/50 p-4">
            <dt className="text-xs font-semibold text-clay">
              {copy.stats.urgent}
            </dt>
            <dd className="mt-1 font-serif text-3xl font-semibold text-red-950">
              {urgentCount}
            </dd>
          </div>
          <div className="rounded-2xl border border-amber-700/25 bg-amber-50/50 p-4">
            <dt className="text-xs font-semibold text-amber-900">
              {copy.stats.pending}
            </dt>
            <dd className="mt-1 font-serif text-3xl font-semibold text-amber-950">
              {pendingCount}
            </dd>
          </div>
          <div className="rounded-2xl border border-beige bg-white p-4">
            <dt className="text-xs font-semibold text-olive">
              {copy.stats.inquiries}
            </dt>
            <dd className="mt-1 font-serif text-3xl font-semibold text-forest">
              {inquiries.length}
            </dd>
          </div>
        </dl>

        {/* AI Accuracy & Structured Labeling Metrics Panel */}
        {canReadScans && scans.length > 0 && (
          <section
            aria-labelledby="ai-metrics-heading"
            className="mb-6 rounded-2xl border border-beige bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-muted">
                <BarChart3 className="h-4 w-4 text-gold" aria-hidden="true" />
                <span id="ai-metrics-heading">
                  {lang === "ar"
                    ? "دقة الذكاء الاصطناعي وجودة التصنيف"
                    : lang === "fr"
                      ? "Précision IA & qualité d'annotation"
                      : "AI Accuracy & Labeling Quality"}
                </span>
              </div>
              <span className="text-xs text-olive">
                {lang === "ar"
                  ? `${aiMetrics.labeledScans} / ${aiMetrics.totalScans} مُصنّف`
                  : lang === "fr"
                    ? `${aiMetrics.labeledScans} / ${aiMetrics.totalScans} annoté(s)`
                    : `${aiMetrics.labeledScans} / ${aiMetrics.totalScans} labeled`}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-beige bg-ivory/70 p-3">
                <p className="text-[11px] font-semibold text-olive">
                  {lang === "ar"
                    ? "نسبة اتفاق المهندس مع AI"
                    : lang === "fr"
                      ? "Accord agronome / IA"
                      : "AI agreement rate"}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-forest">
                  {aiMetrics.agreementRatePct !== null
                    ? `${aiMetrics.agreementRatePct}%`
                    : "—"}
                </p>
                {aiMetrics.agreementRatePct !== null && (
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-beige">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${aiMetrics.agreementRatePct}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-beige bg-ivory/70 p-3">
                <p className="text-[11px] font-semibold text-olive">
                  {lang === "ar"
                    ? "تقييمات صحيحة / خاطئة"
                    : lang === "fr"
                      ? "Exacts / Inexacts"
                      : "Correct / Missed"}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-forest">
                  <span className="text-emerald-800">{aiMetrics.agreedCount}</span>
                  {" / "}
                  <span className="text-clay">{aiMetrics.disagreedCount}</span>
                </p>
              </div>

              <div className="rounded-xl border border-beige bg-ivory/70 p-3">
                <p className="text-[11px] font-semibold text-olive">
                  {lang === "ar"
                    ? "فروقات درجة الخطورة"
                    : lang === "fr"
                      ? "Écarts de gravité"
                      : "Severity mismatches"}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-forest">
                  {aiMetrics.severityMismatches}
                </p>
              </div>

              <div className="rounded-xl border border-beige bg-ivory/70 p-3">
                <p className="text-[11px] font-semibold text-olive">
                  {lang === "ar"
                    ? "حسب مزوّد AI"
                    : lang === "fr"
                      ? "Par modèle / fournisseur"
                      : "By AI provider"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {aiMetrics.byProvider.slice(0, 3).map((p) => (
                    <span
                      key={p.provider}
                      className="rounded-full border border-beige bg-white px-2 py-0.5 text-[11px] font-semibold text-forest"
                    >
                      {p.provider}: {p.agreementRatePct !== null ? `${p.agreementRatePct}%` : `${p.total}`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Labeled Dataset Export Panel */}
        {canReadScans && (
          <section
            aria-labelledby="dataset-export-heading"
            className="mb-8 flex flex-col gap-4 rounded-2xl border border-beige bg-parchment/70 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-muted">
                <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span id="dataset-export-heading">
                  {lang === "ar"
                    ? "تصدير قاعدة البيانات المُعنونة (ML)"
                    : lang === "fr"
                      ? "Export du jeu de données annoté"
                      : "Labeled dataset export"}
                </span>
              </div>
              <p className="max-w-xl text-xs text-earth">
                {lang === "ar"
                  ? "حمّل تشخيصات الفلاحين ومراجعات المهندسين (بدون معلومات شخصية: رقم الهاتف/IP) للتدريب والتحليل."
                  : lang === "fr"
                    ? "Téléchargez les diagnostics et validations agronomiques (données personnelles retirées) pour l'entraînement IA."
                    : "Download verified Moroccan diagnoses and agronomist notes (farmer PII stripped) for fine-tuning and evaluation."}
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-2.5">
              <div>
                <label
                  htmlFor="export-status"
                  className="mb-1 block text-[11px] font-semibold text-olive"
                >
                  {lang === "ar"
                    ? "النطاق"
                    : lang === "fr"
                      ? "Filtre"
                      : "Scope"}
                </label>
                <select
                  id="export-status"
                  value={exportStatus}
                  onChange={(e) =>
                    setExportStatus(
                      e.target.value as
                        | "labeled"
                        | "resolved"
                        | "pending"
                        | "all"
                    )
                  }
                  className="min-h-10 rounded-xl border border-beige bg-white px-3 py-1.5 text-xs font-semibold text-forest focus:border-forest"
                >
                  <option value="labeled">
                    {lang === "ar"
                      ? "المُراجَعة والمحلولة"
                      : lang === "fr"
                        ? "Validés & résolus"
                        : "Reviewed & resolved"}
                  </option>
                  <option value="resolved">
                    {lang === "ar"
                      ? "المحلولة فقط"
                      : lang === "fr"
                        ? "Résolus uniquement"
                        : "Resolved only"}
                  </option>
                  <option value="all">
                    {lang === "ar"
                      ? "كل الفحوصات"
                      : lang === "fr"
                        ? "Tous les diagnostics"
                        : "All scans"}
                  </option>
                  <option value="pending">
                    {lang === "ar"
                      ? "قيد الانتظار"
                      : lang === "fr"
                        ? "En attente"
                        : "Pending only"}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="export-format"
                  className="mb-1 block text-[11px] font-semibold text-olive"
                >
                  {lang === "ar"
                    ? "الصيغة"
                    : lang === "fr"
                      ? "Format"
                      : "Format"}
                </label>
                <select
                  id="export-format"
                  value={exportFormat}
                  onChange={(e) =>
                    setExportFormat(
                      e.target.value as "csv" | "json" | "jsonl"
                    )
                  }
                  className="min-h-10 rounded-xl border border-beige bg-white px-3 py-1.5 text-xs font-semibold text-forest focus:border-forest"
                >
                  <option value="csv">CSV (Excel)</option>
                  <option value="json">JSON</option>
                  <option value="jsonl">JSONL (Fine-tuning)</option>
                </select>
              </div>

              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-beige bg-white px-3 py-1.5 text-xs text-earth">
                <input
                  type="checkbox"
                  checked={exportIncludeImages}
                  onChange={(e) => setExportIncludeImages(e.target.checked)}
                  className="h-3.5 w-3.5 accent-forest"
                />
                <span>
                  {lang === "ar"
                    ? "تضمين الصور"
                    : lang === "fr"
                      ? "Inclure photos"
                      : "Include photos"}
                </span>
              </label>

              <a
                href={`/api/admin-export?format=${exportFormat}&status=${exportStatus}&includeImages=${exportIncludeImages ? "1" : "0"}`}
                download
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === "ar"
                    ? "تحميل الملف"
                    : lang === "fr"
                      ? "Télécharger"
                      : "Download"}
                </span>
              </a>
            </div>
          </section>
        )}

        {/* High-risk regional outbreak alert strip */}
        {canReadScans && highRiskRegions.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-950">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
              <span>
                {lang === "ar"
                  ? `بؤر ذات خطر مرتفع: ${highRiskRegions.map((r) => REGION_LABELS[r.regionId].ar).join(" • ")}`
                  : lang === "fr"
                    ? `Foyers à risque élevé : ${highRiskRegions.map((r) => REGION_LABELS[r.regionId].fr).join(" • ")}`
                    : `High-risk outbreak regions: ${highRiskRegions.map((r) => REGION_LABELS[r.regionId].en).join(" • ")}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setFocusedMapRegion(highRiskRegions[0].regionId);
                setFilter("map");
              }}
              className="cursor-pointer rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-950 hover:bg-red-100"
            >
              {lang === "ar"
                ? "فتح الخريطة وإرسال تنبيه"
                : lang === "fr"
                  ? "Ouvrir carte & alerter"
                  : "Open map & broadcast"}
            </button>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {availableTabs.map((key) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-forest bg-forest text-ivory"
                    : "border-beige bg-white text-earth hover:border-gold"
                }`}
              >
                {key === "map" && (
                  <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {key === "inquiries" && (
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {key === "staff" && (
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copy.filters[key]}</span>
              </button>
            );
          })}

          {regionFilter && activeTab !== "map" && activeTab !== "staff" && activeTab !== "inquiries" && (
            <button
              type="button"
              onClick={() => setRegionFilter(null)}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gold bg-parchment px-3 py-1 text-xs font-semibold text-forest"
            >
              <span>{REGION_LABELS[regionFilter][lang]}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Content */}
        {activeTab === "map" && canReadScans && outbreakOverview ? (
          <AdminOutbreakMap
            lang={lang}
            overview={outbreakOverview}
            canReview={canReviewScans}
            initialRegionId={focusedMapRegion}
            onFilterScansByRegion={(regionId) => {
              setRegionFilter(regionId);
              setFilter("all");
            }}
          />
        ) : activeTab === "staff" && canManageUsers ? (
          <div className="space-y-6">
            <CreateStaffPanel copy={copy} />
            <div className="space-y-4">
              {staffUsers.map((member) => (
                <StaffMemberCard
                  key={member.id}
                  member={member}
                  isSelf={member.id === currentUser.id}
                  copy={copy}
                />
              ))}
            </div>
          </div>
        ) : activeTab === "inquiries" && canReadInquiries ? (
          inquiries.length === 0 ? (
            <p className="rounded-2xl border border-beige bg-white p-6 text-sm text-olive">
              {copy.emptyInquiries}
            </p>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <InquiryCard
                  key={inq.id}
                  inquiry={inq}
                  canManage={canManageInquiries}
                  copy={copy}
                />
              ))}
            </div>
          )
        ) : filteredScans.length === 0 ? (
          <p className="rounded-2xl border border-beige bg-white p-6 text-sm text-olive">
            {copy.emptyScans}
          </p>
        ) : (
          <div className="space-y-5">
            {filteredScans.map((scan) => (
              <ScanReviewCard
                key={scan.id}
                scan={scan}
                canReview={canReviewScans}
                onInspectPhoto={(url, title) => setZoomPhoto({ url, title })}
                copy={copy}
                lang={lang}
              />
            ))}
          </div>
        )}

        <dialog
          ref={dialogRef}
          onClose={() => setZoomPhoto(null)}
          onClick={(e) => {
            if (e.target === dialogRef.current) setZoomPhoto(null);
          }}
          className="naturella-dialog m-auto max-h-[90dvh] max-w-3xl rounded-2xl border border-beige bg-white p-4 shadow-2xl"
        >
          {zoomPhoto && (
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-semibold text-forest">
                  {zoomPhoto.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setZoomPhoto(null)}
                  aria-label="Close"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige bg-parchment text-forest hover:bg-beige"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <img
                src={zoomPhoto.url}
                alt={zoomPhoto.title}
                className="max-h-[75dvh] w-full rounded-xl object-contain"
              />
            </div>
          )}
        </dialog>
      </div>
    </main>
  );
}
