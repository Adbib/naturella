import { isDatabaseConfigured, prisma } from "../lib/db.server";
import {
  getCurrentFarmerAccount,
  getOrCreateFarmerToken,
} from "../lib/farmer-session.server";
import type { Route } from "./+types/api.push-subscribe";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false }, { status: 405 });
  }

  if (!isDatabaseConfigured()) {
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }

  const { deviceToken, setCookieHeader } = getOrCreateFarmerToken(request);
  const farmer = await getCurrentFarmerAccount(request);
  const headers = setCookieHeader
    ? { "Set-Cookie": setCookieHeader }
    : undefined;

  let body: {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false }, { status: 400, headers });
  }

  const endpoint = body.endpoint?.trim();
  const p256dh = body.keys?.p256dh?.trim();
  const auth = body.keys?.auth?.trim();

  if (!endpoint || !p256dh || !auth) {
    return Response.json({ ok: false }, { status: 400, headers });
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: {
      p256dh,
      auth,
      deviceToken,
      farmerId: farmer?.id ?? null,
    },
    create: {
      endpoint,
      p256dh,
      auth,
      deviceToken,
      farmerId: farmer?.id ?? null,
    },
  });

  return Response.json({ ok: true }, { headers });
}
