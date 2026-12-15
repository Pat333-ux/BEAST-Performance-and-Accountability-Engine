
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { env } from "../config/env.js";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requestCounts = new Map<string, RateLimitEntry>();

let requestCounter = 0;

function removeExpiredEntries(now: number): void {
  for (const [key, entry] of requestCounts.entries()) {
    if (entry.resetAt <= now) {
      requestCounts.delete(key);
    }
  }
}

export function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const now = Date.now();
  const clientKey = req.ip || "unknown";

  requestCounter += 1;

  // Periodically remove expired entries to limit memory growth.
  if (requestCounter % 1000 === 0) {
    removeExpiredEntries(now);
  }

  let entry = requestCounts.get(clientKey);

  if (!entry || entry.resetAt <= now) {
    entry = {
      count: 0,
      resetAt: now + env.RATE_LIMIT_WINDOW_MS
    };

    requestCounts.set(clientKey, entry);
  }

  entry.count += 1;

  const remaining = Math.max(
    0,
    env.RATE_LIMIT_MAX_REQUESTS - entry.count
  );

  const resetSeconds = Math.max(
    1,
    Math.ceil((entry.resetAt - now) / 1000)
  );

  res.setHeader(
    "RateLimit-Limit",
    env.RATE_LIMIT_MAX_REQUESTS
  );

  res.setHeader(
    "RateLimit-Remaining",
    remaining
  );

  res.setHeader(
    "RateLimit-Reset",
    resetSeconds
  );

  if (entry.count > env.RATE_LIMIT_MAX_REQUESTS) {
    res.setHeader("Retry-After", resetSeconds);

    res.status(429).json({
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Please try again later.",
        requestId: req.requestId || "unavailable"
      }
    });

    return;
  }

  next();
}
