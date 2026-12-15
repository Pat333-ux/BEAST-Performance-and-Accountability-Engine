
import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25)
});

export type PaginationInput = z.infer<typeof paginationSchema>;

export interface PaginationParameters {
  page: number;
  limit: number;
  skip: number;
  take: number;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

/**
 * Validate and normalize pagination input.
 */
export function parsePagination(
  input: unknown
): PaginationInput {
  return paginationSchema.parse(input);
}

/**
 * Convert pagination values into database query parameters.
 */
export function getPaginationParameters(
  input: PaginationInput
): PaginationParameters {
  const page = input.page;
  const limit = input.limit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit
  };
}

/**
 * Build a standardized paginated result.
 */
export function buildPaginatedResult<T>(
  data: T[],
  page: number,
  limit: number,
  totalRecords: number
): PaginationResult<T> {
  const safePage = Math.max(1, Math.floor(page));
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeTotal = Math.max(0, Math.floor(totalRecords));

  const totalPages = Math.ceil(safeTotal / safeLimit);

  return {
    data,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalRecords: safeTotal,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1
    }
  };
}
