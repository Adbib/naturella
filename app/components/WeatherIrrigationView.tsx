import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Droplets,
  Flame,
  Loader2,
  MapPin,
  Search,
  Snowflake,
  Sprout,
  Sun,
  Thermometer,
  WifiOff,
  Wind,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Form, Link, useSubmit } from "react-router";
import type { Language } from "../i18n/translations";
import { weatherCopy } from "../i18n/weather";
import type {
  CropIrrigationId,
  FieldAlertLevel,
  MoroccanRegionId,
  WeatherCompanionData,
} from "../lib/weather-irrigation.server";
import type { MoroccoPlaceResult } from "../routes/api.morocco-places";

import {
  MOROCCO_REGION_IDS,
  MOROCCO_REGION_LABELS,
  MOROCCO_REGION_NOTES,
  MOROCCO_REGION_SHORT_LABELS,
} from "../lib/morocco-regions";
import {
  IRRIGATION_TYPES,
  parcelAgronomyCopy,
  SOIL_TYPES,
  type IrrigationSystemType,
  type SoilType,
} from "../lib/parcel-agronomy";
import type { RegionalPestAlert } from "../lib/pest-alerts.server";

interface WeatherParcelOption {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
  locationName: string | null;
  latitude?: number | null;
  longitude?: number | null;
  soilType?: string | null;
  irrigationType?: string | null;
}

interface WeatherIrrigationViewProps {
  lang: Language;
  weather: WeatherCompanionData;
  pestAlerts?: RegionalPestAlert[];
  parcels?: WeatherParcelOption[];
  activeParcelId?: string | null;
}

const REGION_ORDER: MoroccanRegionId[] = [...MOROCCO_REGION_IDS];

const CROP_ORDER: CropIrrigationId[] = [
  "olive",
  "almond",
  "cherry_apple",
  "citrus",
  "fig_pomegranate",
  "tomato_veg",
  "cereals",
];

function AlertIcon({ level, className }: { level: FieldAlertLevel; className?: string }) {
  switch (level) {
    case "good_to_spray":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "too_windy":
      return <Wind className={className} aria-hidden="true" />;
    case "rain_risk":
      return <CloudRain className={className} aria-hidden="true" />;
    case "heat_stress":
      return <Flame className={className} aria-hidden="true" />;
    case "frost_risk":
      return <Snowflake className={className} aria-hidden="true" />;
  }
}

const ALERT_STYLES: Record<
  FieldAlertLevel,
  { card: string; badge: string; icon: string }
> = {
  good_to_spray: {
    card: "border-emerald-700/30 bg-emerald-50/75",
    badge: "border-emerald-700/30 bg-emerald-100 text-emerald-950",
    icon: "text-emerald-800",
  },
  too_windy: {
    card: "border-amber-700/35 bg-amber-50/80",
    badge: "border-amber-700/30 bg-amber-100 text-amber-950",
    icon: "text-amber-800",
  },
  rain_risk: {
    card: "border-sky-700/30 bg-sky-50/80",
    badge: "border-sky-700/30 bg-sky-100 text-sky-950",
    icon: "text-sky-800",
  },
  heat_stress: {
    card: "border-clay/40 bg-red-50/80",
    badge: "border-clay/40 bg-red-100 text-red-950",
    icon: "text-clay",
  },
  frost_risk: {
    card: "border-indigo-700/30 bg-indigo-50/80",
    badge: "border-indigo-700/30 bg-indigo-100 text-indigo-950",
    icon: "text-indigo-800",
  },
};

export function WeatherIrrigationView({
  lang,
  weather,
  pestAlerts = [],
  parcels = [],
  activeParcelId = null,
}: WeatherIrrigationViewProps) {
  const t = weatherCopy[lang];
  const at = parcelAgronomyCopy[lang];
  const formId = useId();
  const submit = useSubmit();
  const comboboxRef = useRef<HTMLDivElement>(null);

  const [region, setRegion] = useState<MoroccanRegionId>(weather.regionId);
  const [crop, setCrop] = useState<CropIrrigationId>(weather.cropId);
  const [selectedPlace, setSelectedPlace] = useState<{
    name: string;
    latitude: number;
    longitude: number;
  } | null>(
    weather.locationName
      ? {
          name: weather.locationName,
          latitude: weather.latitude,
          longitude: weather.longitude,
        }
      : null
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    weather.locationName || MOROCCO_REGION_LABELS[weather.regionId][lang]
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [places, setPlaces] = useState<MoroccoPlaceResult[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setRegion(weather.regionId);
    setCrop(weather.cropId);
    if (weather.locationName) {
      setSelectedPlace({
        name: weather.locationName,
        latitude: weather.latitude,
        longitude: weather.longitude,
      });
      setSearchQuery(weather.locationName);
    } else {
      setSelectedPlace(null);
      setSearchQuery(MOROCCO_REGION_LABELS[weather.regionId][lang]);
    }
  }, [
    weather.regionId,
    weather.cropId,
    weather.locationName,
    weather.latitude,
    weather.longitude,
    lang,
  ]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        comboboxRef.current &&
        !comboboxRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const res = await fetch(
          `/api/morocco-places?q=${encodeURIComponent(searchQuery)}&lang=${lang}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = (await res.json()) as { places?: MoroccoPlaceResult[] };
          setPlaces(json.places ?? []);
        }
      } catch {
        // Ignore abort or offline errors
      } finally {
        setSearchingPlaces(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, lang, dropdownOpen]);

  const handleSelectPlace = (place: MoroccoPlaceResult) => {
    setSelectedPlace({
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
    });
    setSearchQuery(place.name);
    setDropdownOpen(false);

    const params = new URLSearchParams();
    params.set("lat", String(place.latitude));
    params.set("lon", String(place.longitude));
    params.set("location", place.name);
    params.set("crop", crop);
    submit(params, { method: "get" });
  };

  const handleSelectQuickRegion = (regionId: MoroccanRegionId) => {
    setRegion(regionId);
    setSelectedPlace(null);
    setSearchQuery(MOROCCO_REGION_LABELS[regionId][lang]);
    setDropdownOpen(false);

    const params = new URLSearchParams();
    params.set("region", regionId);
    params.set("crop", crop);
    submit(params, { method: "get" });
  };

  const handleCropChange = (nextCrop: CropIrrigationId) => {
    setCrop(nextCrop);
    const params = new URLSearchParams();
    if (selectedPlace) {
      params.set("lat", String(selectedPlace.latitude));
      params.set("lon", String(selectedPlace.longitude));
      params.set("location", selectedPlace.name);
    } else {
      params.set("region", region);
    }
    params.set("crop", nextCrop);
    params.set("soil", weather.irrigation.soilType);
    params.set("irrigation", weather.irrigation.irrigationType);
    submit(params, { method: "get" });
  };

  const handleAgronomyChange = (
    nextSoil: SoilType,
    nextSystem: IrrigationSystemType
  ) => {
    const params = new URLSearchParams();
    if (selectedPlace) {
      params.set("lat", String(selectedPlace.latitude));
      params.set("lon", String(selectedPlace.longitude));
      params.set("location", selectedPlace.name);
    } else {
      params.set("region", region);
    }
    params.set("crop", crop);
    params.set("soil", nextSoil);
    params.set("irrigation", nextSystem);
    submit(params, { method: "get" });
  };

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsOnline(navigator.onLine);
    }
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const primaryStyle = ALERT_STYLES[weather.primaryAlert];
  const todayEt0 = weather.daily[0]?.et0Mm ?? 4.2;
  const intervalText =
    weather.irrigation.intervalDays === 1
      ? t.irrigation.everyDay
      : t.irrigation.everyNDays.replace(
          "{n}",
          String(weather.irrigation.intervalDays)
        );
  const unitLabel =
    weather.irrigation.unitType === "tree"
      ? t.irrigation.perTreeUnit
      : t.irrigation.perM2Unit;

  const diagnosticParams = new URLSearchParams();
  diagnosticParams.set("crop", crop);
  if (selectedPlace) {
    diagnosticParams.set("lat", String(selectedPlace.latitude));
    diagnosticParams.set("lon", String(selectedPlace.longitude));
    diagnosticParams.set("location", selectedPlace.name);
  } else {
    diagnosticParams.set("region", region);
  }
  const diagnosticHref = `/diagnostic?${diagnosticParams.toString()}`;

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

            <Link
              to={diagnosticHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-beige"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{t.goToDiagnostic}</span>
            </Link>
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
            <Sun className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>{t.eyebrow}</span>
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

          {parcels.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Sprout className="h-4 w-4 text-gold-muted" aria-hidden="true" />
              {parcels.map((parcel) => {
                const isActive = activeParcelId === parcel.id;
                const href = `/weather?parcelId=${encodeURIComponent(parcel.id)}&crop=${encodeURIComponent(parcel.cropType)}&region=${encodeURIComponent(parcel.region || "")}${parcel.locationName ? `&location=${encodeURIComponent(parcel.locationName)}` : ""}${parcel.latitude != null && parcel.longitude != null ? `&lat=${parcel.latitude}&lon=${parcel.longitude}` : ""}&soil=${encodeURIComponent(parcel.soilType || "loam")}&irrigation=${encodeURIComponent(parcel.irrigationType || "drip")}`;
                return (
                  <Link
                    key={parcel.id}
                    to={href}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? "border-forest bg-forest text-ivory"
                        : "border-beige bg-white text-earth hover:border-gold"
                    }`}
                  >
                    <span>{parcel.name}</span>
                    {parcel.latitude != null && parcel.longitude != null && (
                      <MapPin className="h-3 w-3 opacity-80" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          {(!isOnline || !weather.isLive) && (
            <div
              role="status"
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-amber-700/35 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950"
            >
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{!isOnline ? t.offlineNotice : t.fallbackNotice}</span>
            </div>
          )}
        </div>

        {/* Searchable Moroccan City/Village & Crop Filter Form */}
        <Form
          method="get"
          className="mb-8 rounded-2xl border border-beige bg-white p-5 shadow-[0_16px_40px_-24px_rgba(16,64,39,0.14)] sm:p-6"
        >
          <input type="hidden" name="region" value={region} />
          {selectedPlace && (
            <>
              <input type="hidden" name="lat" value={selectedPlace.latitude} />
              <input type="hidden" name="lon" value={selectedPlace.longitude} />
              <input type="hidden" name="location" value={selectedPlace.name} />
            </>
          )}

          <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
            <div ref={comboboxRef} className="relative sm:col-span-5">
              <label
                htmlFor={`${formId}-place-search`}
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {t.searchPlaceLabel}
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-olive"
                  aria-hidden="true"
                />
                <input
                  id={`${formId}-place-search`}
                  type="text"
                  role="combobox"
                  aria-expanded={dropdownOpen}
                  aria-controls={`${formId}-place-listbox`}
                  aria-autocomplete="list"
                  autoComplete="off"
                  value={searchQuery}
                  onFocus={() => {
                    setDropdownOpen(true);
                    if (
                      searchQuery === MOROCCO_REGION_LABELS[region][lang] ||
                      searchQuery === selectedPlace?.name
                    ) {
                      setSearchQuery("");
                    }
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder={t.searchPlacePlaceholder}
                  className="min-h-12 w-full rounded-xl border border-beige bg-ivory ps-10 pe-10 py-2.5 text-base text-ink placeholder:text-olive/60 focus:border-forest"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery("");
                      setDropdownOpen(true);
                    }}
                    className="absolute top-1/2 end-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment hover:text-forest"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div
                  id={`${formId}-place-listbox`}
                  role="listbox"
                  className="absolute z-30 mt-1.5 max-h-72 w-full overflow-y-auto rounded-2xl border border-beige bg-white p-1.5 shadow-xl"
                >
                  {searchingPlaces ? (
                    <div className="flex items-center gap-2 px-3 py-3 text-xs text-olive">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{t.searchingPlaces}</span>
                    </div>
                  ) : places.length === 0 ? (
                    <p className="px-3 py-3 text-xs text-olive">
                      {t.noPlacesFound}
                    </p>
                  ) : (
                    places.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        role="option"
                        aria-selected={selectedPlace?.name === place.name}
                        onClick={() => handleSelectPlace(place)}
                        className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm transition-colors hover:bg-parchment"
                      >
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-forest">
                            {place.name}
                          </p>
                          {place.admin1 && (
                            <p className="truncate text-xs text-olive">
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

            <div className="sm:col-span-4">
              <label
                htmlFor={`${formId}-crop`}
                className="mb-1.5 block text-xs font-semibold text-earth"
              >
                {t.cropLabel}
              </label>
              <select
                id={`${formId}-crop`}
                name="crop"
                value={crop}
                onChange={(e) =>
                  handleCropChange(e.target.value as CropIrrigationId)
                }
                className="min-h-12 w-full cursor-pointer rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink focus:border-forest"
              >
                {CROP_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {t.crops[id].name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
              >
                {t.applyButton}
              </button>
            </div>
          </div>

          {/* Quick Region Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-beige/70 pt-3">
            <span className="text-xs font-semibold text-olive">
              {t.quickRegionsLabel}:
            </span>
            {REGION_ORDER.map((id) => {
              const active = !weather.locationName && weather.regionId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectQuickRegion(id)}
                  className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "border-forest bg-forest text-ivory"
                      : "border-beige bg-ivory text-earth hover:border-gold"
                  }`}
                >
                  {MOROCCO_REGION_SHORT_LABELS[id][lang]}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-beige/60 pt-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-earth">
              <span>{at.soilLabel}:</span>
              <select
                value={weather.irrigation.soilType}
                onChange={(e) =>
                  handleAgronomyChange(
                    e.target.value as SoilType,
                    weather.irrigation.irrigationType
                  )
                }
                className="min-h-9 rounded-xl border border-beige bg-ivory px-2.5 py-1 text-xs font-semibold text-forest"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {at.soils[s]}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-earth">
              <span>{at.irrigationLabel}:</span>
              <select
                value={weather.irrigation.irrigationType}
                onChange={(e) =>
                  handleAgronomyChange(
                    weather.irrigation.soilType,
                    e.target.value as IrrigationSystemType
                  )
                }
                className="min-h-9 rounded-xl border border-beige bg-ivory px-2.5 py-1 text-xs font-semibold text-forest"
              >
                {IRRIGATION_TYPES.map((sys) => (
                  <option key={sys} value={sys}>
                    {at.systems[sys]}
                  </option>
                ))}
              </select>
            </label>

            {weather.isExactGps && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                <span>{at.exactGpsBadge}</span>
              </span>
            )}
          </div>

          <p className="mt-2.5 text-xs text-olive">
            {weather.locationName
              ? `${weather.locationName} (${weather.latitude.toFixed(2)}°, ${weather.longitude.toFixed(2)}°)`
              : MOROCCO_REGION_NOTES[weather.regionId][lang]}
          </p>
        </Form>

        {/* Main Grid: Today's Alert + Drip Irrigation */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Today's Conditions & Spray/Heat/Frost Alert */}
          <section className="space-y-6 lg:col-span-6">
            <div
              className={`rounded-2xl border p-6 shadow-xs ${primaryStyle.card}`}
            >
              <div className="flex items-start gap-3">
                <AlertIcon
                  level={weather.primaryAlert}
                  className={`mt-0.5 h-6 w-6 shrink-0 ${primaryStyle.icon}`}
                />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-olive">
                    {t.currentSectionTitle}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {t.alertTitles[weather.primaryAlert]}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-earth">
                    {t.alertDescriptions[weather.primaryAlert]}
                  </p>
                </div>
              </div>

              {weather.alerts.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {weather.alerts.slice(1).map((alert) => (
                    <span
                      key={alert}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${ALERT_STYLES[alert].badge}`}
                    >
                      <AlertIcon level={alert} className="h-3.5 w-3.5" />
                      <span>{t.alertTitles[alert]}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Current Weather Metrics */}
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-beige bg-white/90 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-olive">
                    <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.tempLabel}</span>
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {weather.current.temperature}°C
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-white/90 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-olive">
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.humidityLabel}</span>
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {weather.current.humidity}%
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-white/90 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-olive">
                    <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.windLabel}</span>
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {weather.current.windSpeed} km/h
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-white/90 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-olive">
                    <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.rainLabel}</span>
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {weather.current.precipitation} mm
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Drip-Irrigation Guide Card */}
          <section className="lg:col-span-6">
            <div className="rounded-2xl border border-beige bg-white p-6 shadow-[0_20px_50px_-24px_rgba(16,64,39,0.16)]">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-gold">
                  <Droplets className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-forest">
                    {t.irrigation.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-olive">
                    {t.irrigation.subtitle}
                  </p>
                </div>
              </div>

              {(weather.irrigation.skipDueToRain ||
                weather.irrigation.heatBoostApplied) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {weather.irrigation.skipDueToRain && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-700/30 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-950">
                      <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.irrigation.skipRainBadge}</span>
                    </span>
                  )}
                  {weather.irrigation.heatBoostApplied && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-clay/35 bg-red-50 px-3 py-1 text-xs font-semibold text-red-950">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.irrigation.heatBoostBadge}</span>
                    </span>
                  )}
                </div>
              )}

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-beige bg-parchment/70 p-4">
                  <dt className="text-xs font-semibold text-olive">
                    {t.irrigation.amountLabel}
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {weather.irrigation.adjustedAmountPerUnit} {unitLabel}
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-parchment/70 p-4">
                  <dt className="text-xs font-semibold text-olive">
                    {t.irrigation.intervalLabel}
                  </dt>
                  <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {intervalText}
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-ivory p-4">
                  <dt className="text-xs font-semibold text-olive">
                    {t.irrigation.bestWindowLabel}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-forest">
                    {weather.irrigation.bestWindow === "early_morning"
                      ? t.irrigation.earlyMorning
                      : t.irrigation.dusk}
                  </dd>
                </div>

                <div className="rounded-xl border border-beige bg-ivory p-4">
                  <dt className="text-xs font-semibold text-olive">
                    {t.irrigation.et0Label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-forest">
                    {todayEt0} mm / day
                  </dd>
                </div>
              </dl>

              {(weather.irrigation.isRainfed ||
                weather.irrigation.dripSavingsPercent > 0) && (
                <div className="mt-4 space-y-2">
                  {weather.irrigation.isRainfed && (
                    <p className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
                      {at.rainfedNote}
                    </p>
                  )}
                  {weather.irrigation.dripSavingsPercent > 0 && (
                    <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-950">
                      💧 {at.dripSavingsNote(weather.irrigation.dripSavingsPercent)}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-5 rounded-xl border border-gold/40 bg-parchment/60 p-4">
                <div className="flex items-start gap-2.5">
                  <Sprout
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-muted"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-muted">
                      {t.irrigation.cropTipLabel} — {t.crops[weather.cropId].name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-earth">
                      {t.crops[weather.cropId].tip}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Regional Pest Alerts (when urgent cases exist) */}
        {pestAlerts.length > 0 && (
          <section className="mt-10 rounded-2xl border border-amber-700/30 bg-amber-50/70 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
                aria-hidden="true"
              />
              <div className="w-full">
                <h2 className="font-serif text-xl font-semibold text-forest">
                  {lang === "ar"
                    ? "تنبيهات الآفات المرصودة في المنطقة"
                    : lang === "fr"
                      ? "Alertes phytosanitaires signalées dans la région"
                      : "Recent regional pest & disease reports"}
                </h2>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {pestAlerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="rounded-xl border border-amber-700/25 bg-white p-3.5 text-sm"
                    >
                      <p className="text-xs font-semibold text-gold-muted">
                        {alert.region} • {alert.cropName}
                      </p>
                      <p className="mt-1 font-semibold text-forest">
                        {alert.problemName}
                      </p>
                      <p className="mt-1 text-xs text-clay">
                        {alert.reportCount}{" "}
                        {lang === "ar"
                          ? "حالات"
                          : lang === "fr"
                            ? "signalements"
                            : "reports"}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* 7-Day Forecast Strip */}
        <section className="mt-10 rounded-2xl border border-beige bg-white p-6">
          <h2 className="font-serif text-2xl font-medium text-forest">
            {t.forecast.title}
          </h2>
          <p className="mt-1 text-xs text-olive">{t.forecast.subtitle}</p>

          {weather.daily.length === 0 ? (
            <p className="mt-4 text-sm text-olive">{t.forecast.empty}</p>
          ) : (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {weather.daily.map((day) => {
                const dayStyle = ALERT_STYLES[day.sprayStatus];
                const formattedDate = new Date(
                  `${day.date}T12:00:00Z`
                ).toLocaleDateString(
                  lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US",
                  { weekday: "short", day: "numeric", month: "short" }
                );

                return (
                  <li
                    key={day.date}
                    className="flex flex-col justify-between rounded-xl border border-beige bg-ivory p-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-forest">
                        {formattedDate}
                      </p>
                      <p className="mt-2 font-serif text-xl font-semibold text-forest">
                        {day.tempMax}°{" "}
                        <span className="text-sm font-normal text-olive">
                          / {day.tempMin}°
                        </span>
                      </p>
                      <dl className="mt-2 space-y-1 text-xs text-olive">
                        <div className="flex justify-between">
                          <dt>{t.forecast.rainPrefix}</dt>
                          <dd>{day.rainMm} mm</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>{t.forecast.windPrefix}</dt>
                          <dd>{day.windMaxKmh} km/h</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>{t.forecast.et0Prefix}</dt>
                          <dd>{day.et0Mm} mm</dd>
                        </div>
                      </dl>
                    </div>

                    <div
                      className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[0.7rem] font-semibold ${dayStyle.badge}`}
                    >
                      <AlertIcon
                        level={day.sprayStatus}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className="truncate">
                        {t.alertTitles[day.sprayStatus]}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
