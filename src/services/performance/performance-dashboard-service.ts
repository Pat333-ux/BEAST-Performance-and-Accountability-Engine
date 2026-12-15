
import { database } from "../../config/database.js";

import {
  getMetricDefinition
} from "./metric-definitions.js";

import {
  generateAgencyBenchmark
} from "./benchmark-service.js";

import {
  analyzePerformanceTrend
} from "./trend-analysis-service.js";

import {
  evaluatePerformanceAlerts
} from "./performance-alert-service.js";

export interface PerformanceDashboardInput {
  startDate: Date;
  endDate: Date;
  agencyId?: string;
}

export interface DashboardMetricSummary {
  metricCode: string;
  metricName: string;
  unit: string;
  measurementCount: number;
  averageValue: number;
  minimumValue: number;
  maximumValue: number;
  latestValue: number;
  latestMeasurementDate: Date;
}

export interface PerformanceDashboardResult {
  generatedAt: string;
  reportingPeriod: {
    startDate: Date;
    endDate: Date;
  };
  scope: {
    agencyId?: string;
    agencyCount: number;
  };
  summary: {
    totalMeasurements: number;
    trackedMetrics: number;
    activeAlertCount: number;
  };
  metrics: DashboardMetricSummary[];
  benchmark: {
    metricCode: string;
    agencyCount: number;
    overallAverage: number | null;
  } | null;
  trends: {
    metricCode: string;
    direction: string;
    percentageChange: number | null;
  }[];
  alerts: {
    id: string;
    metricCode: string;
    severity: string;
    message: string;
    agencyId?: string;
  }[];
}

/**
 * Generate a consolidated performance dashboard.
 */
export async function generatePerformanceDashboard(
  input: PerformanceDashboardInput
): Promise<PerformanceDashboardResult> {
  if (
    Number.isNaN(input.startDate.getTime()) ||
    Number.isNaN(input.endDate.getTime()) ||
    input.startDate > input.endDate
  ) {
    throw new Error("Invalid dashboard reporting period.");
  }

  const measurements =
    await database.performanceMeasurement.findMany({
      where: {
        periodStart: {
          gte: input.startDate
        },
        periodEnd: {
          lte: input.endDate
        },
        ...(input.agencyId
          ? { agencyId: input.agencyId }
          : {})
      },
      orderBy: {
        createdAt: "desc"
      }
    });

  const grouped = new Map<
    string,
    {
      metricName: string;
      unit: string;
      values: number[];
      latestValue: number;
      latestMeasurementDate: Date;
    }
  >();

  for (const measurement of measurements) {
    const value = Number(measurement.value);

    if (!Number.isFinite(value)) continue;

    const existing = grouped.get(measurement.metricCode);

    if (existing) {
      existing.values.push(value);
    } else {
      grouped.set(measurement.metricCode, {
        metricName: measurement.metricName,
        unit: measurement.unit,
        values: [value],
        latestValue: value,
        latestMeasurementDate: measurement.createdAt
      });
    }
  }

  const metrics: DashboardMetricSummary[] = [];

  for (const [metricCode, group] of grouped.entries()) {
    const definition = getMetricDefinition(metricCode);

    if (!definition) continue;

    const total = group.values.reduce(
      (sum, value) => sum + value,
      0
    );

    metrics.push({
      metricCode,
      metricName: group.metricName,
      unit: group.unit,
      measurementCount: group.values.length,
      averageValue: Number(
        (total / group.values.length).toFixed(4)
      ),
      minimumValue: Math.min(...group.values),
      maximumValue: Math.max(...group.values),
      latestValue: group.latestValue,
      latestMeasurementDate: group.latestMeasurementDate
    });
  }

  const agencyIds = [
    ...new Set(
      measurements
        .map((measurement) => measurement.agencyId)
        .filter((id): id is string => id !== null)
    )
  ];

  const benchmarkMetric = metrics.find(
    (metric) =>
      metric.metricCode === "SERVICE_COMPLETION_RATE"
  );

  const benchmark = benchmarkMetric
    ? await generateAgencyBenchmark({
        metricCode: benchmarkMetric.metricCode,
        startDate: input.startDate,
        endDate: input.endDate,
        agencyIds: input.agencyId
          ? [input.agencyId]
          : undefined
      })
    : null;

  const trendMetrics = metrics.slice(0, 10);

  const trends = await Promise.all(
    trendMetrics.map(async (metric) => {
      const result = await analyzePerformanceTrend({
        metricCode: metric.metricCode,
        startDate: input.startDate,
        endDate: input.endDate,
        agencyId: input.agencyId
      });

      return {
        metricCode: result.metricCode,
        direction: result.direction,
        percentageChange: result.percentageChange
      };
    })
  );

  const alertEvaluation = await evaluatePerformanceAlerts({
    startDate: input.startDate,
    endDate: input.endDate,
    agencyId: input.agencyId
  });

  return {
    generatedAt: new Date().toISOString(),
    reportingPeriod: {
      startDate: input.startDate,
      endDate: input.endDate
    },
    scope: {
      agencyId: input.agencyId,
      agencyCount: agencyIds.length
    },
    summary: {
      totalMeasurements: measurements.length,
      trackedMetrics: metrics.length,
      activeAlertCount: alertEvaluation.alertCount
    },
    metrics,
    benchmark: benchmark
      ? {
          metricCode: benchmark.metricCode,
          agencyCount: benchmark.agencyCount,
          overallAverage: benchmark.overallAverage
        }
      : null,
    trends,
    alerts: alertEvaluation.alerts.map((alert) => ({
      id: alert.id,
      metricCode: alert.metricCode,
      severity: alert.severity,
      message: alert.message,
      agencyId: alert.agencyId
    }))
  };
}
