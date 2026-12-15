
import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from "vitest";

const { measurementFindMany } = vi.hoisted(() => ({
  measurementFindMany: vi.fn()
}));

vi.mock("../../src/config/database.js", () => ({
  database: {
    performanceMeasurement: {
      findMany: measurementFindMany
    }
  }
}));

import {
  analyzePerformanceTrend
} from "../../src/services/performance/trend-analysis-service.js";

const startDate = new Date("2026-01-01T00:00:00.000Z");
const endDate = new Date("2026-03-31T23:59:59.000Z");

const createMeasurement = (
  id: string,
  value: number,
  periodStart: string,
  periodEnd: string
) => ({
  id,
  metricCode: "SERVICE_COMPLETION_RATE",
  value,
  periodStart: new Date(periodStart),
  periodEnd: new Date(periodEnd),
  createdAt: new Date(periodEnd)
});

const baseInput = {
  metricCode: "SERVICE_COMPLETION_RATE",
  startDate,
  endDate
};

describe("BEAST performance trend analysis service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        70,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        80,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);
  });

  it("identifies an improving numeric trend", async () => {
    const result = await analyzePerformanceTrend(baseInput);

    expect(result.direction).toBe("IMPROVING");
    expect(result.percentageChange).toBeCloseTo(14.2857, 3);
    expect(result.periodCount).toBe(2);
  });

  it("identifies a declining numeric trend", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        90,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        70,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend(baseInput);

    expect(result.direction).toBe("DECLINING");
    expect(result.percentageChange).toBeCloseTo(-22.2222, 3);
  });

  it("identifies a stable trend within the configured threshold", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        100,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        101,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend({
      ...baseInput,
      stabilityThresholdPercent: 2
    });

    expect(result.direction).toBe("STABLE");
  });

  it("uses the configured stability threshold", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        100,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        105,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend({
      ...baseInput,
      stabilityThresholdPercent: 2
    });

    expect(result.direction).toBe("IMPROVING");
  });

  it("groups multiple measurements within the same reporting period", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        60,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        80,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-003",
        90,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend(baseInput);

    expect(result.periodCount).toBe(2);
    expect(result.periods[0].averageValue).toBe(70);
    expect(result.periods[0].measurementCount).toBe(2);
  });

  it("returns insufficient data when no measurements exist", async () => {
    measurementFindMany.mockResolvedValue([]);

    const result = await analyzePerformanceTrend(baseInput);

    expect(result.direction).toBe("INSUFFICIENT_DATA");
    expect(result.periodCount).toBe(0);
  });

  it("returns insufficient data when only one period exists", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        75,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend(baseInput);

    expect(result.direction).toBe("INSUFFICIENT_DATA");
    expect(result.periodCount).toBe(1);
  });

  it("handles a zero baseline without dividing by zero", async () => {
    measurementFindMany.mockResolvedValue([
      createMeasurement(
        "m-001",
        0,
        "2026-01-01T00:00:00.000Z",
        "2026-01-31T23:59:59.000Z"
      ),
      createMeasurement(
        "m-002",
        50,
        "2026-02-01T00:00:00.000Z",
        "2026-02-28T23:59:59.000Z"
      )
    ]);

    const result = await analyzePerformanceTrend(baseInput);

    expect(result.direction).toBe("INSUFFICIENT_DATA");
  });

  it("rejects an invalid metric code", async () => {
    await expect(
      analyzePerformanceTrend({
        ...baseInput,
        metricCode: " "
      })
    ).rejects.toThrow("Invalid trend analysis request.");

    expect(measurementFindMany).not.toHaveBeenCalled();
  });

  it("rejects invalid reporting dates", async () => {
    await expect(
      analyzePerformanceTrend({
        ...baseInput,
        startDate: new Date("invalid")
      })
    ).rejects.toThrow("Invalid trend analysis request.");

    expect(measurementFindMany).not.toHaveBeenCalled();
  });

  it("rejects reversed reporting periods", async () => {
    await expect(
      analyzePerformanceTrend({
        ...baseInput,
        startDate: endDate,
        endDate: startDate
      })
    ).rejects.toThrow("Invalid trend analysis request.");

    expect(measurementFindMany).not.toHaveBeenCalled();
  });

  it("rejects stability thresholds outside the permitted range", async () => {
    await expect(
      analyzePerformanceTrend({
        ...baseInput,
        stabilityThresholdPercent: 101
      })
    ).rejects.toThrow(
      "Stability threshold must be between 0 and 100."
    );

    expect(measurementFindMany).not.toHaveBeenCalled();
  });

  it("passes metric, date range, and agency filters to the database", async () => {
    await analyzePerformanceTrend({
      ...baseInput,
      agencyId: "agency-a"
    });

    expect(measurementFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          metricCode: "SERVICE_COMPLETION_RATE",
          periodStart: { gte: startDate },
          periodEnd: { lte: endDate },
          agencyId: "agency-a"
        }),
        orderBy: {
          periodStart: "asc"
        }
      })
    );
  });

  it("returns the reporting periods in chronological order", async () => {
    const result = await analyzePerformanceTrend(baseInput);

    expect(
      new Date(result.periods[0].periodStart).getTime()
    ).toBeLessThanOrEqual(
      new Date(result.periods[1].periodStart).getTime()
    );
  });
});
