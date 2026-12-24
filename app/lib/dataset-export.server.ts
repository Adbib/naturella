export type DatasetExportFormat = "csv" | "json" | "jsonl";
export type DatasetExportStatusFilter = "labeled" | "resolved" | "pending" | "all";

export interface RawDiagnosisExportInput {
  id: string;
  createdAt: Date;
  lang: string;
  cropType: string | null;
  plantPart: string | null;
  region: string | null;
  farmerNote: string | null;
  isPlant: boolean;
  imageQuality: string;
  plantName: string;
  healthStatus: string;
  confidence: string;
  summary: string;
  darijaSummary: string | null;
  possibleProblems: Array<{
    name: string;
    category: string;
    likelihood: string;
    explanation?: string;
  }>;
  immediateSteps: string[];
  preventionTips: string[];
  safetyWarning: string;
  needsAgronomist: boolean;
  providerUsed: string;
  thumbnailDataUrl: string | null;
  imageDataUrl: string | null;
  followUps: Array<{
    question: string;
    answer: string;
    createdAt: Date;
  }>;
  reviewStatus: string;
  agronomistNote: string | null;
  agronomistLabel?: string | null;
  agronomistCategory?: string | null;
  agronomistSeverity?: string | null;
  aiAgreed?: boolean | null;
  reviewedBy: string | null;
  reviewedAt: Date | null;
}

export interface LabeledDatasetRow {
  id: string;
  createdAt: string;
  lang: string;
  region: string;
  cropType: string;
  plantPart: string;
  isPlant: boolean;
  imageQuality: string;
  plantName: string;
  healthStatus: string;
  confidence: string;
  needsAgronomist: boolean;
  providerUsed: string;
  farmerNote: string;
  summary: string;
  darijaSummary: string;
  possibleProblems: Array<{
    name: string;
    category: string;
    likelihood: string;
  }>;
  immediateSteps: string[];
  preventionTips: string[];
  safetyWarning: string;
  followUpsCount: number;
  followUps: Array<{
    question: string;
    answer: string;
    createdAt: string;
  }>;
  reviewStatus: string;
  agronomistNote: string;
  agronomistLabel: string;
  agronomistCategory: string;
  agronomistSeverity: string;
  aiAgreed: boolean | null;
  reviewedBy: string;
  reviewedAt: string;
  hasImage: boolean;
  imageDataUrl?: string;
}

export function normalizeExportFormat(raw: string | null): DatasetExportFormat {
  const value = (raw || "").trim().toLowerCase();
  if (value === "json" || value === "jsonl") return value;
  return "csv";
}

export function normalizeExportStatusFilter(
  raw: string | null
): DatasetExportStatusFilter {
  const value = (raw || "").trim().toLowerCase();
  if (value === "resolved" || value === "pending" || value === "all") {
    return value;
  }
  return "labeled";
}

/**
 * Strips farmer PII (phone, IP, deviceToken, farmerId) and normalizes a
 * PlantDiagnosis record into a clean ML/fine-tuning labeled row.
 */
export function buildLabeledDatasetRow(
  row: RawDiagnosisExportInput,
  options: { includeImages?: boolean } = {}
): LabeledDatasetRow {
  const imageData = row.imageDataUrl ?? row.thumbnailDataUrl;
  const result: LabeledDatasetRow = {
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    lang: row.lang,
    region: row.region ?? "",
    cropType: row.cropType ?? "",
    plantPart: row.plantPart ?? "",
    isPlant: row.isPlant,
    imageQuality: row.imageQuality,
    plantName: row.plantName,
    healthStatus: row.healthStatus,
    confidence: row.confidence,
    needsAgronomist: row.needsAgronomist,
    providerUsed: row.providerUsed,
    farmerNote: row.farmerNote ?? "",
    summary: row.summary,
    darijaSummary: row.darijaSummary ?? "",
    possibleProblems: (row.possibleProblems ?? []).map((p) => ({
      name: p.name,
      category: p.category,
      likelihood: p.likelihood,
    })),
    immediateSteps: row.immediateSteps ?? [],
    preventionTips: row.preventionTips ?? [],
    safetyWarning: row.safetyWarning,
    followUpsCount: (row.followUps ?? []).length,
    followUps: (row.followUps ?? []).map((f) => ({
      question: f.question,
      answer: f.answer,
      createdAt:
        f.createdAt instanceof Date
          ? f.createdAt.toISOString()
          : String(f.createdAt),
    })),
    reviewStatus: row.reviewStatus,
    agronomistNote: row.agronomistNote ?? "",
    agronomistLabel: row.agronomistLabel ?? "",
    agronomistCategory: row.agronomistCategory ?? "",
    agronomistSeverity: row.agronomistSeverity ?? "",
    aiAgreed: typeof row.aiAgreed === "boolean" ? row.aiAgreed : null,
    reviewedBy: row.reviewedBy ?? "",
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : "",
    hasImage: Boolean(imageData),
  };

  if (options.includeImages && imageData) {
    result.imageDataUrl = imageData;
  }

  return result;
}

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula
 * injection (=, +, -, @, tab, CR).
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatDatasetCsv(
  rows: LabeledDatasetRow[],
  options: { includeImages?: boolean } = {}
): string {
  const headers = [
    "id",
    "createdAt",
    "lang",
    "region",
    "cropType",
    "plantPart",
    "isPlant",
    "imageQuality",
    "plantName",
    "healthStatus",
    "confidence",
    "needsAgronomist",
    "providerUsed",
    "farmerNote",
    "summary",
    "darijaSummary",
    "possibleProblems",
    "immediateSteps",
    "preventionTips",
    "safetyWarning",
    "followUpsCount",
    "followUpsJson",
    "reviewStatus",
    "agronomistNote",
    "agronomistLabel",
    "agronomistCategory",
    "agronomistSeverity",
    "aiAgreed",
    "reviewedBy",
    "reviewedAt",
    "hasImage",
    ...(options.includeImages ? ["imageDataUrl"] : []),
  ];

  const lines: string[] = [headers.join(",")];

  for (const row of rows) {
    const problemsSummary = row.possibleProblems
      .map((p) => `${p.name} [${p.category}/${p.likelihood}]`)
      .join(" | ");

    const values: unknown[] = [
      row.id,
      row.createdAt,
      row.lang,
      row.region,
      row.cropType,
      row.plantPart,
      row.isPlant,
      row.imageQuality,
      row.plantName,
      row.healthStatus,
      row.confidence,
      row.needsAgronomist,
      row.providerUsed,
      row.farmerNote,
      row.summary,
      row.darijaSummary,
      problemsSummary,
      row.immediateSteps.join(" | "),
      row.preventionTips.join(" | "),
      row.safetyWarning,
      row.followUpsCount,
      row.followUps.length > 0 ? JSON.stringify(row.followUps) : "",
      row.reviewStatus,
      row.agronomistNote,
      row.agronomistLabel,
      row.agronomistCategory,
      row.agronomistSeverity,
      row.aiAgreed === null ? "" : String(row.aiAgreed),
      row.reviewedBy,
      row.reviewedAt,
      row.hasImage,
      ...(options.includeImages ? [row.imageDataUrl ?? ""] : []),
    ];

    lines.push(values.map(csvCell).join(","));
  }

  // UTF-8 BOM ensures Excel / Sheets renders Arabic & French accents accurately
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export function formatDatasetJson(
  rows: LabeledDatasetRow[],
  meta: {
    statusFilter: DatasetExportStatusFilter;
    includeImages: boolean;
    exportedAt?: string;
  }
): string {
  return JSON.stringify(
    {
      dataset: "naturella-moroccan-plant-diagnostics",
      exportedAt: meta.exportedAt ?? new Date().toISOString(),
      statusFilter: meta.statusFilter,
      includeImages: meta.includeImages,
      count: rows.length,
      records: rows,
    },
    null,
    2
  );
}

export function formatDatasetJsonl(rows: LabeledDatasetRow[]): string {
  return rows.map((r) => JSON.stringify(r)).join("\n") + (rows.length > 0 ? "\n" : "");
}
