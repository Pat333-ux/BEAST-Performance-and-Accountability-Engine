
import { z } from "zod";

import { METRIC_DEFINITIONS } from "../services/performance/metric-definitions.js";

const metricCodes = METRIC_DEFINITIONS.map(
  (definition) => definition.code
) as [string, ...string[]];

const isoDateTime = z.string().datetime({
  offset: true,
  message: "A valid ISO 8601 date with timezone is required."
});

const identifier = z.string()
  .trim()
  .min(1)
  .max(255);

const paginationSchema = z.object({
  page: z.coerce.number()
    .int()
    .min(1)
    .default(1),

  pageSize: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(25)
});

const dateRangeSchema = z.object({
  startDate: isoDateTime,
  endDate: isoDateTime
}).superRefine((data, context) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);

  if (start > end) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["endDate"],
      message: "End date must not precede start date."
    });
  }

  const maximumRangeMs =
    10 * 365 * 24 * 60 * 60 * 1000;

  if (end.getTime() - start.getTime() > maximumRangeMs) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["endDate"],
      message: "Reporting range cannot exceed ten years."
    });
  }
});

export const performanceDashboardQuerySchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    metricCode: z.enum(metricCodes).optional()
  });

export const performanceBenchmarkQuerySchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    metricCode: z.enum(metricCodes).optional()
  });

export const performanceTrendQuerySchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    metricCode: z.enum(metricCodes)
  });

export const performanceExportQuerySchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    metricCode: z.enum(metricCodes).optional(),
    ...paginationSchema.shape
  });

export const createPerformanceReportSchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    title: z.string().trim().min(3).max(150).optional(),
    includeBenchmarks: z.coerce.boolean().default(true),
    includeTrends: z.coerce.boolean().default(true),
    includeAlerts: z.coerce.boolean().default(true)
  });

export const evaluatePerformanceAlertsSchema =
  dateRangeSchema.extend({
    agencyId: identifier.optional(),
    programId: identifier.optional(),
    metricCode: z.enum(metricCodes).optional()
  });

export type PerformanceDashboardQuery = z.infer<
  typeof performanceDashboardQuerySchema
>;

export type PerformanceBenchmarkQuery = z.infer<
  typeof performanceBenchmarkQuerySchema
>;

export type PerformanceTrendQuery = z.infer<
  typeof performanceTrendQuerySchema
>;

export type PerformanceExportQuery = z.infer<
  typeof performanceExportQuerySchema
>;

export type CreatePerformanceReportInput = z.infer<
  typeof createPerformanceReportSchema
>;

export type EvaluatePerformanceAlertsInput = z.infer<
  typeof evaluatePerformanceAlertsSchema
>;
