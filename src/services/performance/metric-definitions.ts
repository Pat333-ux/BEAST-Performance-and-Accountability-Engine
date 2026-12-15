
export type MetricCategory =
  | "SERVICE_DELIVERY"
  | "RESIDENT_OUTCOMES"
  | "REFERRAL_COORDINATION"
  | "AGENCY_PERFORMANCE"
  | "RESOURCE_UTILIZATION"
  | "SYSTEM_RELIABILITY";

export type MetricAggregation =
  | "COUNT"
  | "AVERAGE"
  | "PERCENTAGE"
  | "SUM"
  | "RATE";

export interface MetricDefinition {
  code: string;
  name: string;
  description: string;
  category: MetricCategory;
  aggregation: MetricAggregation;
  unit: string;
  numeratorRequired: boolean;
  denominatorRequired: boolean;
  higherIsBetter: boolean | null;
}

export const PERFORMANCE_METRICS: MetricDefinition[] = [
  {
    code: "SERVICE_COMPLETION_RATE",
    name: "Service Completion Rate",
    description:
      "Percentage of eligible service requests completed during the reporting period.",
    category: "SERVICE_DELIVERY",
    aggregation: "PERCENTAGE",
    unit: "percent",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: true
  },
  {
    code: "AVERAGE_PROCESSING_TIME",
    name: "Average Processing Time",
    description:
      "Average elapsed time between receipt and completion of eligible service requests.",
    category: "SERVICE_DELIVERY",
    aggregation: "AVERAGE",
    unit: "hours",
    numeratorRequired: false,
    denominatorRequired: false,
    higherIsBetter: false
  },
  {
    code: "OVERDUE_REQUEST_RATE",
    name: "Overdue Service Request Rate",
    description:
      "Percentage of eligible requests that remain incomplete after their recorded due date.",
    category: "SERVICE_DELIVERY",
    aggregation: "PERCENTAGE",
    unit: "percent",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: false
  },
  {
    code: "REFERRAL_SUCCESS_RATE",
    name: "Referral Success Rate",
    description:
      "Percentage of eligible referrals that reach a documented completed state.",
    category: "REFERRAL_COORDINATION",
    aggregation: "PERCENTAGE",
    unit: "percent",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: true
  },
  {
    code: "OUTCOME_VERIFICATION_RATE",
    name: "Outcome Verification Rate",
    description:
      "Percentage of recorded service outcomes that have completed verification.",
    category: "RESIDENT_OUTCOMES",
    aggregation: "PERCENTAGE",
    unit: "percent",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: true
  },
  {
    code: "RESOURCE_COST_PER_COMPLETION",
    name: "Resource Cost per Completion",
    description:
      "Recorded resource expenditure divided by eligible completed service requests.",
    category: "RESOURCE_UTILIZATION",
    aggregation: "RATE",
    unit: "USD per completion",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: false
  },
  {
    code: "AGENCY_ACTIVE_CASELOAD",
    name: "Agency Active Caseload",
    description:
      "Number of eligible service requests currently assigned to an agency and not in a terminal state.",
    category: "AGENCY_PERFORMANCE",
    aggregation: "COUNT",
    unit: "requests",
    numeratorRequired: false,
    denominatorRequired: false,
    higherIsBetter: null
  },
  {
    code: "SYSTEM_ERROR_RATE",
    name: "System Error Rate",
    description:
      "Percentage of eligible API requests that result in recorded server errors.",
    category: "SYSTEM_RELIABILITY",
    aggregation: "PERCENTAGE",
    unit: "percent",
    numeratorRequired: true,
    denominatorRequired: true,
    higherIsBetter: false
  }
];

/**
 * Retrieve a metric definition by its unique code.
 */
export function getMetricDefinition(
  code: string
): MetricDefinition | undefined {
  return PERFORMANCE_METRICS.find(
    (metric) => metric.code === code
  );
}

/**
 * Retrieve all metrics within a category.
 */
export function getMetricsByCategory(
  category: MetricCategory
): MetricDefinition[] {
  return PERFORMANCE_METRICS.filter(
    (metric) => metric.category === category
  );
}

/**
 * Verify that a metric definition exists.
 */
export function isSupportedMetric(
  code: string
): boolean {
  return PERFORMANCE_METRICS.some(
    (metric) => metric.code === code
  );
}
