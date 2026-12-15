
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
  getAgencyBenchmarks
} from "../../src/services/performance/benchmark-service.js";

const startDate = new Date("2026-01-01T00:00:00.000Z");
const endDate = new Date("2026-01-31T23:59:59.000Z");

const measurements = [
  {
    id: "m-001",
    agencyId: "agency-a",
    value: 80,
    metricCode: "SERVICE_COMPLETION_RATE",
    metricName: "Service Completion Rate",
    unit: "percentage",
    periodStart: startDate,
    periodEnd: endDate,
    createdAt: new Date("2026-02-01T00:00:00.000Z"),
    agency: { id: "agency-a", name: "Agency A" }
  },
  {
    id: "m-002",
    agencyId: "agency-a",
    value: 90,
    metricCode: "SERVICE_COMPLETION_RATE",
    metricName: "Service Completion Rate",
    unit: "percentage",
    periodStart: startDate,
    periodEnd: endDate,
    createdAt: new Date("2026-02-02T00:00:00.000Z"),
    agency: { id: "agency-a", name: "Agency A" }
  },
  {
    id: "m-003",
    agencyId: "agency-b",
    value: 70,
    metricCode: "SERVICE_COMPLETION_RATE",
    metricName: "Service Completion Rate",
    unit: "percentage",
    periodStart: startDate,
    periodEnd: endDate,
    createdAt: new Date("2026-02-03T00:00:00.000Z"),
    agency: { id: "agency-b", name: "Agency B" }
  }
];

describe("BEAST agency benchmark service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    measurementFindMany.mockResolvedValue(measurements);
  });

  it("groups measurements by agency", async () => {
    const result = await getAgencyBenchmarks({
      startDate,
      endDate
    });

    expect(result.agencies).toHaveLength(2);

    expect(
      result.agencies.map((agency) => agency.agencyId)
    ).toContain("agency-a");

    expect(
      result.agencies.map((agency) => agency.agencyId)
    ).toContain("agency-b");
  });

  it("calculates agency averages correctly", async () => {
    const result = await getAgencyBenchmarks({
      startDate,
      endDate
    });

    const agencyA = result.agencies.find(
      (agency) => agency.agencyId === "agency-a"
    );

    expect(agencyA?.average).toBe(85);
    expect(agencyA?.measurementCount).toBe(2);
  });

  it("calculates minimum and maximum values", async () => {
    const result = await getAgencyBenchmarks({
      startDate,
      endDate
    });

    const agencyA = result.agencies.find(
      (agency) => agency.agencyId === "agency-a"
    );

    expect(agencyA?.minimum).toBe(80);
    expect(agencyA?.maximum).toBe(90);
  });

  it("returns the overall average", async () => {
    const result = await getAgencyBenchmarks({
      startDate,
      endDate
    });

    expect(result.overallAverage).toBe(80);
  });

  it("returns an empty result when no measurements exist", async () => {
    measurementFindMany.mockResolvedValue([]);

    const result = await getAgencyBenchmarks({
      startDate,
      endDate
    });

    expect(result.agencies).toHaveLength(0);
    expect(result.overallAverage).toBeNull();
  });

  it("passes reporting dates to the database query", async () => {
    await getAgencyBenchmarks({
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

  it("rejects invalid reporting dates", async () => {
    await expect(
      getAgencyBenchmarks({
        startDate: new Date("invalid"),
        endDate
      })
    ).rejects.toThrow();

    expect(measurementFindMany).not.toHaveBeenCalled();
  });

  it("rejects reversed reporting periods", async () => {
    await expect(
      getAgencyBenchmarks({
        startDate: endDate,
        endDate: startDate
      })
    ).rejects.toThrow();

    expect(measurementFindMany).not.toHaveBeenCalled();
  });
});
