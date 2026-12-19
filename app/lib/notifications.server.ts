import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type webpushTypes from "web-push";
import { isDatabaseConfigured, prisma } from "./db.server";

const require = createRequire(import.meta.url);
// const webpush = require("web-push") as typeof webpushTypes;
const webpush = (await import("web-push")).default as typeof webpushTypes;

let envLoaded = false;
let vapidConfigured = false;

function ensureEnvLoaded(): void {
  if (envLoaded) return;
  envLoaded = true;

  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envPath);
    } catch (error) {
      console.warn("Failed to load .env file:", error);
    }
  }
}

export function getVapidPublicKey(): string | null {
  ensureEnvLoaded();
  const key = process.env.VAPID_PUBLIC_KEY?.trim() || "";
  return key || null;
}

function configureVapid(): boolean {
  if (vapidConfigured) return true;
  ensureEnvLoaded();

  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() || "";
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || "";
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:contact@naturella.info";

  if (!publicKey || !privateKey) return false;

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

export async function notifyFarmerOfAgronomistReview(params: {
  scanId: string;
  plantName: string;
  agronomistNote: string;
  reviewedBy: string;
  deviceToken?: string | null;
  farmerId?: string | null;
  farmerPhone?: string | null;
}): Promise<{ webPushSent: number; whatsappCloudSent: boolean }> {
  ensureEnvLoaded();
  let webPushSent = 0;
  let whatsappCloudSent = false;

  // 1. Web Push notifications to matching deviceToken or farmerId subscriptions
  if (
    isDatabaseConfigured() &&
    configureVapid() &&
    (params.deviceToken || params.farmerId)
  ) {
    try {
      const orFilters = [
        params.deviceToken ? { deviceToken: params.deviceToken } : null,
        params.farmerId ? { farmerId: params.farmerId } : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null);

      const subscriptions = await prisma.pushSubscription.findMany({
        where: { OR: orFilters },
      });

      const payload = JSON.stringify({
        title: `Naturella — ${params.plantName}`,
        body: `${params.reviewedBy}: ${params.agronomistNote.slice(0, 140)}`,
        url: "/diagnostic",
      });

      for (const sub of subscriptions) {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload
          );
          webPushSent += 1;
        } catch (err) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await prisma.pushSubscription
              .delete({ where: { id: sub.id } })
              .catch(() => undefined);
          }
        }
      }
    } catch (error) {
      console.warn("Web Push notification failed:", error);
    }
  }

  // 2. Optional WhatsApp Cloud API notification if configured
  const waToken = process.env.WHATSAPP_CLOUD_TOKEN?.trim() || "";
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  if (waToken && waPhoneId && params.farmerPhone) {
    const toDigits = params.farmerPhone.replace(/\D/g, "");
    if (toDigits.length >= 9) {
      try {
        const res = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${waToken}`,
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: toDigits,
              type: "text",
              text: {
                body: `Naturella (${params.plantName})\n${params.reviewedBy}: ${params.agronomistNote}`,
              },
            }),
            signal: AbortSignal.timeout(8000),
          }
        );
        whatsappCloudSent = res.ok;
      } catch (error) {
        console.warn("WhatsApp Cloud API notification failed:", error);
      }
    }
  }

  return { webPushSent, whatsappCloudSent };
}
