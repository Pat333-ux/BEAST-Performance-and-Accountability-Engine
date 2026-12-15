
import type {
  ErrorRequestHandler,
  Request
} from "express";

import { logger } from "../config/logger.js";
import { isProduction } from "../config/env.js";

interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  expose?: boolean;
}

function getSafeStatusCode(error: ApiError): number {
  const statusCode = error.statusCode;

  if (
    typeof statusCode === "number" &&
    Number.isInteger(statusCode) &&
    statusCode >= 400 &&
    statusCode <= 599
  ) {
    return statusCode;
  }

  return 500;
}

function getErrorCode(
  error: ApiError,
  statusCode: number
): string {
  if (
    error.code &&
    /^[A-Z0-9_]{2,64}$/.test(error.code)
  ) {
    return error.code;
  }

  if (statusCode === 404) {
    return "RESOURCE_NOT_FOUND";
  }

  if (statusCode === 400) {
    return "INVALID_REQUEST";
  }

  if (statusCode === 401) {
    return "UNAUTHENTICATED";
  }

  if (statusCode === 403) {
    return "ACCESS_DENIED";
  }

  if (statusCode === 429) {
    return "RATE_LIMIT_EXCEEDED";
  }

  return "INTERNAL_SERVER_ERROR";
}

function getRequestId(req: Request): string {
  return req.requestId || "unavailable";
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  _next
): void => {
  const apiError =
    error instanceof Error
      ? (error as ApiError)
      : new Error("Unknown application error");

  const statusCode = getSafeStatusCode(apiError);
  const errorCode = getErrorCode(apiError, statusCode);
  const requestId = getRequestId(req);

  logger.error(
    {
      requestId,
      statusCode,
      errorCode,
      errorName: apiError.name,
      errorMessage: apiError.message,
      stack: isProduction ? undefined : apiError.stack
    },
    "API request failed"
  );

  if (res.headersSent) {
    return;
  }

  const canExposeMessage =
    !isProduction &&
    apiError.expose !== false &&
    statusCode < 500;

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: canExposeMessage
        ? apiError.message
        : statusCode >= 500
          ? "An internal server error occurred."
          : "The request could not be completed.",
      requestId
    }
  });
};
