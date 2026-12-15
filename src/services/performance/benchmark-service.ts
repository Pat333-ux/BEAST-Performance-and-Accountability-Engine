
import { database } from "../../config/database.js";

export interface BenchmarkInput {
  metricCode: string;
  startDate: Date;
  endDate: Date;
  agencyIds?: string[];
  minimumSampleSize?: number;
}

export interface AgencyBenchmark {
  agencyId: string;
  agencyName: string;
  metricCode: string;
  measurementCount: number;
  averageValue: number;
  minimumValue: number;
  maximumValue: number;
  latestMeasurement: Date;
}

export interface BenchmarkResult {
  metricCode: string;
  reportingPeriod: {
    startDate: Date;
    endDate: Date;
  };
  agencyCount: number;
  overallAverage: number | null;
  agencies: AgencyBenchmark[];
  generatedAt: string;
}

/**
 * Compare compatible performance measurements across agencies.
 *
 * This initial implementation uses the arithmetic mean of stored
 * measurements. It does not calculate a weighted system-wide rate.
 */
export async function generateAgencyBenchmark(
  input: BenchmarkInput
): Promise<BenchmarkResult> {
  if (
    !input.metricCode.trim() ||
    Number.isNaN(input.startDate.getTime()) ||
    Number.isNaN(input.endDate.getTime()) ||
    input.startDate > input.endDate
  ) {
    throw new Error("Invalid benchmark request.");
  }

  const minimumSampleSize = input.minimumSampleSize ?? 1;

  if (
    !Number.isInteger(minimumSampleSize) ||
    minimumSampleSize < 1
  ) {
    throw new Error("Minimum sample size must be a positive integer.");
  }

  const measurements =
    await database.performanceMeasurement.findMany({
      where: {
        metricCode: input.metricCode,
        periodStart: {
          gte: input.startDate
        },
        periodEnd: {
          lte: input.endDate
        },
        agencyId: input.agencyIds
          ? { in: input.agencyIds }
          : { not: null }
      },
      include: {
        agency: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        periodStart: "asc"
      }
    });

  const grouped = new Map<
    string,
    {
      agencyName: string;
      values: number[];
      latestMeasurement: Date;
    }
  >();

  for (const measurement of measurements) {
    if (!measurement.agency) continue;

    const value = Number(measurement.value);

    if (!Number.isFinite(value)) continue;

    const existing = grouped.get(measurement.agencyId!);

    if (existing) {
      existing.values.push(value);

      if (
        measurement.createdAt >
        existing.latestMeasurement
      ) {
        existing.latestMeasurement = measurement.createdAt;
      }
    } else {
      grouped.set(measurement.agencyId!, {
        agencyName: measurement.agency.name,
        values: [value],
        latestMeasurement: measurement.createdAt
      });
    }
  }

  const agencies: AgencyBenchmark[] = [];

  for (const [agencyId, group] of grouped.entries()) {
    if (group.values.length < minimumSampleSize) {
      continue;
    }

    const total = group.values.reduce(
      (sum, value) => sum + value,
      0
    );

    agencies.push({
      agencyId,
      agencyName: group.agencyName,
      metricCode: input.metricCode,
      measurementCount: group.values.length,
      averageValue: Number(
        (total / group.values.length).toFixed(4)
      ),
      minimumValue: Math.min(...group.values),
      maximumValue: Math.max(...group.values),
      latestMeasurement: group.latestMeasurement
    });
  }

  const allValues = agencies.flatMap((agency) =>
    Array(agency.measurementCount).fill(agency.averageValue)
  );

  const overallAverage =
    allValues.length > 0
      ? Number(
          (
            allValues.reduce((sum, value) => sum + value, 0) /
            allValues.length
          ).toFixed(4)
        )
      : null;

  return {
    metricCode: input.metricCode,
    reportingPeriod: {
      startDate: input.startDate,
      endDate: input.endDate
    },
    agencyCount: agencies.length,
    overallAverage,
    agencies,
    generatedAt: new Date().toISOString()
  };
}
