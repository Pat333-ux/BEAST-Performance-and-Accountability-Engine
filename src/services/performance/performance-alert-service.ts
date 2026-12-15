
import { database } from "../../config/database.js";

export type PerformanceAlertSeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type PerformanceAlertType =
  | "THRESHOLD_EXCEEDED"
  | "THRESHOLD_FALLEN_BELOW"
  | "UNUSUAL_CHANGE"
  | "MISSING_MEASUREMENT";

export interface PerformanceAlertRule {
  metricCode: string;
  type: PerformanceAlertType;
  threshold: number;
  severity: PerformanceAlertSeverity;
  description: string;
  active: boolean;
}

export interface PerformanceAlert {
  id: string;
  metricCode: string;
  type: PerformanceAlertType;
  severity: PerformanceAlertSeverity;
  observedValue: number;
  threshold: number;
  message: string;
  agencyId?: string;
  measurementId: string;
  createdAt: Date;
}

export interface PerformanceAlertEvaluation {
  generatedAt: string;
  evaluatedCount: number;
  alertCount: number;
  alerts: PerformanceAlert[];
}

const ALERT_RULES: PerformanceAlertRule[] = [
  {
    metricCode: "OVERDUE_REQUEST_RATE",
    type: "THRESHOLD_EXCEEDED",
    threshold: 15,
    severity: "HIGH",
    description:
      "Overdue service request rate exceeded the configured review threshold.",
    active: true
  },
  {
    metricCode: "SERVICE_COMPLETION_RATE",
    type: "THRESHOLD_FALLEN_BELOW",
    threshold: 80,
    severity: "HIGH",
    description:
      "Service completion rate fell below the configured review threshold.",
    active: true
  },
  {
    metricCode: "SYSTEM_ERROR_RATE",
    type: "THRESHOLD_EXCEEDED",
    threshold: 5,
    severity: "CRITICAL",
    description:
      "System error rate exceeded the configured review threshold.",
    active: true
  }
];

/**
 * Evaluate recorded measurements against active alert rules.
 *
 * Alerts are written as accountability review events.
 * They do not automatically initiate corrective action.
 */
export async function evaluatePerformanceAlerts(input?: {
  startDate?: Date;
  endDate?: Date;
  agencyId?: string;
}): Promise<PerformanceAlertEvaluation> {
  if (
    input?.startDate &&
    Number.isNaN(input.startDate.getTime())
  ) {
    throw new Error("Invalid alert evaluation start date.");
  }

  if (
    input?.endDate &&
    Number.isNaN(input.endDate.getTime())
  ) {
    throw new Error("Invalid alert evaluation end date.");
  }

  if (
    input?.startDate &&
    input?.endDate &&
    input.startDate > input.endDate
  ) {
    throw new Error("Alert evaluation dates are out of order.");
  }

  const activeRules = ALERT_RULES.filter(
    (rule) => rule.active
  );

  const measurements =
    await database.performanceMeasurement.findMany({
      where: {
        ...(input?.startDate
          ? { periodStart: { gte: input.startDate } }
          : {}),
        ...(input?.endDate
          ? { periodEnd: { lte: input.endDate } }
          : {}),
        ...(input?.agencyId
          ? { agencyId: input.agencyId }
          : {}),
        metricCode: {
          in: activeRules.map((rule) => rule.metricCode)
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

  const alerts: PerformanceAlert[] = [];

  for (const measurement of measurements) {
    const rule = activeRules.find(
      (candidate) =>
        candidate.metricCode === measurement.metricCode
    );

    if (!rule) continue;

    const observedValue = Number(measurement.value);

    if (!Number.isFinite(observedValue)) continue;

    let triggered = false;

    switch (rule.type) {
      case "THRESHOLD_EXCEEDED":
        triggered = observedValue > rule.threshold;
        break;

      case "THRESHOLD_FALLEN_BELOW":
        triggered = observedValue < rule.threshold;
        break;

      case "UNUSUAL_CHANGE":
      case "MISSING_MEASUREMENT":
        // These alert types require additional historical
        // comparison or scheduling logic before activation.
        triggered = false;
        break;
    }

    if (!triggered) continue;

    const event = await database.accountabilityEvent.create({
      data: {
        agencyId: measurement.agencyId,
        eventType: "PERFORMANCE_REVIEW",
        title: `Performance alert: ${measurement.metricCode}`,
        description: [
          rule.description,
          `Observed value: ${observedValue}.`,
          `Configured threshold: ${rule.threshold}.`,
          `Measurement reference: ${measurement.id}.`,
          "Human review is required."
        ].join(" "),
        severity:
          rule.severity === "CRITICAL"
            ? 4
            : rule.severity === "HIGH"
              ? 3
              : rule.severity === "MEDIUM"
                ? 2
                : 1
      }
    });

    alerts.push({
      id: event.id,
      metricCode: measurement.metricCode,
      type: rule.type,
      severity: rule.severity,
      observedValue,
      threshold: rule.threshold,
      message: rule.description,
      agencyId: measurement.agencyId ?? undefined,
      measurementId: measurement.id,
      createdAt: event.createdAt
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    evaluatedCount: measurements.length,
    alertCount: alerts.length,
    alerts
  };
}

/**
 * Return the currently configured alert rules.
 */
export function getPerformanceAlertRules(): PerformanceAlertRule[] {
  return ALERT_RULES.map((rule) => ({ ...rule }));
}
