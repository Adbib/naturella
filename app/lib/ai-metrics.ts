export const PUBLIC_AI_LABEL = "Naturella AI";

export const AGRONOMIST_CATEGORIES = [
  "disease",
  "pest",
  "nutrient",
  "water_stress",
  "weather",
  "healthy",
  "other",
] as const;

export type AgronomistCategory = (typeof AGRONOMIST_CATEGORIES)[number];

export const AGRONOMIST_SEVERITIES = [
  "healthy",
  "attention",
  "urgent",
  "uncertain",
] as const;

export type AgronomistSeverity = (typeof AGRONOMIST_SEVERITIES)[number];

export function normalizeAgronomistCategory(
  raw?: unknown
): AgronomistCategory | null {
  const val = String(raw || "").trim().toLowerCase();
  if ((AGRONOMIST_CATEGORIES as readonly string[]).includes(val)) {
    return val as AgronomistCategory;
  }
  return null;
}

export function normalizeAgronomistSeverity(
  raw?: unknown
): AgronomistSeverity | null {
  const val = String(raw || "").trim().toLowerCase();
  if ((AGRONOMIST_SEVERITIES as readonly string[]).includes(val)) {
    return val as AgronomistSeverity;
  }
  return null;
}

export interface AiMetricScanInput {
  providerUsed: string;
  healthStatus: string;
  reviewStatus: string;
  agronomistLabel?: string | null;
  agronomistCategory?: string | null;
  agronomistSeverity?: string | null;
  aiAgreed?: boolean | null;
}

export interface ProviderAccuracyStat {
  provider: string;
  total: number;
  judged: number;
  agreed: number;
  agreementRatePct: number | null;
}

export interface AiAccuracyMetrics {
  totalScans: number;
  reviewedScans: number;
  labeledScans: number;
  judgedScans: number;
  agreedCount: number;
  disagreedCount: number;
  agreementRatePct: number | null;
  severityMismatches: number;
  byProvider: ProviderAccuracyStat[];
  byCategory: Array<{ category: string; count: number }>;
}

/**
 * Pure aggregation calculating AI vs. agronomist agreement rates,
 * provider breakdown, severity mismatches, and confirmed category counts.
 */
export function computeAiAccuracyMetrics(
  scans: AiMetricScanInput[]
): AiAccuracyMetrics {
  let reviewedScans = 0;
  let labeledScans = 0;
  let agreedCount = 0;
  let disagreedCount = 0;
  let severityMismatches = 0;

  const providerBuckets = new Map<
    string,
    { provider: string; total: number; judged: number; agreed: number }
  >();
  const categoryCounts = new Map<string, number>();

  for (const scan of scans) {
    if (scan.reviewStatus !== "pending") reviewedScans += 1;
    if (scan.agronomistLabel?.trim() || scan.agronomistCategory) {
      labeledScans += 1;
    }

    const providerKey = (scan.providerUsed || "unknown").split(" (")[0].trim() || "unknown";
    const pBucket = providerBuckets.get(providerKey) ?? {
      provider: providerKey,
      total: 0,
      judged: 0,
      agreed: 0,
    };
    pBucket.total += 1;

    if (scan.aiAgreed === true) {
      agreedCount += 1;
      pBucket.judged += 1;
      pBucket.agreed += 1;
    } else if (scan.aiAgreed === false) {
      disagreedCount += 1;
      pBucket.judged += 1;
    }

    providerBuckets.set(providerKey, pBucket);

    if (scan.agronomistCategory) {
      categoryCounts.set(
        scan.agronomistCategory,
        (categoryCounts.get(scan.agronomistCategory) ?? 0) + 1
      );
    }

    if (
      scan.agronomistSeverity &&
      scan.healthStatus &&
      scan.agronomistSeverity !== scan.healthStatus
    ) {
      severityMismatches += 1;
    }
  }

  const judgedScans = agreedCount + disagreedCount;
  const agreementRatePct =
    judgedScans > 0 ? Math.round((agreedCount / judgedScans) * 100) : null;

  const byProvider: ProviderAccuracyStat[] = Array.from(
    providerBuckets.values()
  )
    .sort((a, b) => b.total - a.total)
    .map((p) => ({
      ...p,
      agreementRatePct:
        p.judged > 0 ? Math.round((p.agreed / p.judged) * 100) : null,
    }));

  const byCategory = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }));

  return {
    totalScans: scans.length,
    reviewedScans,
    labeledScans,
    judgedScans,
    agreedCount,
    disagreedCount,
    agreementRatePct,
    severityMismatches,
    byProvider,
    byCategory,
  };
}
