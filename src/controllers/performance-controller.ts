
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler
} from "express";

import {
  performanceDashboardQuerySchema,
  performanceBenchmarkQuerySchema,
  performanceTrendQuerySchema,
  performanceExportQuerySchema,
  createPerformanceReportSchema,
  evaluatePerformanceAlertsSchema
} from "../schemas/performance-schemas.js";

import type {
  PerformanceDashboardQuery,
  PerformanceBenchmarkQuery,
  PerformanceTrendQuery,
  PerformanceExportQuery,
  CreatePerformanceReportInput,
  EvaluatePerformanceAlertsInput
} from "../schemas/performance-schemas.js";

export interface PerformanceControllerDependencies {
  dashboard: (
    input: PerformanceDashboardQuery
  ) => Promise<unknown>;

  benchmark: (
    input: PerformanceBenchmarkQuery
  ) => Promise<unknown>;

  trends: (
    input: PerformanceTrendQuery
  ) => Promise<unknown>;

  evaluateAlerts: (
    input: EvaluatePerformanceAlertsInput
  ) => Promise<unknown>;

  createReport: (
    input: CreatePerformanceReportInput
  ) => Promise<unknown>;

  exportCsv: (
    input: PerformanceExportQuery
  ) => Promise<string>;
}

function sendSuccess(
  req: Request,
  res: Response,
  data: unknown,
  message: string
): void {
  res.status(200).json({
    success: true,
    message,
    data,
    requestId: req.requestId || null,
    timestamp: new Date().toISOString()
  });
}

function createHandler(
  operation: (
    req: Request,
    res: Response
  ) => Promise<void>
): RequestHandler {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    void operation(req, res).catch(next);
  };
}

export function createPerformanceController(
  dependencies: PerformanceControllerDependencies
) {
  const dashboard = createHandler(async (req, res) => {
    const input = performanceDashboardQuerySchema.parse(
      req.query
    );

    const result = await dependencies.dashboard(input);

    sendSuccess(
      req,
      res,
      result,
      "Performance dashboard retrieved."
    );
  });

  const benchmark = createHandler(async (req, res) => {
    const input = performanceBenchmarkQuerySchema.parse(
      req.query
    );

    const result = await dependencies.benchmark(input);

    sendSuccess(
      req,
      res,
      result,
      "Performance benchmarks retrieved."
    );
  });

  const trends = createHandler(async (req, res) => {
    const input = performanceTrendQuerySchema.parse(
      req.query
    );

    const result = await dependencies.trends(input);

    sendSuccess(
      req,
      res,
      result,
      "Performance trends retrieved."
    );
  });

  const evaluateAlerts = createHandler(async (req, res) => {
    const input = evaluatePerformanceAlertsSchema.parse(
      req.body
    );

    const result = await dependencies.evaluateAlerts(input);

    sendSuccess(
      req,
      res,
      result,
      "Performance alert evaluation completed."
    );
  });

  const createReport = createHandler(async (req, res) => {
    const input = createPerformanceReportSchema.parse(
      req.body
    );

    const result = await dependencies.createReport(input);

    sendSuccess(
      req,
      res,
      result,
      "Performance report generated."
    );
  });

  const exportPerformance = createHandler(async (req, res) => {
    const input = performanceExportQuerySchema.parse(
      req.query
    );

    const csv = await dependencies.exportCsv(input);

    res
      .status(200)
      .setHeader("Content-Type", "text/csv; charset=utf-8")
      .setHeader(
        "Content-Disposition",
        'attachment; filename="beast-performance-report.csv"'
      )
      .setHeader("Cache-Control", "no-store")
      .send(csv);
  });

  return Object.freeze({
    dashboard,
    benchmark,
    trends,
    evaluateAlerts,
    createReport,
    exportPerformance
  });
}
