import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Filter,
  Layers,
  MapPin,
  Maximize2,
  Radio,
  Send,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFetcher } from "react-router";
import type { Language } from "../i18n/translations";
import {
  MOROCCO_REGION_LABELS,
  MOROCCO_REGION_SHORT_LABELS,
  type OutbreakProblemCluster,
  type OutbreakSeverity,
  type RegionalOutbreakOverview,
  type RegionOutbreakSummary,
} from "../lib/morocco-regions";
import type { MoroccanRegionId } from "../lib/weather-irrigation.server";

export const REGION_LABELS = MOROCCO_REGION_LABELS;
const REGION_SHORT_LABELS = MOROCCO_REGION_SHORT_LABELS;

interface AdminOutbreakMapProps {
  lang: Language;
  overview: RegionalOutbreakOverview;
  canReview: boolean;
  initialRegionId?: MoroccanRegionId | null;
  onFilterScansByRegion: (regionId: MoroccanRegionId) => void;
}

type BasemapId = "osm" | "satellite";

const BASEMAP_TILES: Record<
  BasemapId,
  { url: string; attribution: string; maxZoom: number }
> = {
  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    maxZoom: 18,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
    maxZoom: 18,
  },
};

const SEVERITY_STYLES: Record<
  OutbreakSeverity,
  { fill: string; ring: string; badge: string; label: Record<Language, string> }
> = {
  high: {
    fill: "#b91c1c",
    ring: "rgba(185, 28, 28, 0.28)",
    badge: "border-red-300 bg-red-50 text-red-950",
    label: { ar: "خطر مرتفع", fr: "Alerte élevée", en: "High risk" },
  },
  medium: {
    fill: "#d97706",
    ring: "rgba(217, 119, 6, 0.28)",
    badge: "border-amber-300 bg-amber-50 text-amber-950",
    label: { ar: "مراقبة مطلوبة", fr: "À surveiller", en: "Watch" },
  },
  low: {
    fill: "#104027",
    ring: "rgba(16, 64, 39, 0.22)",
    badge: "border-emerald-300 bg-emerald-50 text-emerald-950",
    label: { ar: "نشاط منخفض", fr: "Faible activité", en: "Low activity" },
  },
  none: {
    fill: "#9ca3af",
    ring: "rgba(156, 163, 175, 0.2)",
    badge: "border-beige bg-parchment text-olive",
    label: { ar: "لا توجد بلاغات", fr: "Aucun signal", en: "No reports" },
  },
};

function buildDefaultAlertCopy(
  region: RegionOutbreakSummary,
  lang: Language,
  cluster?: OutbreakProblemCluster
): { title: string; body: string } {
  const regionName = REGION_LABELS[region.regionId][lang];
  const target = cluster ?? region.topProblems[0];

  if (target) {
    if (lang === "ar") {
      return {
        title: `ناتوريلا — تنبيه ${target.problemName} (${REGION_SHORT_LABELS[region.regionId].ar})`,
        body: `سجّلنا ${target.reportCount} حالات حديثة على ${target.cropName} في جهة ${regionName}. افحص الأشجار مبكراً وتواصل مع خبير التعاونية عند الحاجة.`,
      };
    }
    if (lang === "fr") {
      return {
        title: `Naturella — Alerte ${target.problemName} (${REGION_SHORT_LABELS[region.regionId].fr})`,
        body: `${target.reportCount} signalement(s) récent(s) sur ${target.cropName} dans la région ${regionName}. Inspectez vos parcelles rapidement.`,
      };
    }
    return {
      title: `Naturella — ${target.problemName} alert (${REGION_SHORT_LABELS[region.regionId].en})`,
      body: `${target.reportCount} recent report(s) on ${target.cropName} in ${regionName}. Inspect your orchard early and contact our agronomist if needed.`,
    };
  }

  if (lang === "ar") {
    return {
      title: `ناتوريلا — نشرة وقائية (${REGION_SHORT_LABELS[region.regionId].ar})`,
      body: `يُرجى مراقبة حالة الأوراق والرطوبة في ضيعات ${regionName} هذا الأسبوع وإرسال أي أعراض مشبوهة عبر التطبيق أو واتساب.`,
    };
  }
  if (lang === "fr") {
    return {
      title: `Naturella — Alerte préventive (${REGION_SHORT_LABELS[region.regionId].fr})`,
      body: `Surveillez vos cultures dans la région ${regionName} cette semaine et envoyez toute photo suspecte via l'app ou WhatsApp.`,
    };
  }
  return {
    title: `Naturella — Preventive alert (${REGION_SHORT_LABELS[region.regionId].en})`,
    body: `Please inspect your crops in ${regionName} this week and send any suspicious symptoms via the app or WhatsApp.`,
  };
}

export function AdminOutbreakMap({
  lang,
  overview,
  canReview,
  initialRegionId,
  onFilterScansByRegion,
}: AdminOutbreakMapProps) {
  const fetcher = useFetcher<{
    ok?: boolean;
    regionBroadcastResult?: {
      region: string;
      webPushSent: number;
      whatsappSent: number;
      skippedCooldown: boolean;
    };
  }>();

  const defaultSelected = useMemo(() => {
    if (initialRegionId) return initialRegionId;
    const ranked = [...overview.regions].sort((a, b) => {
      const rank: Record<OutbreakSeverity, number> = {
        high: 3,
        medium: 2,
        low: 1,
        none: 0,
      };
      if (rank[b.severity] !== rank[a.severity]) {
        return rank[b.severity] - rank[a.severity];
      }
      return b.totalScans - a.totalScans;
    });
    return ranked[0]?.regionId ?? "marrakech_safi";
  }, [initialRegionId, overview.regions]);

  const [selectedRegionId, setSelectedRegionId] =
    useState<MoroccanRegionId>(defaultSelected);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertBody, setAlertBody] = useState("");
  const [alertKind, setAlertKind] = useState<"pest_alert" | "weather_alert">(
    "pest_alert"
  );
  const [forceSend, setForceSend] = useState(false);

  const selectedRegion =
    overview.regions.find((r) => r.regionId === selectedRegionId) ??
    overview.regions[0];

  useEffect(() => {
    if (initialRegionId) {
      setSelectedRegionId(initialRegionId);
    }
  }, [initialRegionId]);

  useEffect(() => {
    if (!selectedRegion) return;
    const copy = buildDefaultAlertCopy(selectedRegion, lang);
    setAlertTitle(copy.title);
    setAlertBody(copy.body);
    setAlertKind("pest_alert");
    setForceSend(false);
  }, [selectedRegionId, lang]);

  const [basemap, setBasemap] = useState<BasemapId>("osm");
  const [mapReady, setMapReady] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const markersLayerRef = useRef<import("leaflet").LayerGroup | null>(null);

  const isSending = fetcher.state !== "idle";
  const lastResult = fetcher.data?.regionBroadcastResult;

  // Initialize Leaflet + OpenStreetMap lazily on the client (SSR-safe)
  useEffect(() => {
    let cancelled = false;
    const container = mapContainerRef.current;
    if (!container) return;

    void (async () => {
      await import("leaflet/dist/leaflet.css");
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;
      const map = L.map(mapContainerRef.current, {
        center: [30.2, -7.8],
        zoom: 5,
        minZoom: 4,
        maxZoom: 16,
        scrollWheelZoom: true,
        zoomControl: true,
      });

      const cfg = BASEMAP_TILES.osm;
      tileLayerRef.current = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      if (overview.regions.length > 0) {
        const bounds = L.latLngBounds(
          overview.regions.map((r) => [r.latitude, r.longitude] as [number, number])
        );
        map.fitBounds(bounds, { padding: [34, 34], maxZoom: 6 });
      }

      setMapReady(true);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Switch between OpenStreetMap standard and free satellite imagery
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!mapReady || !L || !map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = BASEMAP_TILES[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [basemap, mapReady]);

  // Render region markers & outbreak circles whenever data/selection/language changes
  useEffect(() => {
    const L = leafletRef.current;
    const layer = markersLayerRef.current;
    if (!mapReady || !L || !layer) return;

    layer.clearLayers();

    for (const region of overview.regions) {
      const style = SEVERITY_STYLES[region.severity];
      const isSelected = region.regionId === selectedRegionId;
      const shortLabel = REGION_SHORT_LABELS[region.regionId][lang];
      const fullLabel = REGION_LABELS[region.regionId][lang];
      const size = Math.min(44, 28 + Math.round(Math.sqrt(region.totalScans) * 3.5));

      // Translucent outbreak footprint circle on real geography
      const radiusMeters =
        region.totalScans > 0
          ? Math.min(85000, 38000 + region.totalScans * 4500)
          : 28000;

      const circle = L.circle([region.latitude, region.longitude], {
        radius: radiusMeters,
        color: isSelected ? "#104027" : style.fill,
        weight: isSelected ? 2 : 1.2,
        opacity: isSelected ? 0.85 : 0.45,
        fillColor: style.fill,
        fillOpacity:
          region.severity === "high"
            ? 0.24
            : region.severity === "medium"
              ? 0.18
              : region.severity === "low"
                ? 0.14
                : 0.08,
      });
      circle.on("click", () => setSelectedRegionId(region.regionId));
      circle.addTo(layer);

      const pulseRing =
        region.severity === "high"
          ? `<span class="animate-ping" style="position:absolute;inset:-8px;border-radius:9999px;background:${style.ring};pointer-events:none;"></span>`
          : "";

      const selectedRing = isSelected
        ? `<span style="position:absolute;inset:-6px;border-radius:9999px;border:2.5px dashed #104027;pointer-events:none;"></span>`
        : "";

      const iconHtml = `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
            ${pulseRing}
            ${selectedRing}
            <span style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${style.fill};border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.28);color:#ffffff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;">
              ${region.totalScans}
            </span>
          </div>
          <span style="margin-top:4px;white-space:nowrap;border-radius:9999px;background:rgba(255,255,255,0.94);border:1px solid ${isSelected ? "#104027" : "rgba(16,64,39,0.2)"};padding:1px 7px;font-size:10px;font-weight:700;color:#104027;box-shadow:0 2px 6px rgba(0,0,0,0.12);">
            ${shortLabel}
          </span>
        </div>
      `;

      const marker = L.marker([region.latitude, region.longitude], {
        icon: L.divIcon({
          className: "naturella-outbreak-marker",
          html: iconHtml,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        }),
        title: `${fullLabel}: ${region.totalScans}`,
        zIndexOffset: isSelected ? 500 : region.severity === "high" ? 300 : 100,
      });

      marker.on("click", () => {
        setSelectedRegionId(region.regionId);
      });

      marker.bindTooltip(
        `<div style="font-size:11px;line-height:1.4;"><strong>${fullLabel}</strong><br/>${region.totalScans} scans • ${region.urgentCount} urgent</div>`,
        { direction: "top", offset: [0, -Math.round(size / 2) - 6] }
      );

      marker.addTo(layer);
    }
  }, [overview.regions, selectedRegionId, lang, mapReady]);

  const focusRegionOnMap = (regionId: MoroccanRegionId) => {
    setSelectedRegionId(regionId);
    const map = mapRef.current;
    const region = overview.regions.find((r) => r.regionId === regionId);
    if (map && region) {
      map.flyTo([region.latitude, region.longitude], 7, { duration: 0.55 });
    }
  };

  const resetMoroccoView = () => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map || overview.regions.length === 0) return;
    const bounds = L.latLngBounds(
      overview.regions.map((r) => [r.latitude, r.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [34, 34], maxZoom: 6 });
  };

  const ui = {
    ar: {
      heading: "خريطة البؤر الوبائية والأمراض بالمغرب",
      subheading: `آخر ${overview.windowDays} يوماً — اضغط على أي جهة للاطلاع على التفاصيل وإرسال تنبيه فوري للمزارعين.`,
      legendTitle: "درجة الخطورة",
      totalScans: "الفحوصات",
      urgent: "مستعجلة",
      pending: "قيد المراجعة",
      reach: "المستهدفون",
      reachDetail: (push: number, farmers: number) =>
        `${push} إشعار متصفح • ${farmers} حساب واتساب/مزارع`,
      topProblems: "أبرز المشاكل المرصودة",
      noProblems: "لا توجد بؤر أمراض مسجلة في هذه الجهة خلال هذه الفترة.",
      prefillCluster: "تعبئة التنبيه",
      filterScans: "عرض فحوصات الجهة",
      broadcastTitle: "إرسال تنبيه فوري لهذه الجهة",
      titleLabel: "عنوان التنبيه",
      bodyLabel: "نص الرسالة (Web Push + WhatsApp)",
      kindPest: "إنذار آفة / مرض",
      kindWeather: "إنذار طقس",
      forceLabel: "تجاوز مهلة التكرار (6 ساعات)",
      sendBtn: "إرسال التنبيه الآن",
      sendingBtn: "جاري الإرسال...",
      sentMsg: (push: number, wa: number) =>
        `تم الإرسال: ${push} إشعار ويب، ${wa} رسالة واتساب.`,
      cooldownMsg:
        "تم إرسال تنبيه لهذه الجهة خلال آخر 6 ساعات. فعّل خيار تجاوز المهلة لإرسال تنبيه جديد.",
      clustersHeading: "أهم البؤر النشطة وطنياً",
      reports: "بلاغات",
    },
    fr: {
      heading: "Carte régionale des foyers & alertes",
      subheading: `Derniers ${overview.windowDays} jours — cliquez sur une région pour voir les détails et diffuser une alerte en 1 clic.`,
      legendTitle: "Niveau de risque",
      totalScans: "Analyses",
      urgent: "Urgentes",
      pending: "En attente",
      reach: "Audience",
      reachDetail: (push: number, farmers: number) =>
        `${push} push web • ${farmers} agriculteur(s)`,
      topProblems: "Principaux problèmes détectés",
      noProblems: "Aucun foyer signalé dans cette région sur cette période.",
      prefillCluster: "Pré-remplir",
      filterScans: "Voir les analyses",
      broadcastTitle: "Diffuser une alerte à cette région",
      titleLabel: "Titre de l'alerte",
      bodyLabel: "Message (Web Push + WhatsApp)",
      kindPest: "Alerte phytosanitaire",
      kindWeather: "Alerte météo",
      forceLabel: "Ignorer le délai anti-spam (6h)",
      sendBtn: "Diffuser l'alerte",
      sendingBtn: "Envoi en cours...",
      sentMsg: (push: number, wa: number) =>
        `Envoyé : ${push} push web, ${wa} WhatsApp.`,
      cooldownMsg:
        "Une alerte a déjà été envoyée dans les 6 dernières heures. Cochez la case pour forcer l'envoi.",
      clustersHeading: "Principaux foyers actifs",
      reports: "signalement(s)",
    },
    en: {
      heading: "Regional Disease & Outbreak Map",
      subheading: `Last ${overview.windowDays} days — select a Moroccan region to inspect clusters and broadcast a 1-click alert.`,
      legendTitle: "Risk level",
      totalScans: "Scans",
      urgent: "Urgent",
      pending: "Pending",
      reach: "Reach",
      reachDetail: (push: number, farmers: number) =>
        `${push} web push • ${farmers} farmer account(s)`,
      topProblems: "Top detected problems",
      noProblems: "No disease clusters recorded in this region during this window.",
      prefillCluster: "Use in alert",
      filterScans: "Filter scan queue",
      broadcastTitle: "1-Click Regional Alert Broadcast",
      titleLabel: "Alert title",
      bodyLabel: "Message (Web Push + WhatsApp)",
      kindPest: "Pest / disease alert",
      kindWeather: "Weather alert",
      forceLabel: "Bypass 6-hour cooldown",
      sendBtn: "Broadcast alert now",
      sendingBtn: "Broadcasting...",
      sentMsg: (push: number, wa: number) =>
        `Sent: ${push} web push, ${wa} WhatsApp.`,
      cooldownMsg:
        "An alert was sent for this region in the last 6 hours. Check bypass cooldown to send anyway.",
      clustersHeading: "Top active outbreak clusters",
      reports: "report(s)",
    },
  }[lang];

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-beige bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-muted">
              <Radio className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>{ui.heading}</span>
            </div>
            <p className="mt-1 text-sm text-earth">{ui.subheading}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            {(["high", "medium", "low", "none"] as OutbreakSeverity[]).map(
              (sev) => (
                <span
                  key={sev}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${SEVERITY_STYLES[sev].badge}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: SEVERITY_STYLES[sev].fill }}
                    aria-hidden="true"
                  />
                  <span>{SEVERITY_STYLES[sev].label[lang]}</span>
                </span>
              )
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive OpenStreetMap Morocco Map */}
          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-beige bg-parchment">
              {/* Basemap switcher & reset controls */}
              <div className="absolute top-3 end-3 z-[400] flex items-center gap-1.5">
                <div className="inline-flex rounded-full border border-beige bg-white/95 p-0.5 shadow-sm backdrop-blur-xs">
                  <button
                    type="button"
                    onClick={() => setBasemap("osm")}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      basemap === "osm"
                        ? "bg-forest text-ivory"
                        : "text-earth hover:bg-parchment"
                    }`}
                  >
                    <Layers className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {lang === "ar"
                        ? "خريطة"
                        : lang === "fr"
                          ? "Carte"
                          : "Map"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBasemap("satellite")}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      basemap === "satellite"
                        ? "bg-forest text-ivory"
                        : "text-earth hover:bg-parchment"
                    }`}
                  >
                    <span>
                      {lang === "ar"
                        ? "قمر اصطناعي"
                        : lang === "fr"
                          ? "Satellite"
                          : "Satellite"}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetMoroccoView}
                  title={
                    lang === "ar"
                      ? "إظهار كل المغرب"
                      : lang === "fr"
                        ? "Voir tout le Maroc"
                        : "Fit all Morocco"
                  }
                  aria-label={
                    lang === "ar"
                      ? "إظهار كل المغرب"
                      : lang === "fr"
                        ? "Voir tout le Maroc"
                        : "Fit all Morocco"
                  }
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-beige bg-white/95 text-forest shadow-sm hover:bg-parchment"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div
                ref={mapContainerRef}
                dir="ltr"
                role="application"
                aria-label={ui.heading}
                className="naturella-osm-map h-[380px] w-full sm:h-[430px]"
              />

              {!mapReady && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-parchment/90 text-xs font-semibold text-olive">
                  {lang === "ar"
                    ? "جاري تحميل خريطة OpenStreetMap..."
                    : lang === "fr"
                      ? "Chargement de la carte OpenStreetMap..."
                      : "Loading OpenStreetMap..."}
                </div>
              )}
            </div>

            {/* Region quick-select pills */}
            <div className="flex flex-wrap gap-2">
              {overview.regions.map((region) => {
                const active = region.regionId === selectedRegionId;
                const style = SEVERITY_STYLES[region.severity];
                return (
                  <button
                    key={region.regionId}
                    type="button"
                    onClick={() => focusRegionOnMap(region.regionId)}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "border-forest bg-forest text-ivory"
                        : "border-beige bg-ivory text-earth hover:border-gold"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: style.fill }}
                      aria-hidden="true"
                    />
                    <span>{REGION_SHORT_LABELS[region.regionId][lang]}</span>
                    <span className={active ? "text-gold" : "text-olive"}>
                      ({region.totalScans})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Region Detail & 1-Click Broadcast */}
          {selectedRegion && (
            <div className="flex flex-col gap-4 lg:col-span-6">
              <div className="rounded-2xl border border-beige bg-ivory/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin
                        className="h-4 w-4 text-forest"
                        aria-hidden="true"
                      />
                      <h3 className="font-serif text-xl font-semibold text-forest">
                        {REGION_LABELS[selectedRegion.regionId][lang]}
                      </h3>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-olive">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {ui.reachDetail(
                          selectedRegion.pushReachCount,
                          selectedRegion.farmerReachCount
                        )}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onFilterScansByRegion(selectedRegion.regionId)
                    }
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-beige bg-white px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-forest"
                  >
                    <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ui.filterScans}</span>
                  </button>
                </div>

                {/* Region KPIs */}
                <dl className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-beige bg-white p-2.5">
                    <dt className="text-[11px] font-medium text-olive">
                      {ui.totalScans}
                    </dt>
                    <dd className="font-serif text-xl font-semibold text-forest">
                      {selectedRegion.totalScans}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50/70 p-2.5">
                    <dt className="text-[11px] font-medium text-clay">
                      {ui.urgent}
                    </dt>
                    <dd className="font-serif text-xl font-semibold text-red-950">
                      {selectedRegion.urgentCount}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
                    <dt className="text-[11px] font-medium text-amber-900">
                      {ui.pending}
                    </dt>
                    <dd className="font-serif text-xl font-semibold text-amber-950">
                      {selectedRegion.pendingReviewCount}
                    </dd>
                  </div>
                </dl>

                {/* Top problem clusters */}
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-olive">
                    {ui.topProblems}
                  </h4>
                  {selectedRegion.topProblems.length === 0 ? (
                    <p className="rounded-xl border border-beige bg-white p-3 text-xs text-olive">
                      {ui.noProblems}
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {selectedRegion.topProblems.map((cluster) => (
                        <li
                          key={cluster.key}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-beige bg-white px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-forest">
                              {cluster.problemName}
                            </p>
                            <p className="text-[11px] text-olive">
                              {cluster.cropName} • {cluster.category} •{" "}
                              {cluster.reportCount} {ui.reports}
                            </p>
                          </div>
                          {canReview && (
                            <button
                              type="button"
                              onClick={() => {
                                const copy = buildDefaultAlertCopy(
                                  selectedRegion,
                                  lang,
                                  cluster
                                );
                                setAlertTitle(copy.title);
                                setAlertBody(copy.body);
                                setAlertKind("pest_alert");
                              }}
                              className="cursor-pointer rounded-full border border-amber-700/30 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100"
                            >
                              {ui.prefillCluster}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* 1-Click Broadcast Form */}
              {canReview && (
                <fetcher.Form
                  method="post"
                  className="space-y-3 rounded-2xl border border-gold/45 bg-parchment/80 p-4 sm:p-5"
                >
                  <input
                    type="hidden"
                    name="intent"
                    value="broadcast_region_alert"
                  />
                  <input
                    type="hidden"
                    name="region"
                    value={selectedRegion.regionId}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-forest">
                      <Bell
                        className="h-4 w-4 text-gold-muted"
                        aria-hidden="true"
                      />
                      <span>{ui.broadcastTitle}</span>
                    </h4>
                    <select
                      name="kind"
                      value={alertKind}
                      onChange={(e) =>
                        setAlertKind(
                          e.target.value as "pest_alert" | "weather_alert"
                        )
                      }
                      className="rounded-lg border border-beige bg-white px-2.5 py-1 text-xs font-medium text-forest"
                    >
                      <option value="pest_alert">{ui.kindPest}</option>
                      <option value="weather_alert">{ui.kindWeather}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="broadcast-title"
                      className="mb-1 block text-[11px] font-semibold text-earth"
                    >
                      {ui.titleLabel}
                    </label>
                    <input
                      id="broadcast-title"
                      name="title"
                      type="text"
                      required
                      maxLength={120}
                      value={alertTitle}
                      onChange={(e) => setAlertTitle(e.target.value)}
                      className="min-h-10 w-full rounded-xl border border-beige bg-white px-3 py-2 text-xs text-ink focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="broadcast-body"
                      className="mb-1 block text-[11px] font-semibold text-earth"
                    >
                      {ui.bodyLabel}
                    </label>
                    <textarea
                      id="broadcast-body"
                      name="body"
                      required
                      rows={3}
                      maxLength={320}
                      value={alertBody}
                      onChange={(e) => setAlertBody(e.target.value)}
                      className="w-full rounded-xl border border-beige bg-white px-3 py-2 text-xs leading-relaxed text-ink focus:border-forest"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-earth">
                      <input
                        type="checkbox"
                        name="force"
                        value="true"
                        checked={forceSend}
                        onChange={(e) => setForceSend(e.target.checked)}
                        className="h-4 w-4 accent-forest"
                      />
                      <span>{ui.forceLabel}</span>
                    </label>

                    <button
                      type="submit"
                      disabled={isSending}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isSending ? ui.sendingBtn : ui.sendBtn}</span>
                    </button>
                  </div>

                  {lastResult && lastResult.region === selectedRegion.regionId && (
                    <div
                      role="status"
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                        lastResult.skippedCooldown
                          ? "border-amber-300 bg-amber-50 text-amber-950"
                          : "border-emerald-300 bg-emerald-50 text-emerald-950"
                      }`}
                    >
                      {lastResult.skippedCooldown ? (
                        <AlertTriangle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {lastResult.skippedCooldown
                          ? ui.cooldownMsg
                          : ui.sentMsg(
                              lastResult.webPushSent,
                              lastResult.whatsappSent
                            )}
                      </span>
                    </div>
                  )}
                </fetcher.Form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* National Active Clusters Table */}
      {overview.clusters.length > 0 && (
        <div className="rounded-2xl border border-beige bg-white p-5 shadow-xs sm:p-6">
          <h3 className="mb-4 font-serif text-xl font-semibold text-forest">
            {ui.clustersHeading}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {overview.clusters.slice(0, 6).map((cluster) => (
              <button
                key={cluster.key}
                type="button"
                onClick={() => {
                  focusRegionOnMap(cluster.regionId);
                  const reg = overview.regions.find(
                    (r) => r.regionId === cluster.regionId
                  );
                  if (reg) {
                    const copy = buildDefaultAlertCopy(reg, lang, cluster);
                    setAlertTitle(copy.title);
                    setAlertBody(copy.body);
                  }
                }}
                className="flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border border-beige bg-ivory/60 p-3.5 text-start transition-colors hover:border-gold hover:bg-parchment/70"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="rounded-full border border-beige bg-white px-2 py-0.5 text-[11px] font-semibold text-forest">
                    {REGION_SHORT_LABELS[cluster.regionId][lang]}
                  </span>
                  <span className="text-[11px] font-semibold text-clay">
                    {cluster.reportCount} {ui.reports}
                  </span>
                </div>
                <p className="font-semibold text-sm text-forest">
                  {cluster.problemName}
                </p>
                <p className="text-xs text-olive">
                  {cluster.cropName} • {cluster.category}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
