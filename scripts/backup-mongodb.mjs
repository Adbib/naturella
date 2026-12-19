import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

if (!process.env.DATABASE_URL?.trim()) {
  console.error("Missing DATABASE_URL in environment.");
  process.exit(1);
}

const prisma = new PrismaClient();

async function runBackup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.resolve(process.cwd(), "backups", timestamp);
  fs.mkdirSync(outDir, { recursive: true });

  const [
    users,
    farmers,
    parcels,
    activities,
    diagnoses,
    inquiries,
    pushSubscriptions,
  ] = await Promise.all([
    prisma.user.findMany(),
    prisma.farmerAccount.findMany(),
    prisma.farmParcel.findMany(),
    prisma.parcelActivity.findMany(),
    prisma.plantDiagnosis.findMany(),
    prisma.contactInquiry.findMany(),
    prisma.pushSubscription.findMany(),
  ]);

  const collections = {
    users,
    farmers,
    parcels,
    activities,
    diagnoses,
    inquiries,
    pushSubscriptions,
  };

  for (const [name, rows] of Object.entries(collections)) {
    fs.writeFileSync(
      path.join(outDir, `${name}.json`),
      JSON.stringify(rows, null, 2),
      "utf8"
    );
  }

  console.log(`Backup written to ${outDir}`);
  for (const [name, rows] of Object.entries(collections)) {
    console.log(`- ${name}: ${rows.length} records`);
  }
}

runBackup()
  .catch((error) => {
    console.error("Backup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
