import {
  AlertTriangle,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Crosshair,
  Leaf,
  Loader2,
  LogOut,
  MapPin,
  Plus,
  Search,
  Sprout,
  Sun,
  Trash2,
  UserCheck,
  WifiOff,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Form, Link, useFetcher } from "react-router";
import { farmCopy, type ParcelActivityType } from "../i18n/farm";
import type { Language } from "../i18n/translations";
import type { AuthenticatedFarmer } from "../lib/farmer-session.server";
import type {
  LivestockEventItem,
  LivestockGroupItem,
} from "../lib/livestock";
import { livestockCopy } from "../lib/livestock";
import {
  enqueueOfflineAction,
  flushOfflineQueue,
  getOfflineQueueCount,
  OFFLINE_QUEUE_EVENT,
} from "../lib/offline-queue.client";
import { buildMorningBriefing } from "../lib/morning-briefing";
import {
  MOROCCO_REGION_IDS,
  MOROCCO_REGION_LABELS,
  resolveCanonicalRegionId,
} from "../lib/morocco-regions";
import {
  IRRIGATION_TYPES,
  normalizeIrrigationType,
  normalizeSoilType,
  parcelAgronomyCopy,
  SOIL_TYPES,
} from "../lib/parcel-agronomy";
import type { RegionalPestAlert } from "../lib/pest-alerts.server";
import type { WeatherCompanionData } from "../lib/weather-irrigation.server";
import { FarmLivestockSection } from "./FarmLivestockSection";
import { FarmVoiceControl } from "./FarmVoiceControl";
import { MorningBriefingCard } from "./MorningBriefingCard";

export interface ParcelItem {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
  locationName: string | null;
  latitude?: number | null;
  longitude?: number | null;
  soilType?: string | null;
  irrigationType?: string | null;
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
  parcelId?: string | null;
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
  livestockGroups: LivestockGroupItem[];
  livestockEvents: LivestockEventItem[];
  syncedScans: SyncedScanSummary[];
  pestAlerts: RegionalPestAlert[];
  morningWeather?: WeatherCompanionData | null;
}

import type { MoroccoPlaceResult } from "../routes/api.morocco-places";

const CROP_OPTIONS = [
  "olive",
  "almond",
  "cherry_apple",
  "citrus",
  "fig_pomegranate",
  "date_palm",
  "argan",
  "grape_vine",
  "avocado",
  "tomato_veg",
  "potato_onion",
  "watermelon_melon",
  "cereals",
  "legumes",
  "herbs_aromatic",
  "forage",
  "other",
] as const;

const REGION_OPTIONS = MOROCCO_REGION_IDS;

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
  livestockGroups,
  livestockEvents,
  syncedScans,
  pestAlerts,
  morningWeather = null,
}: FarmLedgerViewProps) {
  const t = farmCopy[lang];
  const lt = livestockCopy[lang];
  const at = parcelAgronomyCopy[lang];
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [farmTab, setFarmTab] = useState<"parcels" | "livestock">("parcels");
  const [draftLat, setDraftLat] = useState<string>("");
  const [draftLon, setDraftLon] = useState<string>("");
  const [gpsStatus, setGpsStatus] = useState<"idle" | "locating" | "saved" | "error">("idle");
  const parcelFetcher = useFetcher();
  const activityFetcher = useFetcher();

  const [locationQuery, setLocationQuery] = useState("");
  const [placeDropdownOpen, setPlaceDropdownOpen] = useState(false);
  const [placeResults, setPlaceResults] = useState<MoroccoPlaceResult[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const placeBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        placeBoxRef.current &&
        !placeBoxRef.current.contains(e.target as Node)
      ) {
        setPlaceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (!placeDropdownOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const res = await fetch(
          `/api/morocco-places?q=${encodeURIComponent(locationQuery)}&lang=${lang}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = (await res.json()) as { places?: MoroccoPlaceResult[] };
          setPlaceResults(json.places ?? []);
        }
      } catch {
        // Ignore abort/offline
      } finally {
        setSearchingPlaces(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [locationQuery, lang, placeDropdownOpen]);

  const captureDraftGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("error");
      return;
    }
    setGpsStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDraftLat(pos.coords.latitude.toFixed(4));
        setDraftLon(pos.coords.longitude.toFixed(4));
        setGpsStatus("saved");
      },
      () => setGpsStatus("error"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const saveGpsToParcel = (parcelId: string) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const fd = new FormData();
        fd.set("intent", "update_parcel_meta");
        fd.set("parcelId", parcelId);
        fd.set("latitude", pos.coords.latitude.toFixed(4));
        fd.set("longitude", pos.coords.longitude.toFixed(4));
        void parcelFetcher.submit(fd, { method: "post" });
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  const [isOnline, setIsOnline] = useState(true);
  const [queuedCount, setQueuedCount] = useState(0);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    void getOfflineQueueCount().then(setQueuedCount);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onQueueChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === "number") {
        setQueuedCount(detail.count);
      } else {
        void getOfflineQueueCount().then(setQueuedCount);
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener(OFFLINE_QUEUE_EVENT, onQueueChanged);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener(OFFLINE_QUEUE_EVENT, onQueueChanged);
    };
  }, []);

  const totalTrees = parcels.reduce((sum, p) => sum + (p.treeCount ?? 0), 0);
  const totalAnimals = livestockGroups.reduce((sum, g) => sum + g.count, 0);
  const livestockCost = livestockEvents.reduce((sum, e) => sum + e.costMad, 0);
  const livestockRevenue = livestockEvents.reduce(
    (sum, e) => sum + e.revenueMad,
    0
  );
  const totalCost =
    activities.reduce((sum, a) => sum + a.costMad, 0) + livestockCost;
  const totalRevenue =
    activities.reduce((sum, a) => sum + a.revenueMad, 0) + livestockRevenue;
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
                      defaultValue="marrakech_safi"
                      className="min-h-12 w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink"
                    >
                      {REGION_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {MOROCCO_REGION_LABELS[r][lang]}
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
            {/* Scheduled Morning Spoken Briefing */}
            <MorningBriefingCard
              lang={lang}
              briefing={buildMorningBriefing({
                lang,
                farmerName: farmer.fullName,
                cropId: parcels[0]?.cropType ?? "olive",
                weather: morningWeather,
                pestAlerts,
                livestockEvents,
              })}
            />

            {/* Voice-First Control for Hands-Free / Low-Literacy Entry */}
            <FarmVoiceControl
              lang={lang}
              parcels={parcels}
              livestockGroups={livestockGroups}
              isOnline={isOnline}
            />

            {/* Summary Metrics */}
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-6">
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
                  {lt.summaryAnimals}
                </dt>
                <dd className="mt-1 font-serif text-3xl font-semibold text-forest">
                  {totalAnimals}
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

            {/* Farm Section Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFarmTab("parcels")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${
                  farmTab === "parcels"
                    ? "border-forest bg-forest text-ivory"
                    : "border-beige bg-white text-earth hover:border-gold"
                }`}
              >
                <Sprout className="h-4 w-4" aria-hidden="true" />
                <span>
                  {lt.parcelsTabLabel} ({parcels.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFarmTab("livestock")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${
                  farmTab === "livestock"
                    ? "border-forest bg-forest text-ivory"
                    : "border-beige bg-white text-earth hover:border-gold"
                }`}
              >
                <span aria-hidden="true">🐑</span>
                <span>
                  {lt.tabLabel} ({totalAnimals})
                </span>
              </button>
            </div>

            {farmTab === "livestock" ? (
              <FarmLivestockSection
                lang={lang}
                defaultRegion={farmer.region}
                groups={livestockGroups}
                events={livestockEvents}
              />
            ) : (
            <div className="space-y-10">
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
                              {t.parcels.crops[c] || c}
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
                          defaultValue={resolveCanonicalRegionId(farmer.region)}
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {REGION_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {MOROCCO_REGION_LABELS[r][lang]}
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
                      <div ref={placeBoxRef} className="relative sm:col-span-3">
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {t.parcels.locationLabel}
                        </label>
                        <div className="relative">
                          <Search
                            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-olive"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            name="locationName"
                            maxLength={80}
                            autoComplete="off"
                            value={locationQuery}
                            onFocus={() => setPlaceDropdownOpen(true)}
                            onChange={(e) => {
                              setLocationQuery(e.target.value);
                              setPlaceDropdownOpen(true);
                            }}
                            placeholder={t.parcels.locationPlaceholder}
                            className="min-h-11 w-full rounded-xl border border-beige bg-ivory ps-9 pe-9 py-2 text-sm text-ink"
                          />
                          {locationQuery && (
                            <button
                              type="button"
                              aria-label="Clear"
                              onClick={() => {
                                setLocationQuery("");
                                setPlaceDropdownOpen(true);
                              }}
                              className="absolute top-1/2 end-2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {placeDropdownOpen && (
                          <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-beige bg-white p-1 shadow-xl">
                            {searchingPlaces ? (
                              <div className="flex items-center gap-2 px-3 py-2 text-xs text-olive">
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>{t.parcels.searchingPlaces}</span>
                              </div>
                            ) : placeResults.length === 0 ? (
                              <p className="px-3 py-2 text-xs text-olive">
                                {t.parcels.noPlacesFound}
                              </p>
                            ) : (
                              placeResults.map((place) => (
                                <button
                                  key={place.id}
                                  type="button"
                                  onClick={() => {
                                    setLocationQuery(place.name);
                                    setPlaceDropdownOpen(false);
                                  }}
                                  className="flex w-full cursor-pointer items-start gap-2 rounded-lg px-2.5 py-2 text-start text-xs hover:bg-parchment"
                                >
                                  <MapPin
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-muted"
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-forest">
                                      {place.name}
                                    </p>
                                    {place.admin1 && (
                                      <p className="truncate text-[0.7rem] text-olive">
                                        {place.admin1}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {at.soilLabel}
                        </label>
                        <select
                          name="soilType"
                          defaultValue="loam"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {SOIL_TYPES.map((s) => (
                            <option key={s} value={s}>
                              {at.soils[s]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-earth">
                          {at.irrigationLabel}
                        </label>
                        <select
                          name="irrigationType"
                          defaultValue="drip"
                          className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                        >
                          {IRRIGATION_TYPES.map((sys) => (
                            <option key={sys} value={sys}>
                              {at.systems[sys]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="rounded-xl border border-beige bg-ivory/70 p-3">
                      <input type="hidden" name="latitude" value={draftLat} />
                      <input type="hidden" name="longitude" value={draftLon} />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-earth">
                          {at.gpsLabel}
                        </span>
                        <button
                          type="button"
                          onClick={captureDraftGps}
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-forest/30 bg-white px-3 py-1 text-[11px] font-semibold text-forest hover:bg-parchment"
                        >
                          <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {gpsStatus === "locating" ? at.locating : at.useMyGps}
                          </span>
                        </button>
                      </div>
                      {draftLat && draftLon && (
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-emerald-800">
                          <span>
                            ✅ {at.gpsSaved}: {draftLat}, {draftLon}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setDraftLat("");
                              setDraftLon("");
                              setGpsStatus("idle");
                            }}
                            className="cursor-pointer text-olive underline hover:text-clay"
                          >
                            {at.clearGps}
                          </button>
                        </div>
                      )}
                      {gpsStatus === "error" && (
                        <p className="mt-1.5 text-[11px] text-clay">
                          {at.gpsError}
                        </p>
                      )}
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
                              {t.parcels.crops[parcel.cropType] || parcel.cropType}{" "}
                              •{" "}
                              {parcel.locationName ||
                                (parcel.region
                                  ? MOROCCO_REGION_LABELS[
                                      resolveCanonicalRegionId(parcel.region)
                                    ][lang]
                                  : "Morocco")}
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

                          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded-full border border-beige bg-ivory px-2.5 py-0.5 font-medium text-earth">
                              {at.soils[normalizeSoilType(parcel.soilType)]}
                            </span>
                            <span className="rounded-full border border-beige bg-ivory px-2.5 py-0.5 font-medium text-earth">
                              {at.systems[normalizeIrrigationType(parcel.irrigationType)]}
                            </span>
                            {parcel.latitude != null && parcel.longitude != null ? (
                              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-900">
                                GPS ✓ ({parcel.latitude.toFixed(2)}, {parcel.longitude.toFixed(2)})
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => saveGpsToParcel(parcel.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold/50 bg-parchment px-2.5 py-0.5 font-semibold text-forest hover:bg-beige"
                              >
                                <Crosshair className="h-3 w-3" aria-hidden="true" />
                                <span>{at.saveGpsHere}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-beige pt-3">
                          <Link
                            to={`/diagnostic?parcelId=${encodeURIComponent(parcel.id)}&crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-beige bg-parchment px-3 py-1 text-xs font-semibold text-forest hover:bg-beige"
                          >
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.parcels.checkPlantLink}</span>
                          </Link>
                          <Link
                            to={`/weather?parcelId=${encodeURIComponent(parcel.id)}&crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}${parcel.locationName ? `&location=${encodeURIComponent(parcel.locationName)}` : ""}${parcel.latitude != null && parcel.longitude != null ? `&lat=${parcel.latitude}&lon=${parcel.longitude}` : ""}&soil=${encodeURIComponent(parcel.soilType || "loam")}&irrigation=${encodeURIComponent(parcel.irrigationType || "drip")}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-beige bg-ivory px-3 py-1 text-xs font-semibold text-forest hover:border-gold"
                          >
                            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.parcels.weatherLink}</span>
                          </Link>
                          <Link
                            to={`/calendar?parcelId=${encodeURIComponent(parcel.id)}&crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-beige bg-ivory px-3 py-1 text-xs font-semibold text-forest hover:border-gold"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {lang === "ar"
                                ? "التقويم"
                                : lang === "fr"
                                  ? "Calendrier"
                                  : "Calendar"}
                            </span>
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
                    onSubmit={(e) => {
                      if (!isOnline || (typeof navigator !== "undefined" && !navigator.onLine)) {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const fd = new FormData(form);
                        void enqueueOfflineAction({
                          kind: "farm_activity",
                          parcelId: String(fd.get("parcelId") || ""),
                          type: String(fd.get("type") || "expense"),
                          title: String(fd.get("title") || ""),
                          costMad: String(fd.get("costMad") || "0"),
                          revenueMad: String(fd.get("revenueMad") || "0"),
                          date: String(fd.get("date") || new Date().toISOString().slice(0, 10)),
                        });
                        form.reset();
                      }
                    }}
                  >
                    {queuedCount > 0 && (
                      <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-700/30 bg-amber-50 px-3 py-2 text-xs text-amber-950"
                      >
                        <span className="flex items-center gap-1.5">
                          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === "ar"
                              ? `${queuedCount} بانتظار المزامنة`
                              : lang === "fr"
                                ? `${queuedCount} en attente de synchro`
                                : `${queuedCount} pending sync`}
                          </span>
                        </span>
                        {isOnline && (
                          <button
                            type="button"
                            onClick={() => void flushOfflineQueue()}
                            className="cursor-pointer rounded-full border border-amber-700/40 bg-white px-2.5 py-0.5 font-semibold"
                          >
                            {lang === "ar" ? "مزامنة" : lang === "fr" ? "Sync" : "Sync"}
                          </button>
                        )}
                      </div>
                    )}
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
                        {scan.parcelId && parcelMap.get(scan.parcelId)
                          ? `${parcelMap.get(scan.parcelId)!.name} • `
                          : ""}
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
        )}
      </div>
    </main>
  );
}
