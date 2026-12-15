
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { env } from "../config/env.js";

export interface BeastRequestContext {
  requestId: string;
  receivedAt: string;
  apiVersion: string;
  service: string;
}

declare global {
  namespace Express {
    interface Request {
      beastContext?: BeastRequestContext;
    }
  }
}

export function requestContextMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const requestId = req.requestId;

  if (!requestId) {
    next(
      new Error(
        "Request context could not be created because request ID is missing."
      )
    );
    return;
  }

  req.beastContext = Object.freeze({
    requestId,
    receivedAt: new Date().toISOString(),
    apiVersion: env.API_VERSION,
    service: env.APP_NAME
  });

  next();
}

export function getRequestContext(
  req: Request
): BeastRequestContext {
  if (!req.beastContext) {
    throw new Error(
      "BEAST request context is unavailable."
    );
  }

  return req.beastContext;
}
