
import { database } from "../../config/database.js";

export interface PerformanceExportInput {
  startDate: Date;
  endDate: Date;
  agencyId?: string;
  metricCode?: string;
}

export interface PerformanceExportResult {
  fileName: string;
  contentType: "text/csv";
  recordCount: number;
  generatedAt: string;
  csv: string;
}

interface ExportMeasurement {
  id: string;
  metricCode: string;
  metricName: string;
  value: unknown;
  unit: string;
  numerator: unknown;
  denominator: unknown;
  periodStart: Date;
  periodEnd: Date;
  agencyId: string | null;
  programId: string | null;
  source: string | null;
  createdAt: Date;
}

function escapeCsv(value: unknown): string {
  const text = value === null || value === undefined
    ? ""
    : value instanceof Date
      ? value.toISOString()
      : String(value);

  return `"${text.replace(/"/g, '""')}"`;
}

function buildCsv(rows: string[][]): string {
  return rows
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");
}

function createFileName(
  startDate: Date,
  endDate: Date
): string {
  const start = startDate.toISOString().slice(0, 10);
  const end = endDate.toISOString().slice(0, 10);

  return `beast-performance-report-${start}-to-${end}.csv`;
}

/**
 * Export authorized performance measurement records as CSV.
 *
 * Authorization must be enforced by the calling controller.
 */
export async function exportPerformanceMeasurements(
  input: PerformanceExportInput
): Promise<PerformanceExportResult> {
  if (
    Number.isNaN(input.startDate.getTime()) ||
    Number.isNaN(input.endDate.getTime()) ||
    input.startDate > input.endDate
  ) {
    throw new Error("Invalid performance export reporting period.");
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
          : {}),
        ...(input.metricCode
          ? { metricCode: input.metricCode }
          : {})
      },
      select: {
        id: true,
        metricCode: true,
        metricName: true,
        value: true,
        unit: true,
        numerator: true,
        denominator: true,
        periodStart: true,
        periodEnd: true,
        agencyId: true,
        programId: true,
        source: true,
        createdAt: true
      },
      orderBy: [
        { periodStart: "asc" },
        { metricCode: "asc" }
      ],
      take: 10000
    }) as ExportMeasurement[];

  const header = [
    "Measurement ID",
    "Metric Code",
    "Metric Name",
    "Value",
    "Unit",
    "Numerator",
    "Denominator",
    "Period Start",
    "Period End",
    "Agency ID",
    "Program ID",
    "Source",
    "Recorded At"
  ];

  const rows = measurements.map((measurement) => [
    measurement.id,
    measurement.metricCode,
    measurement.metricName,
    String(measurement.value),
    measurement.unit,
    measurement.numerator === null
      ? ""
      : String(measurement.numerator),
    measurement.denominator === null
      ? ""
      : String(measurement.denominator),
    measurement.periodStart.toISOString(),
    measurement.periodEnd.toISOString(),
    measurement.agencyId ?? "",
    measurement.programId ?? "",
    measurement.source ?? "",
    measurement.createdAt.toISOString()
  ]);

  return {
    fileName: createFileName(
      input.startDate,
      input.endDate
    ),
    contentType: "text/csv",
    recordCount: measurements.length,
    generatedAt: new Date().toISOString(),
    csv: buildCsv([header, ...rows])
  };
}
