
import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from "vitest";

const {
  measurementFindMany,
  accountabilityEventCreate
} = vi.hoisted(() => ({
  measurementFindMany: vi.fn(),
  accountabilityEventCreate: vi.fn()
}));

vi.mock("../../src/config/database.js", () => ({
  database: {
    performanceMeasurement: {
      findMany: measurementFindMany
    },
    accountabilityEvent: {
      create: accountabilityEventCreate
    }
  }
}));

import {
  evaluatePerformanceAlerts,
  getPerformanceAlertRules
} from "../../src/services/performance/performance-alert-service.js";

const startDate = new Date("2026-01-01T00:00:00.000Z");
const endDate = new Date("2026-01-31T23:59:59.000Z");

function createMeasurement(
  id: string,
  metricCode: string,
  value: number,
  agencyId = "agency-a"
) {
  return {
    id,
    metricCode,
    metricName: metricCode,
    value,
    unit: "percentage",
    agencyId,
    periodStart: startDate,
    periodEnd: endDate,
    createdAt: new Date("2026-02-01T00:00:00.000Z")
  };
}

describe("BEAST performance alert service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    measurementFindMany.mockResolvedValue([]);
    accountabilityEventCreate.mockImplementation(
      async ({ data }) => ({
        id: "event-001",
        ...data,
        createdAt: new Date("2026-02-02T00:00:00.000Z")
      })
    );
  });

  it("returns the configured alert rules", () => {
    const rules = getPerformanceAlertRules();

    expect(rules.length).toBeGreaterThan(0);

    expect(
      rules.map((rule) => rule.metricCode)
    ).toContain("OVERDUE_REQUEST_RATE");

    expect(
      rules.map((rule) => rule.metricCode)
    ).toContain("SERVICE_COMPLETION_RATE");

    expect(
      rules.map((rule) => rule.metricCode)
    ).toContain("SYSTEM_ERROR_RATE");
  });

  it("evaluates overdue request rate above its threshold", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-001",
        "OVERDUE_REQUEST_RATE",
        20
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.alertCount).toBe(1);
    expect(result.alerts[0].metricCode).toBe(
      "OVERDUE_REQUEST_RATE"
    );
    expect(result.alerts[0].severity).toBe("HIGH");
  });

  it("evaluates service completion below its threshold", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-002",
        "SERVICE_COMPLETION_RATE",
        65
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.alertCount).toBe(1);
    expect(result.alerts[0].metricCode).toBe(
      "SERVICE_COMPLETION_RATE"
    );
    expect(result.alerts[0].severity).toBe("HIGH");
  });

  it("identifies critical system error rate conditions", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-003",
        "SYSTEM_ERROR_RATE",
        8
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.alertCount).toBe(1);
    expect(result.alerts[0].severity).toBe("CRITICAL");
    expect(result.alerts[0].metricCode).toBe(
      "SYSTEM_ERROR_RATE"
    );
  });

  it("does not create alerts when measurements are within thresholds", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-004",
        "OVERDUE_REQUEST_RATE",
        10
      ),
      createMeasurement(
        "measurement-005",
        "SERVICE_COMPLETION_RATE",
        90
      ),
      createMeasurement(
        "measurement-006",
        "SYSTEM_ERROR_RATE",
        2
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.alertCount).toBe(0);
    expect(result.alerts).toHaveLength(0);
    expect(accountabilityEventCreate).not.toHaveBeenCalled();
  });

  it("creates an accountability event for a triggered alert", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-007",
        "SYSTEM_ERROR_RATE",
        8
      )
    ]);

    await evaluatePerformanceAlerts();

    expect(accountabilityEventCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        agencyId: "agency-a",
        eventType: "PERFORMANCE_REVIEW",
        title: "Performance alert: SYSTEM_ERROR_RATE",
        severity: 4
      })
    });
  });

  it("includes a human review notice in the event description", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-008",
        "SERVICE_COMPLETION_RATE",
        60
      )
    ]);

    await evaluatePerformanceAlerts();

    const call = accountabilityEventCreate.mock.calls[0][0];

    expect(call.data.description).toContain(
      "Human review is required."
    );
  });

  it("returns measurement references in generated alerts", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-009",
        "OVERDUE_REQUEST_RATE",
        25
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.alerts[0].measurementId).toBe(
      "measurement-009"
    );

    expect(result.alerts[0].agencyId).toBe("agency-a");
    expect(result.alerts[0].eventId).toBe("event-001");
  });

  it("supports agency-specific evaluation", async () => {
    await evaluatePerformanceAlerts({
      agencyId: "agency-a"
    });

    expect(measurementFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          agencyId: "agency-a"
        })
      })
    );
  });

  it("supports reporting date filters", async () => {
    await evaluatePerformanceAlerts({
      startDate,
      endDate
    });

    expect(measurementFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          periodStart: { gte: startDate },
          periodEnd: { lte: endDate }
        })
      })
    );
  });

  it("returns evaluation counts and a generation timestamp", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "measurement-010",
        "SYSTEM_ERROR_RATE",
        8
      )
    ]);

    const result = await evaluatePerformanceAlerts();

    expect(result.evaluatedCount).toBe(1);
    expect(result.alertCount).toBe(1);
    expect(result.generatedAt).toBeDefined();

    expect(
      new Date(result.generatedAt).toString()
    ).not.toBe("Invalid Date");
  });

  it("handles an empty measurement dataset", async () => {
    measurementFindMany.mockResolvedValue([]);

    const result = await evaluatePerformanceAlerts();

    expect(result.evaluatedCount).toBe(0);
    expect(result.alertCount).toBe(0);
    expect(result.alerts).toHaveLength(0);
    expect(accountabilityEventCreate).not.toHaveBeenCalled();
  });
});
