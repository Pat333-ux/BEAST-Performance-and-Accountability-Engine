
import { randomUUID } from "node:crypto";

import type {
  Request,
  Response,
  NextFunction
} from "express";

const REQUEST_ID_HEADER = "X-Request-ID";

const REQUEST_ID_PATTERN =
  /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/;

declare global {
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

/**
 * Validate a client-provided request identifier.
 */
function isValidRequestId(value: string): boolean {
  return REQUEST_ID_PATTERN.test(value);
}

/**
 * Attach a unique request identifier to each API request.
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const suppliedId = req.header(REQUEST_ID_HEADER);

  const requestId =
    suppliedId && isValidRequestId(suppliedId)
      ? suppliedId
      : randomUUID();

  req.requestId = requestId;

  res.setHeader(REQUEST_ID_HEADER, requestId);

  next();
}
