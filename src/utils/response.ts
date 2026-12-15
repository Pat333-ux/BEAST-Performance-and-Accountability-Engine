
import type {
  Response
} from "express";

import type {
  ApiSuccess,
  ApiFailure,
  ApiResponseMeta,
  PaginationMeta
} from "../types/api.js";

import { createPaginationMeta } from "../types/api.js";

/**
 * Generate standard response metadata.
 */
export function createApiMeta(
  requestId?: string
): ApiResponseMeta {
  return {
    requestId,
    timestamp: new Date().toISOString(),
    version: "v1"
  };
}

/**
 * Send a standardized successful response.
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  requestId?: string
): Response<ApiSuccess<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: createApiMeta(requestId)
  });
}

/**
 * Send a standardized failed response.
 */
export function sendFailure(
  res: Response,
  code: string,
  message: string,
  statusCode = 400,
  requestId?: string
): Response<ApiFailure> {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      requestId
    }
  });
}

/**
 * Send a standardized paginated response.
 */
export function sendPaginated<T>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  totalRecords: number,
  requestId?: string
): Response {
  const pagination: PaginationMeta =
    createPaginationMeta(
      page,
      limit,
      totalRecords
    );

  return res.status(200).json({
    success: true,
    data,
    pagination,
    meta: createApiMeta(requestId)
  });
}
