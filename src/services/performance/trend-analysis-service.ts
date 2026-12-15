
import { database } from "../../config/database.js";

export type TrendDirection =
  | "IMPROVING"
  | "DECLINING"
  | "STABLE"
  | "INSUFFICIENT_DATA";

export interface TrendAnalysisInput {
  metricCode: string;
  startDate: Date;
  endDate: Date;
  agencyId?: string;
  stabilityThresholdPercent?: number;
}

export interface TrendPeriod {
  periodStart: Date;
  periodEnd: Date;
  averageValue: number;
  measurementCount: number;
}

export interface TrendAnalysisResult {
  metricCode: string;
  agencyId?: string;
  direction: TrendDirection;
  firstPeriodAverage: number | null;
  latestPeriodAverage: number | null;
  percentageChange: number | null;
  periodCount: number;
  periods: TrendPeriod[];
  interpretation: string;
  generatedAt: string;
}

export async function analyzePerformanceTrend(
  input: TrendAnalysisInput
): Promise<TrendAnalysisResult> {
  if (
    !input.metricCode.trim() ||
    Number.isNaN(input.startDate.getTime()) ||
    Number.isNaN(input.endDate.getTime()) ||
    input.startDate > input.endDate
  ) {
    throw new Error("Invalid trend analysis request.");
  }

  const stabilityThreshold =
    input.stabilityThresholdPercent ?? 2;

  if (
    !Number.isFinite(stabilityThreshold) ||
    stabilityThreshold < 0 ||
    stabilityThreshold > 100
  ) {
    throw new Error("Stability threshold must be between 0 and 100.");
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
        agencyId: input.agencyId
      },
      orderBy: {
        periodStart: "asc"
      }
    });

  const grouped = new Map<
    string,
    {
      periodStart: Date;
      periodEnd: Date;
      values: number[];
    }
  >();

  for (const measurement of measurements) {
    const value = Number(measurement.value);

    if (!Number.isFinite(value)) continue;

    const key = [
      measurement.periodStart.toISOString(),
      measurement.periodEnd.toISOString()
    ].join("|");

    const existing = grouped.get(key);

    if (existing) {
      existing.values.push(value);
    } else {
      grouped.set(key, {
        periodStart: measurement.periodStart,
        periodEnd: measurement.periodEnd,
        values: [value]
      });
    }
  }

  const periods: TrendPeriod[] = Array.from(grouped.values())
    .map((period) => ({
      periodStart: period.periodStart,
      periodEnd: period.periodEnd,
      averageValue: Number(
        (
          period.values.reduce((sum, value) => sum + value, 0) /
          period.values.length
        ).toFixed(4)
      ),
      measurementCount: period.values.length
    }))
    .sort(
      (a, b) =>
        a.periodStart.getTime() - b.periodStart.getTime()
    );

  if (periods.length < 2) {
    return {
      metricCode: input.metricCode,
      agencyId: input.agencyId,
      direction: "INSUFFICIENT_DATA",
      firstPeriodAverage: periods[0]?.averageValue ?? null,
      latestPeriodAverage: periods[0]?.averageValue ?? null,
      percentageChange: null,
      periodCount: periods.length,
      periods,
      interpretation:
        "At least two comparable reporting periods are required to identify a trend.",
      generatedAt: new Date().toISOString()
    };
  }

  const firstAverage = periods[0].averageValue;
  const latestAverage =
    periods[periods.length - 1].averageValue;

  let percentageChange: number | null = null;

  if (firstAverage !== 0) {
    percentageChange = Number(
      (
        ((latestAverage - firstAverage) /
          Math.abs(firstAverage)) *
        100
      ).toFixed(4)
    );
  }

  let direction: TrendDirection = "STABLE";

  if (percentageChange === null) {
    direction = "INSUFFICIENT_DATA";
  } else if (
    Math.abs(percentageChange) > stabilityThreshold
  ) {
    direction =
      percentageChange > 0
        ? "IMPROVING"
        : "DECLINING";
  }

  const interpretation =
    direction === "IMPROVING"
      ? "The measured value increased across the selected reporting periods. Confirm that higher values represent better performance for this metric."
      : direction === "DECLINING"
        ? "The measured value decreased across the selected reporting periods. Review the metric definition and operational context before drawing conclusions."
        : direction === "STABLE"
          ? "The measured value remained within the configured stability threshold."
          : "There is insufficient comparable data to determine a reliable direction.";

  return {
    metricCode: input.metricCode,
    agencyId: input.agencyId,
    direction,
    firstPeriodAverage: firstAverage,
    latestPeriodAverage: latestAverage,
    percentageChange,
    periodCount: periods.length,
    periods,
    interpretation,
    generatedAt: new Date().toISOString()
  };
}
