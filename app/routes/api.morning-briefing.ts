import { getCurrentStaffUser, hasPermission } from "../lib/admin-auth.server";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import { normalizeLivestockEventType } from "../lib/livestock";
import { buildMorningBriefing } from "../lib/morning-briefing";
import { sendWhatsAppMessage } from "../lib/notifications.server";
import { getRegionalPestAlerts } from "../lib/pest-alerts.server";
import {
  getWeatherCompanionData,
  normalizeCropId,
  normalizeRegionId,
} from "../lib/weather-irrigation.server";
import type { Route } from "./+types/api.morning-briefing";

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

/**
 * Scheduled daily morning briefing trigger (call via cron around 07:00 Africa/Casablanca).
 * Sends each farmer a personalized WhatsApp briefing combining weather, irrigation,
 * seasonal task, pest alerts, and upcoming livestock vaccination reminders.
 */
export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false }, { status: 405 });
  }

  const staffUser = await getCurrentStaffUser(request);
  const staffAllowed = Boolean(
    staffUser && hasPermission(staffUser, "scans:review")
  );
  if (!isAuthorized(request, staffAllowed)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }

  const origin = new URL(request.url).origin;
  const farmers = await prisma.farmerAccount.findMany({
    take: 50,
    select: {
      id: true,
      fullName: true,
      phone: true,
      region: true,
    },
  });

  let sentCount = 0;

  for (const farmer of farmers) {
    try {
      const [firstParcel, pestAlerts, eventRows] = await Promise.all([
        prisma.farmParcel.findFirst({
          where: { farmerId: farmer.id },
          orderBy: { createdAt: "desc" },
        }),
        getRegionalPestAlerts(farmer.region),
        prisma.livestockEvent
          .findMany({
            where: { farmerId: farmer.id, nextDueDate: { not: null } },
            take: 10,
          })
          .catch(() => []),
      ]);

      const regionId = normalizeRegionId(firstParcel?.region || farmer.region);
      const cropId = normalizeCropId(firstParcel?.cropType);
      const weather = await getWeatherCompanionData(
        regionId,
        cropId,
        firstParcel?.latitude != null && firstParcel?.longitude != null
          ? {
              latitude: firstParcel.latitude,
              longitude: firstParcel.longitude,
              name: firstParcel.locationName || firstParcel.name,
            }
          : undefined,
        {
          soilType: firstParcel?.soilType,
          irrigationType: firstParcel?.irrigationType,
        }
      );

      const briefing = buildMorningBriefing({
        lang: "ar",
        farmerName: farmer.fullName,
        cropId,
        weather,
        pestAlerts,
        livestockEvents: eventRows.map((ev) => ({
          id: ev.id,
          groupId: ev.groupId,
          type: normalizeLivestockEventType(ev.type),
          title: ev.title,
          headCountDelta: ev.headCountDelta,
          costMad: ev.costMad,
          revenueMad: ev.revenueMad,
          date: ev.date.toISOString(),
          nextDueDate: ev.nextDueDate ? ev.nextDueDate.toISOString() : null,
        })),
      });

      const res = await sendWhatsAppMessage({
        toPhone: farmer.phone,
        bodyText: `${briefing.whatsappText}\n🔗 ${origin}/farm`,
        kind: "weather_alert",
        region: regionId,
      });
      if (res.sent) sentCount += 1;
    } catch (error) {
      console.warn("Morning briefing failed for farmer:", farmer.id, error);
    }
  }

  return Response.json({
    ok: true,
    farmersChecked: farmers.length,
    whatsappSent: sentCount,
  });
}
