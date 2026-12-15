
import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  agencyFindUnique: vi.fn(),
  programFindUnique: vi.fn(),
  measurementCreate: vi.fn(),
  measurementFindMany: vi.fn(),
  getMetricDefinition: vi.fn(),
  calculateMetric: vi.fn()
}));

vi.mock("../../src/config/database.js", () => ({
  database: {
    agency: {
      findUnique: mocks.agencyFindUnique
    },
    serviceProgram: {
      findUnique: mocks.programFindUnique
    },
    performanceMeasurement: {
      create: mocks.measurementCreate,
      findMany: mocks.measurementFindMany
    }
  }
}));

vi.mock(
  "../../src/services/performance/metric-definitions.js",
  () => ({
    getMetricDefinition: mocks.getMetricDefinition
  })
);

vi.mock(
  "../../src/services/performance/metric-calculator.js",
  () => ({
    calculateMetric: mocks.calculateMetric
  })
);

import {
  recordPerformanceMeasurement,
  getPerformanceMeasurements
} from "../../src/services/performance/performance-service.js";

const metricDefinition = {
  code: "SERVICE_COMPLETION_RATE",
  name: "Service Completion Rate",
  description: "Percentage of eligible services completed.",
  unit: "percentage"
};

const calculationResult = {
  valid: true,
  value: 80,
  numerator: 80,
  denominator: 100,
  reason: null
};

const reportingStart = new Date("2026-01-01T00:00:00.000Z");
const reportingEnd = new Date("2026-01-31T23:59:59.000Z");

const savedMeasurement = {
  id: "measurement-001",
  metricCode: "SERVICE_COMPLETION_RATE",
  metricName: "Service Completion Rate",
  value: 80,
  unit: "percentage",
  periodStart: reportingStart,
  periodEnd: reportingEnd,
  createdAt: new Date("2026-02-01T12:00:00.000Z")
};

function validInput() {
  return {
    metricCode: "SERVICE_COMPLETION_RATE",
    calculation: {} as never,
    periodStart: reportingStart,
    periodEnd: reportingEnd
  };
}

describe("BEAST performance service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.getMetricDefinition.mockReturnValue(
      metricDefinition
    );

    mocks.calculateMetric.mockReturnValue(
      calculationResult
    );

    mocks.measurementCreate.mockResolvedValue(
      savedMeasurement
    );

    mocks.agencyFindUnique.mockResolvedValue({
      id: "agency-001"
    });

    mocks.programFindUnique.mockResolvedValue({
      id: "program-001"
    });

    mocks.measurementFindMany.mockResolvedValue([
      savedMeasurement
    ]);
  });

  describe("recordPerformanceMeasurement", () => {
    it("records a valid performance measurement", async () => {
      const result = await recordPerformanceMeasurement(
        validInput()
      );

      expect(result.calculation.value).toBe(80);

      expect(result.measurement.id).toBe(
        "measurement-001"
      );

      expect(result.measurement.metricCode).toBe(
        "SERVICE_COMPLETION_RATE"
      );

      expect(mocks.measurementCreate).toHaveBeenCalledOnce();
    });

    it("rejects unsupported metric codes", async () => {
      mocks.getMetricDefinition.mockReturnValue(undefined);

      await expect(
        recordPerformanceMeasurement({
          ...validInput(),
          metricCode: "UNAPPROVED_METRIC"
        })
      ).rejects.toThrow(
        "Unsupported performance metric"
      );

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("rejects invalid reporting dates", async () => {
      await expect(
        recordPerformanceMeasurement({
          ...validInput(),
          periodStart: new Date("invalid")
        })
      ).rejects.toThrow(
        "Invalid performance reporting period"
      );

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("rejects a reporting period with reversed dates", async () => {
      await expect(
        recordPerformanceMeasurement({
          ...validInput(),
          periodStart: reportingEnd,
          periodEnd: reportingStart
        })
      ).rejects.toThrow(
        "Invalid performance reporting period"
      );

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("rejects an unsuccessful metric calculation", async () => {
      mocks.calculateMetric.mockReturnValue({
        valid: false,
        value: null,
        numerator: null,
        denominator: null,
        reason: "Insufficient source data."
      });

      await expect(
        recordPerformanceMeasurement(validInput())
      ).rejects.toThrow("Insufficient source data.");

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("verifies an agency before recording its measurement", async () => {
      mocks.agencyFindUnique.mockResolvedValue(null);

      await expect(
        recordPerformanceMeasurement({
          ...validInput(),
          agencyId: "missing-agency"
        })
      ).rejects.toThrow(
        "The specified agency does not exist."
      );

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("verifies a program before recording its measurement", async () => {
      mocks.programFindUnique.mockResolvedValue(null);

      await expect(
        recordPerformanceMeasurement({
          ...validInput(),
          programId: "missing-program"
        })
      ).rejects.toThrow(
        "The specified service program does not exist."
      );

      expect(mocks.measurementCreate).not.toHaveBeenCalled();
    });

    it("converts the stored metric value to a number", async () => {
      mocks.measurementCreate.mockResolvedValue({
        ...savedMeasurement,
        value: {
          toString: () => "80"
        }
      });

      const result = await recordPerformanceMeasurement(
        validInput()
      );

      expect(result.measurement.value).toBe(80);
      expect(typeof result.measurement.value).toBe("number");
    });
  });

  describe("getPerformanceMeasurements", () => {
    it("retrieves measurements within a valid date range", async () => {
      const result = await getPerformanceMeasurements({
        startDate: reportingStart,
        endDate: reportingEnd
      });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("measurement-001");

      expect(mocks.measurementFindMany).toHaveBeenCalledOnce();
    });

    it("applies agency, program, and metric filters", async () => {
      await getPerformanceMeasurements({
        startDate: reportingStart,
        endDate: reportingEnd,
        agencyId: "agency-001",
        programId: "program-001",
        metricCode: "SERVICE_COMPLETION_RATE"
      });

      expect(mocks.measurementFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            agencyId: "agency-001",
            programId: "program-001",
            metricCode: "SERVICE_COMPLETION_RATE"
          })
        })
      );
    });

    it("rejects invalid retrieval dates", async () => {
      await expect(
        getPerformanceMeasurements({
          startDate: new Date("invalid"),
          endDate: reportingEnd
        })
      ).rejects.toThrow(
        "Invalid performance reporting period."
      );

      expect(mocks.measurementFindMany).not.toHaveBeenCalled();
    });

    it("rejects reversed retrieval dates", async () => {
      await expect(
        getPerformanceMeasurements({
          startDate: reportingEnd,
          endDate: reportingStart
        })
      ).rejects.toThrow(
        "Invalid performance reporting period."
      );

      expect(mocks.measurementFindMany).not.toHaveBeenCalled();
    });
  });
});
