
import { database } from "../../config/database.js";

import {
  getMetricDefinition
} from "./metric-definitions.js";

import {
  calculateMetric,
  type MetricCalculationInput,
  type MetricCalculationResult
} from "./metric-calculator.js";

export interface RecordPerformanceInput {
  metricCode: string;
  calculation: MetricCalculationInput;
  periodStart: Date;
  periodEnd: Date;
  agencyId?: string;
  programId?: string;
  source?: string;
}

export interface PerformanceMeasurementResult {
  id: string;
  metricCode: string;
  metricName: string;
  value: number;
  unit: string;
  periodStart: Date;
  periodEnd: Date;
  calculatedAt: Date;
}

/**
 * Calculate and persist a performance measurement.
 */
export async function recordPerformanceMeasurement(
  input: RecordPerformanceInput
): Promise<{
  calculation: MetricCalculationResult;
  measurement: PerformanceMeasurementResult;
}> {
  const definition = getMetricDefinition(input.metricCode);

  if (!definition) {
    throw new Error(
      `Unsupported performance metric: ${input.metricCode}`
    );
  }

  if (
    Number.isNaN(input.periodStart.getTime()) ||
    Number.isNaN(input.periodEnd.getTime()) ||
    input.periodStart > input.periodEnd
  ) {
    throw new Error("Invalid performance reporting period.");
  }

  const calculation = calculateMetric(
    definition,
    input.calculation
  );

  if (!calculation.valid || calculation.value === null) {
    throw new Error(
      calculation.reason ?? "Performance calculation failed."
    );
  }

  if (input.agencyId) {
    const agency = await database.agency.findUnique({
      where: { id: input.agencyId },
      select: { id: true }
    });

    if (!agency) {
      throw new Error("The specified agency does not exist.");
    }
  }

  if (input.programId) {
    const program = await database.serviceProgram.findUnique({
      where: { id: input.programId },
      select: { id: true }
    });

    if (!program) {
      throw new Error("The specified service program does not exist.");
    }
  }

  const measurement = await database.performanceMeasurement.create({
    data: {
      metricCode: definition.code,
      metricName: definition.name,
      definition: definition.description,
      value: calculation.value,
      numerator: calculation.numerator,
      denominator: calculation.denominator,
      unit: definition.unit,
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      agencyId: input.agencyId,
      programId: input.programId,
      source: input.source
    }
  });

  return {
    calculation,
    measurement: {
      id: measurement.id,
      metricCode: measurement.metricCode,
      metricName: measurement.metricName,
      value: Number(measurement.value),
      unit: measurement.unit,
      periodStart: measurement.periodStart,
      periodEnd: measurement.periodEnd,
      calculatedAt: measurement.createdAt
    }
  };
}

/**
 * Retrieve performance measurements for a reporting period.
 */
export async function getPerformanceMeasurements(input: {
  startDate: Date;
  endDate: Date;
  agencyId?: string;
  programId?: string;
  metricCode?: string;
}) {
  if (
    Number.isNaN(input.startDate.getTime()) ||
    Number.isNaN(input.endDate.getTime()) ||
    input.startDate > input.endDate
  ) {
    throw new Error("Invalid performance reporting period.");
  }

  return database.performanceMeasurement.findMany({
    where: {
      periodStart: {
        gte: input.startDate
      },
      periodEnd: {
        lte: input.endDate
      },
      agencyId: input.agencyId,
      programId: input.programId,
      metricCode: input.metricCode
    },
    orderBy: [
      { periodStart: "desc" },
      { createdAt: "desc" }
    ]
  });
}
