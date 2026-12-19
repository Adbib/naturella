import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isDatabaseConfigured, prisma } from "./db.server";

const FARMER_COOKIE_NAME = "naturella_farmer_id";
const FARMER_ACCOUNT_COOKIE = "naturella_farmer_account";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AuthenticatedFarmer {
  id: string;
  phone: string;
  fullName: string;
  region: string | null;
}

let envLoaded = false;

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

function getSessionSecret(): string {
  ensureEnvLoaded();
  const explicit = process.env.SESSION_SECRET?.trim() || "";
  if (explicit) return explicit;
  const dbUrl = process.env.DATABASE_URL?.trim() || "naturella-farmer-secret";
  return crypto.createHash("sha256").update(dbUrl).digest("hex");
}

function signToken(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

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
 * Normalizes Moroccan phone numbers (e.g. 0612345678 -> +212612345678).
 */
export function normalizeMoroccanPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-().+]/g, "");
  if (/^0[5-7]\d{8}$/.test(digits)) {
    return `+212${digits.slice(1)}`;
  }
  if (/^212[5-7]\d{8}$/.test(digits)) {
    return `+${digits}`;
  }
  if (/^\d{8,15}$/.test(digits)) {
    return `+${digits}`;
  }
  return null;
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pin, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(pin, salt, 64).toString("hex");
  return safeEqual(derived, expectedHex);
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

export async function getCurrentFarmerAccount(
  request: Request
): Promise<AuthenticatedFarmer | null> {
  if (!isDatabaseConfigured()) return null;

  const cookies = parseCookies(request.headers.get("Cookie"));
  const raw = cookies[FARMER_ACCOUNT_COOKIE];
  if (!raw) return null;

  const dotIdx = raw.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const payload = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const expectedSig = signToken(payload, getSessionSecret());

  if (!safeEqual(sig, expectedSig)) return null;

  const [farmerId, expRaw] = payload.split(":");
  const expiresAt = Number(expRaw);
  if (!farmerId || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return null;
  }

  try {
    const account = await prisma.farmerAccount.findUnique({
      where: { id: farmerId },
      select: {
        id: true,
        phone: true,
        fullName: true,
        region: true,
      },
    });
    return account;
  } catch (error) {
    console.error("Failed to read FarmerAccount:", error);
    return null;
  }
}

export function createFarmerAccountCookie(
  request: Request,
  farmerId: string
): string {
  const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = `${farmerId}:${expiresAt}`;
  const sig = signToken(payload, getSessionSecret());
  const value = `${payload}.${sig}`;

  const isHttps =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https";

  return [
    `${FARMER_ACCOUNT_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=2592000",
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearFarmerAccountCookie(): string {
  return `${FARMER_ACCOUNT_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
