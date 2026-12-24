import { getCurrentStaffUser, hasPermission } from "../lib/admin-auth.server";
import {
  buildLabeledDatasetRow,
  formatDatasetCsv,
  formatDatasetJson,
  formatDatasetJsonl,
  normalizeExportFormat,
  normalizeExportStatusFilter,
} from "../lib/dataset-export.server";
import { isDatabaseConfigured, prisma } from "../lib/db.server";
import type { Route } from "./+types/api.admin-export";

const MAX_EXPORT_ROWS = 2000;

export async function loader({ request }: Route.LoaderArgs) {
  if (!isDatabaseConfigured()) {
    return new Response("Database not configured", { status: 503 });
  }

  const currentUser = await getCurrentStaffUser(request);
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!hasPermission(currentUser, "scans:read")) {
    return new Response("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const format = normalizeExportFormat(url.searchParams.get("format"));
  const statusFilter = normalizeExportStatusFilter(
    url.searchParams.get("status")
  );
  const includeImages = url.searchParams.get("includeImages") === "1";

  const where =
    statusFilter === "labeled"
      ? { reviewStatus: { in: ["reviewed", "resolved"] } }
      : statusFilter === "resolved"
        ? { reviewStatus: "resolved" }
        : statusFilter === "pending"
          ? { reviewStatus: "pending" }
          : undefined;

  const dbRows = await prisma.plantDiagnosis.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: MAX_EXPORT_ROWS,
    select: {
      id: true,
      createdAt: true,
      lang: true,
      cropType: true,
      plantPart: true,
      region: true,
      farmerNote: true,
      isPlant: true,
      imageQuality: true,
      plantName: true,
      healthStatus: true,
      confidence: true,
      summary: true,
      darijaSummary: true,
      possibleProblems: true,
      immediateSteps: true,
      preventionTips: true,
      safetyWarning: true,
      needsAgronomist: true,
      providerUsed: true,
      thumbnailDataUrl: true,
      imageDataUrl: includeImages,
      followUps: true,
      reviewStatus: true,
      agronomistNote: true,
      agronomistLabel: true,
      agronomistCategory: true,
      agronomistSeverity: true,
      aiAgreed: true,
      reviewedBy: true,
      reviewedAt: true,
    },
  });

  const rows = dbRows.map((row) =>
    buildLabeledDatasetRow(
      {
        ...row,
        imageDataUrl: includeImages ? row.imageDataUrl : null,
      },
      { includeImages }
    )
  );

  const dateStamp = new Date().toISOString().slice(0, 10);
  const baseFilename = `naturella-dataset-${statusFilter}-${dateStamp}`;

  let body: string;
  let contentType: string;
  let ext: string;

  if (format === "json") {
    body = formatDatasetJson(rows, { statusFilter, includeImages });
    contentType = "application/json; charset=utf-8";
    ext = "json";
  } else if (format === "jsonl") {
    body = formatDatasetJsonl(rows);
    contentType = "application/x-ndjson; charset=utf-8";
    ext = "jsonl";
  } else {
    body = formatDatasetCsv(rows, { includeImages });
    contentType = "text/csv; charset=utf-8";
    ext = "csv";
  }

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${baseFilename}.${ext}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Export-Count": String(rows.length),
    },
  });
}
