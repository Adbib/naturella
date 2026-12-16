import crypto from "node:crypto";

const FARMER_COOKIE_NAME = "naturella_farmer_id";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

/**
 * Reads the anonymous farmer device token cookie or issues a fresh HttpOnly cookie.
 */
export function getOrCreateFarmerToken(request: Request): {
  deviceToken: string;
  setCookieHeader: string | null;
} {
  const cookies = parseCookies(request.headers.get("Cookie"));
  const existing = cookies[FARMER_COOKIE_NAME];

  if (existing && UUID_REGEX.test(existing)) {
    return { deviceToken: existing, setCookieHeader: null };
  }

  const deviceToken = crypto.randomUUID();
  const isHttps =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https";
  const attributes = [
    `${FARMER_COOKIE_NAME}=${encodeURIComponent(deviceToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=31536000",
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ");

  return { deviceToken, setCookieHeader: attributes };
}
