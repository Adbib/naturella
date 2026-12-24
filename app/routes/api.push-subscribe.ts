import { isDatabaseConfigured, prisma } from "../lib/db.server";
import {
  getCurrentFarmerAccount,
  getOrCreateFarmerToken,
} from "../lib/farmer-session.server";
import type { Route } from "./+types/api.push-subscribe";

export async function loader({ request }: Route.LoaderArgs) {
  if (!isDatabaseConfigured()) {
    return Response.json({ subscribed: false, count: 0 });
  }

  const { deviceToken, setCookieHeader } = getOrCreateFarmerToken(request);
  const farmer = await getCurrentFarmerAccount(request);
  const headers = setCookieHeader
    ? { "Set-Cookie": setCookieHeader }
    : undefined;

  const orFilters = [
    deviceToken ? { deviceToken } : null,
    farmer?.id ? { farmerId: farmer.id } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (orFilters.length === 0) {
    return Response.json({ subscribed: false, count: 0 }, { headers });
  }

  const count = await prisma.pushSubscription.count({
    where: { OR: orFilters },
  });

  return Response.json({ subscribed: count > 0, count }, { headers });
}

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST" && request.method !== "DELETE") {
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
    region?: string;
    keys?: { p256dh?: string; auth?: string };
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false }, { status: 400, headers });
  }

  const endpoint = body.endpoint?.trim();

  if (request.method === "DELETE") {
    if (!endpoint) {
      return Response.json({ ok: false }, { status: 400, headers });
    }

    const result = await prisma.pushSubscription.deleteMany({
      where: { endpoint },
    });

    return Response.json(
      { ok: true, deleted: result.count > 0 },
      { headers }
    );
  }

  const p256dh = body.keys?.p256dh?.trim();
  const auth = body.keys?.auth?.trim();
  const region =
    body.region?.trim().toLowerCase().slice(0, 60) ||
    farmer?.region?.trim().toLowerCase() ||
    null;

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
      ...(region ? { region } : {}),
    },
    create: {
      endpoint,
      p256dh,
      auth,
      deviceToken,
      farmerId: farmer?.id ?? null,
      region,
    },
  });

  return Response.json({ ok: true }, { headers });
}
