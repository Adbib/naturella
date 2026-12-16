import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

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

ensureEnvLoaded();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Shared Prisma Client singleton for MongoDB access in server modules.
 * Reuses a single instance across Vite HMR reloads in development.
 */
export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Returns true when a non-empty DATABASE_URL is configured.
 */
export function isDatabaseConfigured(): boolean {
  ensureEnvLoaded();
  return Boolean(process.env.DATABASE_URL?.trim());
}
