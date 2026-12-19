import { isDatabaseConfigured, prisma } from "./db.server";

export interface RegionalPestAlert {
  id: string;
  region: string;
  problemName: string;
  cropName: string;
  reportCount: number;
  lastReportedAt: string;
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
