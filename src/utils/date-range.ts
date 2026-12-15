
import { z } from "zod";

const ISO_DATE_PATTERN =
  /^\d{4}-\d{2}-\d{2}(T.*)?$/;

function isValidDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const parsed = new Date(value);

  return !Number.isNaN(parsed.getTime());
}

export const dateRangeSchema = z
  .object({
    startDate: z
      .string()
      .refine(isValidDate, "Invalid start date"),

    endDate: z
      .string()
      .refine(isValidDate, "Invalid end date")
  })
  .refine(
    ({ startDate, endDate }) =>
      new Date(startDate).getTime() <=
      new Date(endDate).getTime(),
    {
      message: "Start date must be before or equal to end date",
      path: ["endDate"]
    }
  );

export type DateRangeInput = z.infer<
  typeof dateRangeSchema
>;

export interface NormalizedDateRange {
  startDate: Date;
  endDate: Date;
  durationMilliseconds: number;
  durationDays: number;
}

/**
 * Validate an incoming date range.
 */
export function parseDateRange(
  input: unknown
): DateRangeInput {
  return dateRangeSchema.parse(input);
}

/**
 * Convert a validated date range into Date objects.
 */
export function normalizeDateRange(
  input: DateRangeInput
): NormalizedDateRange {
  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);

  const durationMilliseconds =
    endDate.getTime() - startDate.getTime();

  return {
    startDate,
    endDate,
    durationMilliseconds,
    durationDays:
      durationMilliseconds / (1000 * 60 * 60 * 24)
  };
}

/**
 * Generate a reporting period from a number of days.
 */
export function createReportingPeriod(
  days: number,
  referenceDate: Date = new Date()
): NormalizedDateRange {
  if (
    !Number.isInteger(days) ||
    days < 1 ||
    days > 3650
  ) {
    throw new Error(
      "Reporting period must be between 1 and 3650 days."
    );
  }

  const endDate = new Date(referenceDate);
  const startDate = new Date(referenceDate);

  startDate.setUTCDate(
    startDate.getUTCDate() - days
  );

  const durationMilliseconds =
    endDate.getTime() - startDate.getTime();

  return {
    startDate,
    endDate,
    durationMilliseconds,
    durationDays:
      durationMilliseconds / (1000 * 60 * 60 * 24)
  };
}
