
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: ApiResponseMeta;
}

export interface ApiFailure {
  success: false;
  error: ApiErrorDetail;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

export interface ApiResponseMeta {
  requestId?: string;
  timestamp: string;
  version: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: PaginationMeta;
  meta: ApiResponseMeta;
}

export interface DateRangeQuery {
  startDate: string;
  endDate: string;
}

export interface SortQuery {
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ApiRequestContext {
  requestId: string;
  timestamp: string;
  apiVersion: string;
}

export type ApiResponse<T> =
  | ApiSuccess<T>
  | ApiFailure;

export function createResponseMeta(
  requestId?: string
): ApiResponseMeta {
  return {
    requestId,
    timestamp: new Date().toISOString(),
    version: "v1"
  };
}

export function createPaginationMeta(
  page: number,
  limit: number,
  totalRecords: number
): PaginationMeta {
  const safePage = Math.max(1, Math.floor(page));
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeTotal = Math.max(0, Math.floor(totalRecords));

  const totalPages = Math.ceil(safeTotal / safeLimit);

  return {
    page: safePage,
    limit: safeLimit,
    totalRecords: safeTotal,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1
  };
}
