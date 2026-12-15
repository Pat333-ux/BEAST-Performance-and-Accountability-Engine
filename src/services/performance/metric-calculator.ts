
import type {
  MetricAggregation,
  MetricDefinition
} from "./metric-definitions.js";

export interface MetricCalculationInput {
  numerator?: number;
  denominator?: number;
  values?: number[];
  total?: number;
}

export interface MetricCalculationResult {
  metricCode: string;
  aggregation: MetricAggregation;
  value: number | null;
  numerator?: number;
  denominator?: number;
  sampleSize: number;
  unit: string;
  calculatedAt: string;
  valid: boolean;
  reason?: string;
}

function isValidNumber(value: number): boolean {
  return Number.isFinite(value);
}

function calculatePercentage(
  numerator: number,
  denominator: number
): number | null {
  if (denominator <= 0) {
    return null;
  }

  return Number(
    ((numerator / denominator) * 100).toFixed(4)
  );
}

function calculateAverage(
  values: number[]
): number | null {
  if (values.length === 0) {
    return null;
  }

  return Number(
    (
      values.reduce((sum, value) => sum + value, 0) /
      values.length
    ).toFixed(4)
  );
}

/**
 * Calculate a metric from validated operational measurements.
 */
export function calculateMetric(
  definition: MetricDefinition,
  input: MetricCalculationInput
): MetricCalculationResult {
  let value: number | null = null;
  let sampleSize = 0;

  const numerator = input.numerator;
  const denominator = input.denominator;

  if (
    numerator !== undefined &&
    !isValidNumber(numerator)
  ) {
    return invalidResult(
      definition,
      "Numerator must be a finite number."
    );
  }

  if (
    denominator !== undefined &&
    !isValidNumber(denominator)
  ) {
    return invalidResult(
      definition,
      "Denominator must be a finite number."
    );
  }

  switch (definition.aggregation) {
    case "PERCENTAGE":
      if (
        numerator === undefined ||
        denominator === undefined
      ) {
        return invalidResult(
          definition,
          "Percentage metrics require a numerator and denominator."
        );
      }

      if (
        numerator < 0 ||
        denominator < 0 ||
        numerator > denominator
      ) {
        return invalidResult(
          definition,
          "Percentage inputs must satisfy 0 <= numerator <= denominator."
        );
      }

      value = calculatePercentage(
        numerator,
        denominator
      );

      sampleSize = denominator;
      break;

    case "AVERAGE": {
      const values = input.values ?? [];

      if (
        values.length === 0 ||
        !values.every(isValidNumber)
      ) {
        return invalidResult(
          definition,
          "Average metrics require a non-empty array of finite numbers."
        );
      }

      value = calculateAverage(values);
      sampleSize = values.length;
      break;
    }

    case "SUM":
    case "COUNT":
      if (
        input.total === undefined ||
        !isValidNumber(input.total) ||
        input.total < 0
      ) {
        return invalidResult(
          definition,
          "Count and sum metrics require a non-negative finite total."
        );
      }

      value = input.total;
      sampleSize = input.total;
      break;

    case "RATE":
      if (
        numerator === undefined ||
        denominator === undefined ||
        denominator <= 0 ||
        numerator < 0
      ) {
        return invalidResult(
          definition,
          "Rate metrics require a non-negative numerator and positive denominator."
        );
      }

      value = Number(
        (numerator / denominator).toFixed(4)
      );

      sampleSize = denominator;
      break;

    default:
      return invalidResult(
        definition,
        "Unsupported metric aggregation method."
      );
  }

  if (value === null || !isValidNumber(value)) {
    return invalidResult(
      definition,
      "Metric calculation did not produce a valid result."
    );
  }

  return {
    metricCode: definition.code,
    aggregation: definition.aggregation,
    value,
    numerator,
    denominator,
    sampleSize,
    unit: definition.unit,
    calculatedAt: new Date().toISOString(),
    valid: true
  };
}

function invalidResult(
  definition: MetricDefinition,
  reason: string
): MetricCalculationResult {
  return {
    metricCode: definition.code,
    aggregation: definition.aggregation,
    value: null,
    sampleSize: 0,
    unit: definition.unit,
    calculatedAt: new Date().toISOString(),
    valid: false,
    reason
  };
}
