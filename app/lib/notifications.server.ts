import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type webpushTypes from "web-push";
import {
  getRegionAliases,
  resolveCanonicalRegionId,
} from "./morocco-regions";
import { isDatabaseConfigured, prisma } from "./db.server";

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

export type NotificationKind =
  | "agronomist_review"
  | "pest_alert"
  | "weather_alert"
  | "whatsapp_inbound"
  | "whatsapp_diagnosis"
  | "whatsapp_voice"
  | "whatsapp_ledger";

export interface WhatsAppReplyButton {
  id: string;
  title: string;
}

export function verifyWhatsAppSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
): boolean {
  if (!signatureHeader || !appSecret) return false;
  const trimmed = signatureHeader.trim();
  if (!trimmed.startsWith("sha256=")) return false;
  const providedHex = trimmed.slice(7);
  const expectedHex = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const bufA = Buffer.from(providedHex, "utf8");
  const bufB = Buffer.from(expectedHex, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface WhatsAppPayloadInput {
  toDigits: string;
  bodyText: string;
  templateName?: string;
  templateLanguage?: string;
  templateParams?: string[];
  buttons?: WhatsAppReplyButton[];
}

export function buildWhatsAppPayload(input: WhatsAppPayloadInput): Record<string, unknown> {
  if (input.templateName) {
    return {
      messaging_product: "whatsapp",
      to: input.toDigits,
      type: "template",
      template: {
        name: input.templateName,
        language: { code: input.templateLanguage || "fr" },
        ...(input.templateParams && input.templateParams.length > 0
          ? {
              components: [
                {
                  type: "body",
                  parameters: input.templateParams.map((text) => ({
                    type: "text",
                    text: text.slice(0, 200),
                  })),
                },
              ],
            }
          : {}),
      },
    };
  }

  if (input.buttons && input.buttons.length > 0) {
    return {
      messaging_product: "whatsapp",
      to: input.toDigits,
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: input.bodyText.slice(0, 1024) },
        action: {
          buttons: input.buttons.slice(0, 3).map((btn) => ({
            type: "reply",
            reply: {
              id: btn.id.slice(0, 256),
              title: btn.title.slice(0, 20),
            },
          })),
        },
      },
    };
  }

  return {
    messaging_product: "whatsapp",
    to: input.toDigits,
    type: "text",
    text: { body: input.bodyText.slice(0, 4096) },
  };
}

export async function logNotification(entry: {
  channel: "web_push" | "whatsapp";
  kind: NotificationKind;
  region?: string | null;
  recipient?: string | null;
  templateName?: string | null;
  status: "sent" | "failed" | "skipped" | "received" | "delivered" | "read";
  externalMessageId?: string | null;
  errorMessage?: string | null;
  diagnosisId?: string | null;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await prisma.notificationLog.create({
      data: {
        channel: entry.channel,
        kind: entry.kind,
        region: entry.region ?? null,
        recipient: entry.recipient ?? null,
        templateName: entry.templateName ?? null,
        status: entry.status,
        externalMessageId: entry.externalMessageId ?? null,
        errorMessage: entry.errorMessage ?? null,
        diagnosisId: entry.diagnosisId ?? null,
      },
    });
  } catch (error) {
    console.warn("Failed to write NotificationLog:", error);
  }
}

export async function sendWhatsAppMessage(params: {
  toPhone: string;
  bodyText: string;
  kind: NotificationKind;
  region?: string | null;
  templateName?: string;
  templateParams?: string[];
  buttons?: WhatsAppReplyButton[];
  diagnosisId?: string | null;
}): Promise<{ sent: boolean; externalMessageId: string | null }> {
  ensureEnvLoaded();
  const waToken = process.env.WHATSAPP_CLOUD_TOKEN?.trim() || "";
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  const templateLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "fr";
  const toDigits = params.toPhone.replace(/\D/g, "");

  if (!waToken || !waPhoneId || toDigits.length < 9) {
    return { sent: false, externalMessageId: null };
  }

  const payload = buildWhatsAppPayload({
    toDigits,
    bodyText: params.bodyText,
    templateName: params.templateName,
    templateLanguage: templateLang,
    templateParams: params.templateParams,
    buttons: params.buttons,
  });

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${waToken}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      }
    );

    const json = (await res.json().catch(() => null)) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    } | null;

    const externalMessageId = json?.messages?.[0]?.id ?? null;

    await logNotification({
      channel: "whatsapp",
      kind: params.kind,
      region: params.region ?? null,
      recipient: toDigits,
      templateName: params.templateName ?? null,
      status: res.ok ? "sent" : "failed",
      externalMessageId,
      errorMessage: res.ok
        ? null
        : json?.error?.message?.slice(0, 300) || `HTTP ${res.status}`,
      diagnosisId: params.diagnosisId ?? null,
    });

    return { sent: res.ok, externalMessageId };
  } catch (error) {
    await logNotification({
      channel: "whatsapp",
      kind: params.kind,
      region: params.region ?? null,
      recipient: toDigits,
      templateName: params.templateName ?? null,
      status: "failed",
      errorMessage: error instanceof Error ? error.message.slice(0, 300) : "Network error",
      diagnosisId: params.diagnosisId ?? null,
    });
    console.warn("WhatsApp Cloud API notification failed:", error);
    return { sent: false, externalMessageId: null };
  }
}

export async function markWhatsAppMessageRead(messageId: string): Promise<void> {
  ensureEnvLoaded();
  const waToken = process.env.WHATSAPP_CLOUD_TOKEN?.trim() || "";
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  if (!waToken || !waPhoneId || !messageId) return;

  try {
    await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${waToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          status: "read",
          message_id: messageId,
        }),
        signal: AbortSignal.timeout(5000),
      }
    );
  } catch {
    // Best-effort read receipt
  }
}

export interface DownloadedWhatsAppMedia {
  buffer: Buffer;
  base64: string;
  mimeType: string;
  sizeBytes: number;
}

export async function downloadWhatsAppMedia(
  mediaId: string,
  maxBytes = 4 * 1024 * 1024
): Promise<DownloadedWhatsAppMedia | null> {
  ensureEnvLoaded();
  const waToken = process.env.WHATSAPP_CLOUD_TOKEN?.trim() || "";
  if (!waToken || !mediaId) return null;

  try {
    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(mediaId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${waToken}` },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!metaRes.ok) {
      console.warn(`WhatsApp media metadata failed: HTTP ${metaRes.status}`);
      return null;
    }

    const meta = (await metaRes.json()) as {
      url?: string;
      mime_type?: string;
      file_size?: number;
    };
    if (!meta.url) return null;
    if (typeof meta.file_size === "number" && meta.file_size > maxBytes) {
      console.warn(`WhatsApp media too large: ${meta.file_size} bytes`);
      return null;
    }

    const binRes = await fetch(meta.url, {
      method: "GET",
      headers: { Authorization: `Bearer ${waToken}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!binRes.ok) {
      console.warn(`WhatsApp media download failed: HTTP ${binRes.status}`);
      return null;
    }

    const arrayBuf = await binRes.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > maxBytes) {
      return null;
    }

    const buffer = Buffer.from(arrayBuf);
    const rawMime =
      meta.mime_type || binRes.headers.get("content-type") || "application/octet-stream";

    return {
      buffer,
      base64: buffer.toString("base64"),
      mimeType: rawMime.split(";")[0].trim().toLowerCase(),
      sizeBytes: arrayBuf.byteLength,
    };
  } catch (error) {
    console.warn("WhatsApp media download error:", error);
    return null;
  }
}

export async function notifyFarmerOfAgronomistReview(params: {
  scanId: string;
  plantName: string;
  agronomistNote: string;
  reviewedBy: string;
  deviceToken?: string | null;
  farmerId?: string | null;
  farmerPhone?: string | null;
  region?: string | null;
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
          await logNotification({
            channel: "web_push",
            kind: "agronomist_review",
            region: params.region ?? sub.region ?? null,
            recipient: sub.farmerId ?? sub.deviceToken ?? null,
            status: "sent",
            diagnosisId: params.scanId,
          });
        } catch (err) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await prisma.pushSubscription
              .delete({ where: { id: sub.id } })
              .catch(() => undefined);
          }
          await logNotification({
            channel: "web_push",
            kind: "agronomist_review",
            region: params.region ?? sub.region ?? null,
            recipient: sub.farmerId ?? sub.deviceToken ?? null,
            status: "failed",
            errorMessage: statusCode ? `HTTP ${statusCode}` : "Push send failed",
            diagnosisId: params.scanId,
          });
        }
      }
    } catch (error) {
      console.warn("Web Push notification failed:", error);
    }
  }

  // 2. Optional WhatsApp Cloud API notification (template if configured, else text)
  if (params.farmerPhone) {
    const templateName = process.env.WHATSAPP_TEMPLATE_REVIEW?.trim() || undefined;
    const waResult = await sendWhatsAppMessage({
      toPhone: params.farmerPhone,
      bodyText: `Naturella (${params.plantName})\n${params.reviewedBy}: ${params.agronomistNote}`,
      kind: "agronomist_review",
      region: params.region ?? null,
      templateName,
      templateParams: templateName
        ? [
            params.plantName,
            params.reviewedBy,
            params.agronomistNote.slice(0, 180),
          ]
        : undefined,
      diagnosisId: params.scanId,
    });
    whatsappCloudSent = waResult.sent;
  }

  return { webPushSent, whatsappCloudSent };
}

const DEFAULT_ALERT_COOLDOWN_MS = 6 * 60 * 60 * 1000;

export async function wasRecentRegionalAlertSent(params: {
  kind: "pest_alert" | "weather_alert";
  region: string;
  cooldownMs?: number;
}): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const since = new Date(Date.now() - (params.cooldownMs ?? DEFAULT_ALERT_COOLDOWN_MS));
  try {
    const existing = await prisma.notificationLog.findFirst({
      where: {
        kind: params.kind,
        region: params.region.toLowerCase(),
        status: "sent",
        createdAt: { gte: since },
      },
      select: { id: true },
    });
    return existing !== null;
  } catch {
    return false;
  }
}

/**
 * Broadcasts a proactive regional pest or weather alert to subscribed farmers
 * in the matching region (Web Push + optional WhatsApp template/text).
 */
export async function broadcastRegionalAlert(params: {
  kind: "pest_alert" | "weather_alert";
  region: string;
  title: string;
  body: string;
  url?: string;
  cooldownMs?: number;
  force?: boolean;
}): Promise<{ webPushSent: number; whatsappSent: number; skippedCooldown: boolean }> {
  ensureEnvLoaded();
  const normalizedRegion = params.region.trim().toLowerCase() || "atlas";

  if (!isDatabaseConfigured()) {
    return { webPushSent: 0, whatsappSent: 0, skippedCooldown: false };
  }

  if (!params.force) {
    const alreadySent = await wasRecentRegionalAlertSent({
      kind: params.kind,
      region: normalizedRegion,
      cooldownMs: params.cooldownMs,
    });
    if (alreadySent) {
      return { webPushSent: 0, whatsappSent: 0, skippedCooldown: true };
    }
  }

  let webPushSent = 0;
  let whatsappSent = 0;

  // 1. Web Push to subscriptions in that region (or matching farmers in that region)
  const regionAliases = getRegionAliases(
    resolveCanonicalRegionId(normalizedRegion)
  );
  if (configureVapid()) {
    try {
      const farmersInRegion = await prisma.farmerAccount.findMany({
        where: {
          OR: regionAliases.map((alias) => ({
            region: { equals: alias, mode: "insensitive" as const },
          })),
        },
        select: { id: true, phone: true },
      });
      const farmerIds = farmersInRegion.map((f) => f.id);

      const subscriptions = await prisma.pushSubscription.findMany({
        where: {
          OR: [
            ...regionAliases.map((alias) => ({
              region: { equals: alias, mode: "insensitive" as const },
            })),
            ...(farmerIds.length > 0 ? [{ farmerId: { in: farmerIds } }] : []),
          ],
        },
      });

      const payload = JSON.stringify({
        title: params.title,
        body: params.body.slice(0, 160),
        url: params.url || (params.kind === "weather_alert" ? "/weather" : "/farm"),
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
          await logNotification({
            channel: "web_push",
            kind: params.kind,
            region: normalizedRegion,
            recipient: sub.farmerId ?? sub.deviceToken ?? null,
            status: "sent",
          });
        } catch (err) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await prisma.pushSubscription
              .delete({ where: { id: sub.id } })
              .catch(() => undefined);
          }
          await logNotification({
            channel: "web_push",
            kind: params.kind,
            region: normalizedRegion,
            recipient: sub.farmerId ?? sub.deviceToken ?? null,
            status: "failed",
            errorMessage: statusCode ? `HTTP ${statusCode}` : "Push send failed",
          });
        }
      }

      // 2. Optional WhatsApp broadcast to farmer accounts in that region
      const waToken = process.env.WHATSAPP_CLOUD_TOKEN?.trim() || "";
      const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
      if (waToken && waPhoneId && farmersInRegion.length > 0) {
        const templateName = process.env.WHATSAPP_TEMPLATE_ALERT?.trim() || undefined;
        for (const farmer of farmersInRegion.slice(0, 25)) {
          const waRes = await sendWhatsAppMessage({
            toPhone: farmer.phone,
            bodyText: `${params.title}\n${params.body}`,
            kind: params.kind,
            region: normalizedRegion,
            templateName,
            templateParams: templateName
              ? [normalizedRegion, params.title, params.body.slice(0, 160)]
              : undefined,
          });
          if (waRes.sent) whatsappSent += 1;
        }
      }
    } catch (error) {
      console.warn("Regional alert broadcast failed:", error);
    }
  }

  return { webPushSent, whatsappSent, skippedCooldown: false };
}
