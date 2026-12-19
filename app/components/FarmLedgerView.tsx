import {
  AlertTriangle,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Leaf,
  LogOut,
  MapPin,
  Plus,
  Sprout,
  Sun,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { Form, Link, useFetcher } from "react-router";
import { farmCopy, type ParcelActivityType } from "../i18n/farm";
import type { Language } from "../i18n/translations";
import type { AuthenticatedFarmer } from "../lib/farmer-session.server";
import type { RegionalPestAlert } from "../lib/pest-alerts.server";

export interface ParcelItem {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
  locationName: string | null;
  areaHa: number | null;
  treeCount: number | null;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  parcelId: string;
  type: ParcelActivityType;
  title: string;
  quantity: string | null;
  costMad: number;
  revenueMad: number;
  date: string;
}

export interface SyncedScanSummary {
  id: string;
  plantName: string;
  healthStatus: string;
  createdAt: string;
  agronomistNote: string | null;
}

interface FarmLedgerViewProps {
  lang: Language;
  dbConfigured: boolean;
  farmer: AuthenticatedFarmer | null;
  authError: string | null;
  parcels: ParcelItem[];
  activities: ActivityLogItem[];
  syncedScans: SyncedScanSummary[];
  pestAlerts: RegionalPestAlert[];
}

const CROP_OPTIONS = [
  "olive",
  "almond",
  "cherry_apple",
  "citrus",
  "fig_pomegranate",
  "tomato_veg",
  "cereals",
] as const;

const REGION_OPTIONS = [
  "atlas",
  "saiss_fez",
  "gharb_loukkos",
  "souss_haouz",
  "oriental_oasis",
] as const;

const ACTIVITY_TYPES: ParcelActivityType[] = [
  "irrigation",
  "pruning",
  "fertilizing",
  "spray",
  "expense",
  "harvest",
];

export function FarmLedgerView({
  lang,
  dbConfigured,
  farmer,
  authError,
  parcels,
  activities,
  syncedScans,
  pestAlerts,
}: FarmLedgerViewProps) {
  const t = farmCopy[lang];
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const parcelFetcher = useFetcher();
  const activityFetcher = useFetcher();

  const totalTrees = parcels.reduce((sum, p) => sum + (p.treeCount ?? 0), 0);
  const totalCost = activities.reduce((sum, a) => sum + a.costMad, 0);
  const totalRevenue = activities.reduce((sum, a) => sum + a.revenueMad, 0);
  const netBalance = totalRevenue - totalCost;

  const parcelMap = new Map(parcels.map((p) => [p.id, p]));

  return (
    <main id="main-content" tabIndex={-1} className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-10 border-b border-beige pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive transition-colors hover:text-forest"
            >
              <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden="true" />
              <ChevronRight
                className="hidden h-4 w-4 rtl:inline"
                aria-hidden="true"
              />
              <span>{t.backHome}</span>
            </Link>

            {farmer && (
              <Form method="post">
                <input type="hidden" name="intent" value="logout" />
                <button
                  type="submit"
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-xs font-semibold text-clay transition-colors hover:bg-parchment"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{t.auth.logoutButton}</span>
                </button>
              </Form>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
            <Sprout className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>
              {farmer ? `${farmer.fullName} • ${farmer.phone}` : t.eyebrow}
            </span>
          </div>

          <h1
            className="mt-3 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2.1rem, 1.5rem + 2.2vw, 3.4rem)" }}
          >
            {t.headline}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-earth sm:text-lg">
            {t.subtitle}
          </p>
        </div>

        {/* Regional Pest Early-Warning Alerts (Always visible) */}
        <section className="mb-10 rounded-2xl border border-amber-700/25 bg-amber-50/60 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
              aria-hidden="true"
            />
            <div className="w-full">
              <h2 className="font-serif text-xl font-semibold text-forest">
                {t.alerts.title}
              </h2>
              <p className="mt-0.5 text-xs text-olive">{t.alerts.subtitle}</p>

              {pestAlerts.length === 0 ? (
                <p className="mt-3 text-sm text-earth">{t.alerts.empty}</p>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {pestAlerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="rounded-xl border border-amber-700/25 bg-white p-3.5"
                    >
                      <p className="text-xs font-semibold text-gold-muted">
                        {alert.region} • {alert.cropName}
                      </p>
                      <p className="mt-1 font-semibold text-forest">
                        {alert.problemName}
                      </p>
                      <p className="mt-1 text-xs text-clay">
                        {alert.reportCount} {t.alerts.reportsSuffix}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {!dbConfigured ? (
          <p className="rounded-2xl border border-amber-700/35 bg-amber-50 p-6 text-sm text-amber-950">
            {t.dbUnavailable}
          </p>
        ) : !farmer ? (
          /* Farmer Phone + PIN Auth Card */
          <div className="mx-auto max-w-md rounded-2xl border border-beige bg-white p-6 shadow-md sm:p-8">
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-parchment p-1">
              <button
                type="button"
                onClick={() => setAuthTab("register")}
                className={`min-h-10 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                  authTab === "register"
                    ? "bg-forest text-ivory"
                    : "text-earth hover:text-forest"
                }`}
              >
                {t.auth.registerTab}
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("login")}
                className={`min-h-10 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                  authTab === "login"
                    ? "bg-forest text-ivory"
                    : "text-earth hover:text-forest"
                }`}
              >
                {t.auth.loginTab}
              </button>
            </div>

            <Form method="post" className="space-y-4">
              <input
                type="hidden"
                name="intent"
                value={authTab === "register" ? "register" : "login"}
              />

              {authTab === "register" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-earth">
                      {t.auth.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      maxLength={80}
                      className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-earth">
                      {t.auth.regionLabel}
                    </label>
                    <select
                      name="region"
                      defaultValue="atlas"
                      className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink"
                    >
                      {REGION_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-earth">
                  {t.auth.phoneLabel}
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  inputMode="tel"
                  placeholder={t.auth.phonePlaceholder}
                  className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-earth">
                  {t.auth.pinLabel} ({t.auth.pinHint})
                </label>
                <input
                  type="password"
                  name="pin"
                  required
                  inputMode="numeric"
                  minLength={4}
                  maxLength={6}
                  className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-xl border border-clay/35 bg-red-50 px-3.5 py-2.5 text-xs text-red-950"
                >
                  {t.auth.errors[authError] || authError}
                </p>
              )}

              <button
                type="submit"
                className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {authTab === "register"
                    ? t.auth.registerButton
                    : t.auth.loginButton}
                </span>
              </button>
            </Form>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Summary Metrics */}
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="rounded-2xl border border-beige bg-white p-4">
                <dt className="text-xs font-semibold text-olive">
                  {t.summary.parcelsCount}
                </dt>
                <dd className="mt-1 font-serif text-3xl font-semibold text-forest">
                  {parcels.length}
                </dd>
              </div>
              <div className="rounded-2xl border border-beige bg-white p-4">
                <dt className="text-xs font-semibold text-olive">
                  {t.summary.totalTrees}
                </dt>
                <dd className="mt-1 font-serif text-3xl font-semibold text-forest">
                  {totalTrees}
                </dd>
              </div>
              <div className="rounded-2xl border border-beige bg-white p-4">
                <dt className="text-xs font-semibold text-olive">
                  {t.summary.totalExpenses}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-clay">
                  {totalCost.toFixed(0)} {t.summary.currency}
                </dd>
              </div>
              <div className="rounded-2xl border border-beige bg-white p-4">
                <dt className="text-xs font-semibold text-olive">
                  {t.summary.totalRevenue}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-emerald-800">
                  {totalRevenue.toFixed(0)} {t.summary.currency}
                </dd>
              </div>
              <div className="col-span-2 rounded-2xl border border-gold/45 bg-parchment/70 p-4 lg:col-span-1">
                <dt className="text-xs font-semibold text-gold-muted">
                  {t.summary.netBalance}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                  {netBalance >= 0 ? "+" : ""}
                  {netBalance.toFixed(0)} {t.summary.currency}
                </dd>
              </div>
            </dl>

            {/* Parcels Section */}
            <div className="grid gap-8 lg:grid-cols-12">
              <section className="lg:col-span-5">
                <div className="rounded-2xl border border-beige bg-white p-6">
                  <h2 className="font-serif text-xl font-semibold text-forest">
                    {t.parcels.addTitle}
                  </h2>

                  <parcelFetcher.Form method="post" className="mt-4 space-y-3">
                    <input type="hidden" name="intent" value="add_parcel" />

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-earth">
                        {t.parcels.nameLabel}
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        maxLength={80}
                        placeholder={t.parcels.namePlaceholder}
                        className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.cropLabel}
                        </label>
                        <select
                          name="cropType"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {CROP_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.regionLabel}
                        </label>
                        <select
                          name="region"
                          defaultValue={farmer.region || "atlas"}
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {REGION_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.areaLabel}
                        </label>
                        <input
                          type="number"
                          name="areaHa"
                          step="0.1"
                          min="0"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.treesLabel}
                        </label>
                        <input
                          type="number"
                          name="treeCount"
                          min="0"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.locationLabel}
                        </label>
                        <input
                          type="text"
                          name="locationName"
                          maxLength={80}
                          placeholder={t.parcels.locationPlaceholder}
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{t.parcels.addButton}</span>
                    </button>
                  </parcelFetcher.Form>
                </div>
              </section>

              <section className="lg:col-span-7">
                <h2 className="mb-4 font-serif text-2xl font-semibold text-forest">
                  {t.parcels.title}
                </h2>
                {parcels.length === 0 ? (
                  <p className="rounded-2xl border border-beige bg-white p-6 text-sm text-olive">
                    {t.parcels.empty}
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {parcels.map((parcel) => (
                      <article
                        key={parcel.id}
                        className="flex flex-col justify-between rounded-2xl border border-beige bg-white p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-xl font-semibold text-forest">
                              {parcel.name}
                            </h3>
                            <parcelFetcher.Form method="post">
                              <input
                                type="hidden"
                                name="intent"
                                value="delete_parcel"
                              />
                              <input
                                type="hidden"
                                name="parcelId"
                                value={parcel.id}
                              />
                              <button
                                type="submit"
                                aria-label={t.parcels.deleteButton}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment hover:text-clay"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </parcelFetcher.Form>
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-olive">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {parcel.cropType} •{" "}
                              {parcel.locationName || parcel.region || "Morocco"}
                            </span>
                          </p>

                          <p className="mt-2 text-xs font-medium text-earth">
                            {parcel.areaHa !== null
                              ? `${parcel.areaHa} ${t.parcels.haUnit} `
                              : ""}
                            {parcel.treeCount !== null
                              ? `• ${parcel.treeCount} ${t.parcels.treesUnit}`
                              : ""}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-beige pt-3">
                          <Link
                            to={`/diagnostic?crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-beige bg-parchment px-3 py-1 text-xs font-semibold text-forest hover:bg-beige"
                          >
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.parcels.checkPlantLink}</span>
                          </Link>
                          <Link
                            to={`/weather?crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-beige bg-ivory px-3 py-1 text-xs font-semibold text-forest hover:border-gold"
                          >
                            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.parcels.weatherLink}</span>
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Activities & Financial Log */}
            {parcels.length > 0 && (
              <section className="grid gap-8 lg:grid-cols-12">
                <div className="rounded-2xl border border-beige bg-white p-6 lg:col-span-5">
                  <div className="flex items-center gap-2">
                    <ClipboardList
                      className="h-5 w-5 text-gold-muted"
                      aria-hidden="true"
                    />
                    <h2 className="font-serif text-xl font-semibold text-forest">
                      {t.activities.title}
                    </h2>
                  </div>

                  <activityFetcher.Form
                    method="post"
                    className="mt-4 space-y-3"
                  >
                    <input type="hidden" name="intent" value="add_activity" />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.activities.parcelLabel}
                        </label>
                        <select
                          name="parcelId"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {parcels.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.activities.typeLabel}
                        </label>
                        <select
                          name="type"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {ACTIVITY_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {t.activities.types[type]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-earth">
                        {t.activities.titleLabel}
                      </label>
                      <input
                        type="text"
                        name="title"
                        required
                        maxLength={120}
                        placeholder={t.activities.titlePlaceholder}
                        className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.activities.costLabel}
                        </label>
                        <input
                          type="number"
                          name="costMad"
                          min="0"
                          step="1"
                          defaultValue="0"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.activities.revenueLabel}
                        </label>
                        <input
                          type="number"
                          name="revenueMad"
                          min="0"
                          step="1"
                          defaultValue="0"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.activities.dateLabel}
                        </label>
                        <input
                          type="date"
                          name="date"
                          defaultValue={new Date().toISOString().slice(0, 10)}
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-forest hover:text-ivory"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{t.activities.addButton}</span>
                    </button>
                  </activityFetcher.Form>
                </div>

                <div className="rounded-2xl border border-beige bg-white p-6 lg:col-span-7">
                  {activities.length === 0 ? (
                    <p className="text-sm text-olive">{t.activities.empty}</p>
                  ) : (
                    <ul className="divide-y divide-beige">
                      {activities.map((act) => {
                        const parcel = parcelMap.get(act.parcelId);
                        return (
                          <li
                            key={act.id}
                            className="flex items-center justify-between gap-3 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-forest">
                                {act.title}
                              </p>
                              <p className="text-xs text-olive">
                                {t.activities.types[act.type]} •{" "}
                                {parcel?.name || ""} •{" "}
                                {new Date(act.date).toLocaleDateString()}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
                              {act.costMad > 0 && (
                                <span className="text-clay">
                                  -{act.costMad} {t.summary.currency}
                                </span>
                              )}
                              {act.revenueMad > 0 && (
                                <span className="text-emerald-800">
                                  +{act.revenueMad} {t.summary.currency}
                                </span>
                              )}
                              <activityFetcher.Form method="post">
                                <input
                                  type="hidden"
                                  name="intent"
                                  value="delete_activity"
                                />
                                <input
                                  type="hidden"
                                  name="activityId"
                                  value={act.id}
                                />
                                <button
                                  type="submit"
                                  aria-label={t.activities.deleteButton}
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment hover:text-clay"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </activityFetcher.Form>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </section>
            )}

            {/* Synced Plant Scans */}
            <section className="rounded-2xl border border-beige bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-forest">
                    {t.syncedScans.title}
                  </h2>
                  <p className="text-xs text-olive">{t.syncedScans.subtitle}</p>
                </div>

                <Link
                  to="/diagnostic"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-ivory hover:bg-forest-deep"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{t.syncedScans.openDiagnostic}</span>
                </Link>
              </div>

              {syncedScans.length === 0 ? (
                <p className="mt-4 text-sm text-olive">{t.syncedScans.empty}</p>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {syncedScans.map((scan) => (
                    <li
                      key={scan.id}
                      className="rounded-xl border border-beige bg-ivory p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Leaf
                          className="h-4 w-4 text-gold-muted"
                          aria-hidden="true"
                        />
                        <span className="font-semibold text-forest">
                          {scan.plantName}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-olive">
                        {scan.healthStatus} •{" "}
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </p>
                      {scan.agronomistNote && (
                        <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-950">
                          {scan.agronomistNote}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
