import { isDatabaseConfigured, prisma } from "./db.server";
import {
  resolveCanonicalRegionId,
  type OutbreakProblemCluster,
  type OutbreakSeverity,
  type RegionalOutbreakOverview,
  type RegionOutbreakSummary,
} from "./morocco-regions";
import {
  MOROCCAN_REGIONS,
  type MoroccanRegionId,
} from "./weather-irrigation.server";

export {
  resolveCanonicalRegionId,
  type OutbreakProblemCluster,
  type OutbreakSeverity,
  type RegionalOutbreakOverview,
  type RegionOutbreakSummary,
};

export interface RegionalPestAlert {
  id: string;
  region: string;
  problemName: string;
  cropName: string;
  reportCount: number;
  lastReportedAt: string;
}

export function classifyOutbreakSeverity(stats: {
  totalScans: number;
  urgentCount: number;
  attentionCount: number;
  needsAgronomistCount: number;
}): OutbreakSeverity {
  if (stats.totalScans === 0) return "none";
  if (stats.urgentCount >= 2 || stats.needsAgronomistCount >= 3) return "high";
  if (stats.urgentCount >= 1 || stats.attentionCount >= 2 || stats.needsAgronomistCount >= 1) {
    return "medium";
  }
  return "low";
}

export interface OutbreakAggregationInputRow {
  id: string;
  region: string | null;
  plantName: string;
  cropType: string | null;
  healthStatus: string;
  needsAgronomist: boolean;
  reviewStatus: string;
  possibleProblems: Array<{
    name: string;
    category: string;
    likelihood: string;
  }>;
  createdAt: Date;
}

/**
 * Pure aggregation function (unit-testable without MongoDB) computing per-region
 * outbreak summaries and ranked problem clusters.
 */
export function aggregateOutbreakOverview(params: {
  rows: OutbreakAggregationInputRow[];
  farmerCountsByRegion?: Partial<Record<MoroccanRegionId, number>>;
  pushCountsByRegion?: Partial<Record<MoroccanRegionId, number>>;
  windowDays?: number;
}): RegionalOutbreakOverview {
  const windowDays = params.windowDays ?? 30;
  const regionMap = new Map<
    MoroccanRegionId,
    {
      regionId: MoroccanRegionId;
      latitude: number;
      longitude: number;
      totalScans: number;
      urgentCount: number;
      attentionCount: number;
      healthyCount: number;
      needsAgronomistCount: number;
      pendingReviewCount: number;
      crops: Map<string, number>;
      problems: Map<
        string,
        {
          key: string;
          regionId: MoroccanRegionId;
          problemName: string;
          category: string;
          cropName: string;
          reportCount: number;
          urgentCount: number;
          lastReportedAt: Date;
        }
      >;
      lastScanAt: Date | null;
    }
  >();

  for (const r of MOROCCAN_REGIONS) {
    regionMap.set(r.id, {
      regionId: r.id,
      latitude: r.latitude,
      longitude: r.longitude,
      totalScans: 0,
      urgentCount: 0,
      attentionCount: 0,
      healthyCount: 0,
      needsAgronomistCount: 0,
      pendingReviewCount: 0,
      crops: new Map(),
      problems: new Map(),
      lastScanAt: null,
    });
  }

  for (const row of params.rows) {
    const regionId = resolveCanonicalRegionId(row.region);
    const bucket = regionMap.get(regionId);
    if (!bucket) continue;

    bucket.totalScans += 1;
    const isUrgent = row.healthStatus === "urgent";
    if (isUrgent) bucket.urgentCount += 1;
    else if (row.healthStatus === "attention") bucket.attentionCount += 1;
    else if (row.healthStatus === "healthy") bucket.healthyCount += 1;

    if (row.needsAgronomist) bucket.needsAgronomistCount += 1;
    if (row.reviewStatus === "pending") bucket.pendingReviewCount += 1;
    if (!bucket.lastScanAt || row.createdAt > bucket.lastScanAt) {
      bucket.lastScanAt = row.createdAt;
    }

    const cropLabel = (row.cropType || row.plantName || "").trim();
    if (cropLabel) {
      bucket.crops.set(cropLabel, (bucket.crops.get(cropLabel) ?? 0) + 1);
    }

    const topProblem = row.possibleProblems[0];
    if (topProblem?.name?.trim()) {
      const pName = topProblem.name.trim();
      const key = `${regionId}::${pName.toLowerCase()}`;
      const existing = bucket.problems.get(key);
      if (existing) {
        existing.reportCount += 1;
        if (isUrgent || row.needsAgronomist) existing.urgentCount += 1;
        if (row.createdAt > existing.lastReportedAt) {
          existing.lastReportedAt = row.createdAt;
        }
      } else {
        bucket.problems.set(key, {
          key,
          regionId,
          problemName: pName,
          category: topProblem.category || "other",
          cropName: cropLabel || row.plantName,
          reportCount: 1,
          urgentCount: isUrgent || row.needsAgronomist ? 1 : 0,
          lastReportedAt: row.createdAt,
        });
      }
    }
  }

  const allClusters: OutbreakProblemCluster[] = [];
  const regions: RegionOutbreakSummary[] = Array.from(regionMap.values()).map(
    (b) => {
      const sortedProblems = Array.from(b.problems.values())
        .sort((a, bItem) => {
          if (bItem.urgentCount !== a.urgentCount) {
            return bItem.urgentCount - a.urgentCount;
          }
          return bItem.reportCount - a.reportCount;
        })
        .map((p) => ({
          key: p.key,
          regionId: p.regionId,
          problemName: p.problemName,
          category: p.category,
          cropName: p.cropName,
          reportCount: p.reportCount,
          urgentCount: p.urgentCount,
          lastReportedAt: p.lastReportedAt.toISOString(),
        }));

      allClusters.push(...sortedProblems);

      const topCrops = Array.from(b.crops.entries())
        .sort((a, c) => c[1] - a[1])
        .slice(0, 4)
        .map(([name]) => name);

      return {
        regionId: b.regionId,
        latitude: b.latitude,
        longitude: b.longitude,
        totalScans: b.totalScans,
        urgentCount: b.urgentCount,
        attentionCount: b.attentionCount,
        healthyCount: b.healthyCount,
        needsAgronomistCount: b.needsAgronomistCount,
        pendingReviewCount: b.pendingReviewCount,
        severity: classifyOutbreakSeverity({
          totalScans: b.totalScans,
          urgentCount: b.urgentCount,
          attentionCount: b.attentionCount,
          needsAgronomistCount: b.needsAgronomistCount,
        }),
        farmerReachCount: params.farmerCountsByRegion?.[b.regionId] ?? 0,
        pushReachCount: params.pushCountsByRegion?.[b.regionId] ?? 0,
        crops: topCrops,
        topProblems: sortedProblems.slice(0, 5),
        lastScanAt: b.lastScanAt ? b.lastScanAt.toISOString() : null,
      };
    }
  );

  allClusters.sort((a, b) => {
    if (b.urgentCount !== a.urgentCount) return b.urgentCount - a.urgentCount;
    return b.reportCount - a.reportCount;
  });

  return {
    windowDays,
    generatedAt: new Date().toISOString(),
    regions,
    clusters: allClusters.slice(0, 12),
  };
}

/**
 * Loads regional outbreak overview from MongoDB for the /admin outbreak map.
 */
export async function getRegionalOutbreakOverview(
  windowDays = 30
): Promise<RegionalOutbreakOverview> {
  if (!isDatabaseConfigured()) {
    return aggregateOutbreakOverview({ rows: [], windowDays });
  }

  const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
  try {
    const [scanRows, farmers, pushSubs] = await Promise.all([
      prisma.plantDiagnosis.findMany({
        where: {
          createdAt: { gte: since },
          isPlant: true,
        },
        orderBy: { createdAt: "desc" },
        take: 300,
        select: {
          id: true,
          region: true,
          plantName: true,
          cropType: true,
          healthStatus: true,
          needsAgronomist: true,
          reviewStatus: true,
          possibleProblems: true,
          createdAt: true,
        },
      }),
      prisma.farmerAccount.findMany({
        select: { region: true },
      }),
      prisma.pushSubscription.findMany({
        select: { region: true },
      }),
    ]);

    const farmerCountsByRegion: Partial<Record<MoroccanRegionId, number>> = {};
    for (const f of farmers) {
      if (!f.region) continue;
      const rid = resolveCanonicalRegionId(f.region);
      farmerCountsByRegion[rid] = (farmerCountsByRegion[rid] ?? 0) + 1;
    }

    const pushCountsByRegion: Partial<Record<MoroccanRegionId, number>> = {};
    for (const s of pushSubs) {
      if (!s.region) continue;
      const rid = resolveCanonicalRegionId(s.region);
      pushCountsByRegion[rid] = (pushCountsByRegion[rid] ?? 0) + 1;
    }

    return aggregateOutbreakOverview({
      rows: scanRows,
      farmerCountsByRegion,
      pushCountsByRegion,
      windowDays,
    });
  } catch (error) {
    console.error("Failed to load regional outbreak overview:", error);
    return aggregateOutbreakOverview({ rows: [], windowDays });
  }
}

/**
 * Aggregates recent urgent/expert-flagged scans in MongoDB to surface
 * regional pest and disease early warnings for Moroccan farmers.
 */
export async function getRegionalPestAlerts(
  regionFilter?: string | null
): Promise<RegionalPestAlert[]> {
  if (!isDatabaseConfigured()) return [];

  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  try {
    const rows = await prisma.plantDiagnosis.findMany({
      where: {
        createdAt: { gte: since },
        isPlant: true,
        OR: [{ healthStatus: "urgent" }, { needsAgronomist: true }],
      },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        region: true,
        plantName: true,
        cropType: true,
        possibleProblems: true,
        createdAt: true,
      },
    });

    const buckets = new Map<
      string,
      {
        id: string;
        region: string;
        problemName: string;
        cropName: string;
        count: number;
        lastReportedAt: Date;
      }
    >();

    for (const row of rows) {
      const region = row.region?.trim() || "Morocco";
      if (
        regionFilter &&
        row.region &&
        row.region.toLowerCase() !== regionFilter.toLowerCase()
      ) {
        continue;
      }

      const topProblem = row.possibleProblems[0]?.name?.trim();
      if (!topProblem) continue;

      const cropName = row.cropType?.trim() || row.plantName;
      const key = `${region.toLowerCase()}::${topProblem.toLowerCase()}`;
      const existing = buckets.get(key);

      if (existing) {
        existing.count += 1;
        if (row.createdAt > existing.lastReportedAt) {
          existing.lastReportedAt = row.createdAt;
        }
      } else {
        buckets.set(key, {
          id: row.id,
          region,
          problemName: topProblem,
          cropName,
          count: 1,
          lastReportedAt: row.createdAt,
        });
      }
    }

    return Array.from(buckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)
      .map((item) => ({
        id: item.id,
        region: item.region,
        problemName: item.problemName,
        cropName: item.cropName,
        reportCount: item.count,
        lastReportedAt: item.lastReportedAt.toISOString(),
      }));
  } catch (error) {
    console.error("Failed to compute regional pest alerts:", error);
    return [];
  }
}
