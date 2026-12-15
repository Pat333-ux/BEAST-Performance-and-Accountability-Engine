
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { logger } from "../config/logger.js";

export function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId || "unavailable";

  logger.warn(
    {
      requestId,
      method: req.method,
      path: req.path
    },
    "API route not found"
  );

  res.status(404).json({
    success: false,
    error: {
      code: "RESOURCE_NOT_FOUND",
      message: "The requested API resource could not be found.",
      requestId
    }
  });
}
