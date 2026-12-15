
import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";

import { generatePerformanceDashboard } from "../services/performance/performance-dashboard-service.js";
import { generateAgencyBenchmark } from "../services/performance/benchmark-service.js";
import { analyzePerformanceTrend } from "../services/performance/trend-analysis-service.js";
import { evaluatePerformanceAlerts } from "../services/performance/performance-alert-service.js";
import { generatePerformanceReport } from "../services/performance/performance-report-service.js";
import { exportPerformanceMeasurements } from "../services/performance/performance-export-service.js";

import { sendSuccess } from "../utils/response.js";

export const performanceRouter = Router();

const dateRangeSchema = z.object({
  startDate: z.string().datetime({ offset: true }),
  endDate: z.string().datetime({ offset: true })
}).refine(
  (value) =>
    new Date(value.startDate) <= new Date(value.endDate),
  {
    message: "Start date must not be after end date.",
    path: ["endDate"]
  }
);

const agencyFilterSchema = z.object({
  agencyId: z.string().uuid().optional()
});

const metricFilterSchema = z.object({
  metricCode: z.string().min(2).max(100)
});

const reportSchema = z.object({
  reportTitle: z.string().trim().min(1).max(200).optional(),
  preparedFor: z.string().trim().min(1).max(200).optional()
});

function asyncHandler(
  handler: (
    req: Request,
    res: Response,
    next: NextFunction
  ) => Promise<unknown>
) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    void handler(req, res, next).catch(next);
  };
}

function parseReportingPeriod(query: unknown) {
  const dates = dateRangeSchema.parse(query);

  return {
    startDate: new Date(dates.startDate),
    endDate: new Date(dates.endDate)
  };
}

/**
 * GET /dashboard
 */
performanceRouter.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const period = parseReportingPeriod(req.query);

    const filters = agencyFilterSchema.parse(req.query);

    const result = await generatePerformanceDashboard({
      ...period,
      agencyId: filters.agencyId
    });

    return sendSuccess(
      res,
      result,
      200,
      req.requestId
    );
  })
);

/**
 * GET /benchmark
 */
performanceRouter.get(
  "/benchmark",
  asyncHandler(async (req, res) => {
    const period = parseReportingPeriod(req.query);

    const filters = agencyFilterSchema
      .merge(metricFilterSchema)
      .parse(req.query);

    const result = await generateAgencyBenchmark({
      ...period,
      metricCode: filters.metricCode,
      agencyIds: filters.agencyId
        ? [filters.agencyId]
        : undefined
    });

    return sendSuccess(
      res,
      result,
      200,
      req.requestId
    );
  })
);

/**
 * GET /trends
 */
performanceRouter.get(
  "/trends",
  asyncHandler(async (req, res) => {
    const period = parseReportingPeriod(req.query);

    const filters = agencyFilterSchema
      .merge(metricFilterSchema)
      .parse(req.query);

    const result = await analyzePerformanceTrend({
      ...period,
      metricCode: filters.metricCode,
      agencyId: filters.agencyId
    });

    return sendSuccess(
      res,
      result,
      200,
      req.requestId
    );
  })
);

/**
 * POST /alerts/evaluate
 */
performanceRouter.post(
  "/alerts/evaluate",
  asyncHandler(async (req, res) => {
    const period = dateRangeSchema.parse(req.body);

    const filters = agencyFilterSchema.parse(req.body);

    const result = await evaluatePerformanceAlerts({
      startDate: new Date(period.startDate),
      endDate: new Date(period.endDate),
      agencyId: filters.agencyId
    });

    return sendSuccess(
      res,
      result,
      200,
      req.requestId
    );
  })
);

/**
 * POST /reports
 */
performanceRouter.post(
  "/reports",
  asyncHandler(async (req, res) => {
    const period = dateRangeSchema.parse(req.body);

    const filters = agencyFilterSchema
      .merge(reportSchema)
      .parse(req.body);

    const result = await generatePerformanceReport({
      startDate: new Date(period.startDate),
      endDate: new Date(period.endDate),
      agencyId: filters.agencyId,
      reportTitle: filters.reportTitle,
      preparedFor: filters.preparedFor
    });

    return sendSuccess(
      res,
      result,
      200,
      req.requestId
    );
  })
);

/**
 * GET /export
 */
performanceRouter.get(
  "/export",
  asyncHandler(async (req, res) => {
    const period = parseReportingPeriod(req.query);

    const filters = agencyFilterSchema
      .extend({
        metricCode: z.string().min(2).max(100).optional()
      })
      .parse(req.query);

    const result = await exportPerformanceMeasurements({
      ...period,
      agencyId: filters.agencyId,
      metricCode: filters.metricCode
    });

    res.setHeader(
      "Content-Type",
      "text/csv; charset=utf-8"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${result.fileName}"`
    );

    res.setHeader(
      "X-Export-Record-Count",
      String(result.recordCount)
    );

    return res.status(200).send(result.csv);
  })
);
