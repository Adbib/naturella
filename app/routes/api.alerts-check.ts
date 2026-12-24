import { getCurrentStaffUser, hasPermission } from "../lib/admin-auth.server";
import { broadcastRegionalAlert } from "../lib/notifications.server";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import {
  getWeatherCompanionData,
  MOROCCAN_REGIONS,
  type FieldAlertLevel,
} from "../lib/weather-irrigation.server";
import type { Route } from "./+types/api.alerts-check";

const EXTREME_WEATHER_ALERTS = new Set<FieldAlertLevel>([
  "heat_stress",
  "frost_risk",
  "rain_risk",
  "too_windy",
]);

function isAuthorized(request: Request, staffAllowed: boolean): boolean {
  if (staffAllowed) return true;
  const secret = process.env.ALERTS_CRON_SECRET?.trim();
  if (!secret) return false;
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : request.headers.get("x-cron-secret")?.trim() || "";
  return token === secret;
}

const WEATHER_ALERT_TEXT: Record<Exclude<FieldAlertLevel, "good_to_spray">, { title: string; body: string }> = {
  heat_stress: {
    title: "Naturella — Heat Alert",
    body: "High temperature expected today. Irrigate early morning or dusk and avoid spraying at midday.",
  },
  frost_risk: {
    title: "Naturella — Frost Warning",
    body: "Low overnight temperatures expected. Protect young shoots and avoid evening irrigation.",
  },
  rain_risk: {
    title: "Naturella — Rain Alert",
    body: "Rain expected soon. Pause irrigation and postpone foliar treatments.",
  },
  too_windy: {
    title: "Naturella — High Wind Alert",
    body: "Strong winds expected. Postpone spraying treatments to avoid drift.",
  },
};

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false }, { status: 405 });
  }

  const staffUser = await getCurrentStaffUser(request);
  const staffAllowed = Boolean(staffUser && hasPermission(staffUser, "scans:review"));
  if (!isAuthorized(request, staffAllowed)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let force = false;
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = (await request.json()) as { force?: boolean };
      force = Boolean(json.force);
    } else {
      const form = await request.formData();
      force = form.get("force") === "true";
    }
  } catch {
    force = false;
  }

  const pestResults: Array<{
    region: string;
    problemName: string;
    webPushSent: number;
    whatsappSent: number;
    skippedCooldown: boolean;
  }> = [];

  const weatherResults: Array<{
    region: string;
    alert: FieldAlertLevel;
    webPushSent: number;
    whatsappSent: number;
    skippedCooldown: boolean;
  }> = [];

  // 1. Regional pest outbreaks (>= 2 urgent/expert-flagged reports in 14 days)
  const pestAlerts = await getRegionalPestAlerts();
  for (const alert of pestAlerts) {
    if (alert.reportCount < 2) continue;
    const res = await broadcastRegionalAlert({
      kind: "pest_alert",
      region: alert.region,
      title: `Naturella — ${alert.problemName}`,
      body: `${alert.reportCount} recent reports on ${alert.cropName} in ${alert.region}. Check your orchard early.`,
      url: "/farm",
      force,
    });
    pestResults.push({
      region: alert.region,
      problemName: alert.problemName,
      ...res,
    });
  }

  // 2. Regional extreme weather alerts
  for (const regionCoords of MOROCCAN_REGIONS) {
    const weather = await getWeatherCompanionData(regionCoords.id, "olive");
    if (!EXTREME_WEATHER_ALERTS.has(weather.primaryAlert)) continue;
    const copy =
      WEATHER_ALERT_TEXT[
        weather.primaryAlert as Exclude<FieldAlertLevel, "good_to_spray">
      ];
    const res = await broadcastRegionalAlert({
      kind: "weather_alert",
      region: regionCoords.id,
      title: `${copy.title} (${regionCoords.id})`,
      body: copy.body,
      url: `/weather?region=${encodeURIComponent(regionCoords.id)}`,
      force,
    });
    weatherResults.push({
      region: regionCoords.id,
      alert: weather.primaryAlert,
      ...res,
    });
  }

  return Response.json({
    ok: true,
    pestAlerts: pestResults,
    weatherAlerts: weatherResults,
  });
}
