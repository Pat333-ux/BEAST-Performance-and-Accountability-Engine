
import express, {
  type NextFunction,
  type Request,
  type Response
} from "express";

import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";

import { env, isProduction } from "./config/env.js";
import { logger } from "./config/logger.js";
import { checkDatabaseHealth } from "./config/database.js";

export const app = express();

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

app.disable("x-powered-by");
app.set("trust proxy", env.TRUST_PROXY);

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

const allowedOrigins = env.CORS_ORIGIN
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-ID"
    ]
  })
);

// ==========================================
// REQUEST LOGGING
// ==========================================

app.use(
  pinoHttp({
    logger,
    autoLogging: true,
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie"
    ]
  })
);

// ==========================================
// REQUEST BODY PROCESSING
// ==========================================

app.use(
  express.json({
    limit: "1mb"
  })
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb"
  })
);

// ==========================================
// BASIC SERVICE HEALTH
// ==========================================

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    service: env.APP_NAME,
    status: "operational",
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// DATABASE READINESS
// ==========================================

app.get(
  "/health/ready",
  async (_req: Request, res: Response) => {
    const databaseHealthy = await checkDatabaseHealth();

    const ready = databaseHealthy;

    res.status(ready ? 200 : 503).json({
      success: ready,
      service: env.APP_NAME,
      status: ready ? "ready" : "not_ready",
      dependencies: {
        database: databaseHealthy ? "available" : "unavailable"
      },
      timestamp: new Date().toISOString()
    });
  }
);

// ==========================================
// API INFORMATION
// ==========================================

app.get(env.API_BASE_PATH, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    service: env.APP_NAME,
    version: env.API_VERSION,
    message: "BEAST Performance and Accountability Engine API",
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: "RESOURCE_NOT_FOUND",
      message: "The requested API resource was not found."
    }
  });
});

// ==========================================
// CENTRALIZED ERROR HANDLER
// ==========================================

app.use(
  (
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    logger.error(
      { error },
      "Unhandled application error"
    );

    if (res.headersSent) {
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: isProduction
          ? "An internal server error occurred."
          : error instanceof Error
            ? error.message
            : "An unknown error occurred."
      }
    });
  }
);
