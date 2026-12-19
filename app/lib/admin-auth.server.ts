import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isDatabaseConfigured, prisma } from "./db.server";

const STAFF_COOKIE_NAME = "naturella_staff_session";

export const ALL_PERMISSIONS = [
  "scans:read",
  "scans:review",
  "inquiries:read",
  "inquiries:manage",
  "users:manage",
] as const;

export type StaffPermission = (typeof ALL_PERMISSIONS)[number];
export type StaffRole = "admin" | "agronomist" | "staff";

export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, StaffPermission[]> = {
  admin: [...ALL_PERMISSIONS],
  agronomist: ["scans:read", "scans:review", "inquiries:read"],
  staff: ["scans:read", "inquiries:read", "inquiries:manage"],
};

export interface AuthenticatedStaffUser {
  id: string;
  fullName: string;
  email: string;
  role: StaffRole;
  permissions: StaffPermission[];
  isActive: boolean;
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
  const explicit =
    process.env.SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSCODE?.trim() ||
    "";
  if (explicit) return explicit;

  const dbUrl = process.env.DATABASE_URL?.trim() || "naturella-dev-secret";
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

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return safeEqual(derived, expectedHex);
}

export function normalizeRole(raw: string): StaffRole {
  if (raw === "admin" || raw === "agronomist" || raw === "staff") {
    return raw;
  }
  return "staff";
}

export function normalizePermissions(raw: string[]): StaffPermission[] {
  const valid = new Set<string>(ALL_PERMISSIONS);
  return Array.from(new Set(raw.filter((p) => valid.has(p)))) as StaffPermission[];
}

export function hasPermission(
  user: AuthenticatedStaffUser | null | undefined,
  permission: StaffPermission
): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === "admin") return true;
  return user.permissions.includes(permission);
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

export async function getCurrentStaffUser(
  request: Request
): Promise<AuthenticatedStaffUser | null> {
  if (!isDatabaseConfigured()) return null;

  const cookies = parseCookies(request.headers.get("Cookie"));
  const raw = cookies[STAFF_COOKIE_NAME];
  if (!raw) return null;

  const dotIdx = raw.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const payload = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const secret = getSessionSecret();
  const expectedSig = signToken(payload, secret);

  if (!safeEqual(sig, expectedSig)) return null;

  const [userId, expRaw] = payload.split(":");
  const expiresAt = Number(expRaw);
  if (!userId || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        permissions: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) return null;

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: normalizeRole(user.role),
      permissions: normalizePermissions(user.permissions),
      isActive: user.isActive,
    };
  } catch (error) {
    console.error("Failed to verify staff user from MongoDB:", error);
    return null;
  }
}

export function createStaffSessionCookie(
  request: Request,
  userId: string
): string {
  const secret = getSessionSecret();
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `${userId}:${expiresAt}`;
  const sig = signToken(payload, secret);
  const value = `${payload}.${sig}`;

  const isHttps =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https";

  return [
    `${STAFF_COOKIE_NAME}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=604800",
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearStaffSessionCookie(): string {
  return `${STAFF_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
