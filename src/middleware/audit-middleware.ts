
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler
} from "express";

import { logger } from "../config/logger.js";

import {
  recordAuditEvent,
  type AuditAction
} from "../services/audit/audit-service.js";

export interface AuditMiddlewareOptions {
  action: AuditAction;
  entityType: string;
  entityId?: (req: Request) => string | undefined;
  source?: string;
}

export function auditMiddleware(
  options: AuditMiddlewareOptions
): RequestHandler {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const startedAt = Date.now();

    res.once("finish", () => {
      const principal = req.principal;

      const metadata = {
        method: req.method,
        route: req.route?.path ?? "unmatched",
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
        outcome: res.statusCode < 400 ? "SUCCESS" : "FAILURE"
      };

      let entityId: string | undefined;

      try {
        entityId = options.entityId?.(req);
      } catch {
        logger.warn(
          {
            requestId: req.requestId,
            action: options.action
          },
          "Could not resolve audit entity identifier."
        );
      }

      void recordAuditEvent({
        actorId: principal?.subject,
        action: options.action,
        entityType: options.entityType,
        entityId,
        requestId: req.requestId,
        source: options.source ?? "BEAST_API",
        metadata
      }).catch((error: unknown) => {
        logger.error(
          {
            requestId: req.requestId,
            action: options.action,
            error:
              error instanceof Error
                ? error.message
                : "Unknown audit persistence failure"
          },
          "Failed to persist audit event."
        );
      });
    });

    next();
  };
}
