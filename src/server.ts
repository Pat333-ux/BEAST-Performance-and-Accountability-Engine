
import express, {
  type NextFunction,
  type Request,
  type Response
} from "express";

import cors from "cors";
import helmet from "helmet";
import pino from "pino";
import pinoHttp from "pino-http";

import { env, isProduction } from "./config/env.js";

const app = express();

const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie"
    ],
    censor: "[REDACTED]"
  }
});

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

app.disable("x-powered-by");
app.set("trust proxy", env.TRUST_PROXY);

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"]
  })
);

// ==========================================
// REQUEST PROCESSING
// ==========================================

app.use(
  pinoHttp({
    logger,
    autoLogging: true
  })
);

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
// APPLICATION HEALTH CHECK
// ==========================================

if (env.HEALTH_CHECK_ENABLED) {
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: env.APP_NAME,
      status: "operational",
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  });
}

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

// ==========================================
// SERVER STARTUP
// ==========================================

const server = app.listen(env.APP_PORT, env.APP_HOST, () => {
  logger.info(
    {
      application: env.APP_NAME,
      host: env.APP_HOST,
      port: env.APP_PORT,
      environment: env.NODE_ENV
    },
    "BEAST Performance and Accountability Engine started"
  );
});

server.requestTimeout = env.REQUEST_TIMEOUT_MS;
server.headersTimeout = env.REQUEST_TIMEOUT_MS + 5000;

// ==========================================
// CONTROLLED SHUTDOWN
// ==========================================

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  logger.info(
    { signal },
    "BEAST server shutdown initiated"
  );

  server.close((error) => {
    if (error) {
      logger.error(
        { error },
        "Server shutdown encountered an error"
      );

      process.exitCode = 1;
      return;
    }

    logger.info("BEAST server shutdown completed");
    process.exitCode = 0;
  });
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));

export { app, server, logger };
