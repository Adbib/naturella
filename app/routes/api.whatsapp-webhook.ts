import { isDatabaseConfigured, prisma } from "../lib/db.server";
import { verifyWhatsAppSignature } from "../lib/notifications.server";
import {
  handleInboundWhatsAppMessage,
  type InboundWhatsAppMessage,
} from "../lib/whatsapp-bot.server";
import type { Route } from "./+types/api.whatsapp-webhook";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();

  if (
    mode === "subscribe" &&
    expectedToken &&
    token === expectedToken &&
    challenge
  ) {
    return new Response(challenge, { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

interface WhatsAppWebhookPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        statuses?: Array<{
          id?: string;
          status?: string;
          recipient_id?: string;
          errors?: Array<{ title?: string; message?: string }>;
        }>;
        messages?: InboundWhatsAppMessage[];
      };
    }>;
  }>;
}

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false }, { status: 405 });
  }

  const rawBody = await request.text();
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim() || "";
  if (appSecret) {
    const signature = request.headers.get("x-hub-signature-256");
    if (!verifyWhatsAppSignature(rawBody, signature, appSecret)) {
      return Response.json(
        { ok: false, error: "invalid_signature" },
        { status: 401 }
      );
    }
  }

  let payload: WhatsAppWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WhatsAppWebhookPayload;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const inboundMessages: InboundWhatsAppMessage[] = [];

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      if (!value) continue;

      // 1. Delivery status updates from Meta
      for (const statusItem of value.statuses ?? []) {
        const messageId = statusItem.id?.trim();
        const rawStatus = statusItem.status?.trim();
        if (!messageId || !rawStatus) continue;

        const mappedStatus =
          rawStatus === "delivered"
            ? "delivered"
            : rawStatus === "read"
              ? "read"
              : rawStatus === "failed"
                ? "failed"
                : "sent";

        const errorMessage =
          statusItem.errors?.[0]?.message ||
          statusItem.errors?.[0]?.title ||
          null;

        if (isDatabaseConfigured()) {
          await prisma.notificationLog
            .updateMany({
              where: { externalMessageId: messageId },
              data: {
                status: mappedStatus,
                ...(errorMessage
                  ? { errorMessage: errorMessage.slice(0, 300) }
                  : {}),
              },
            })
            .catch(() => undefined);
        }
      }

      // 2. Collect inbound farmer messages (photos, voice notes, text, buttons)
      for (const msg of value.messages ?? []) {
        if (msg?.from && msg?.type) {
          inboundMessages.push(msg);
        }
      }
    }
  }

  // Acknowledge Meta immediately (<20s) and process AI calls in the background
  if (inboundMessages.length > 0) {
    void Promise.allSettled(
      inboundMessages.map((msg) => handleInboundWhatsAppMessage(msg, origin))
    ).then((results) => {
      for (const res of results) {
        if (res.status === "rejected") {
          console.error("WhatsApp bot message handling error:", res.reason);
        }
      }
    });
  }

  return Response.json({ ok: true, queued: inboundMessages.length });
}
