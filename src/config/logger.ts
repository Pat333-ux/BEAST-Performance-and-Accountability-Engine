
import pino, { type Logger, type LoggerOptions } from "pino";

import { env, isDevelopment, isProduction } from "./env.js";

const sensitiveFields = [
  "password",
  "token",
  "accessToken",
  "refreshToken",
  "secret",
  "apiKey",
  "authorization",
  "cookie",
  "residentName",
  "residentEmail",
  "residentAddress",
  "dateOfBirth",
  "socialSecurityNumber",
  "medicalRecordNumber"
];

const loggerOptions: LoggerOptions = {
  level: env.LOG_LEVEL,

  formatters: {
    level(label) {
      return {
        level: label
      };
    },

    bindings(bindings) {
      return {
        service: env.APP_NAME,
        environment: env.NODE_ENV,
        ...bindings
      };
    }
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: sensitiveFields.flatMap((field) => [
      field,
      `*.${field}`,
      `*.*.${field}`
    ]),
    censor: "[REDACTED]"
  },

  base: {
    service: env.APP_NAME,
    environment: env.NODE_ENV
  }
};

export const logger: Logger = pino(loggerOptions);

export const securityLogger = logger.child({
  component: "security"
});

export const auditLogger = logger.child({
  component: "audit"
});

export const performanceLogger = logger.child({
  component: "performance"
});

export const databaseLogger = logger.child({
  component: "database"
});

export const integrationLogger = logger.child({
  component: "integration"
});

export function logError(
  message: string,
  error: unknown,
  context?: Record<string, unknown>
): void {
  logger.error(
    {
      ...context,
      error:
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
              stack: isDevelopment ? error.stack : undefined
            }
          : String(error)
    },
    message
  );
}

export function logSecurityEvent(
  event: string,
  context?: Record<string, unknown>
): void {
  securityLogger.warn(
    {
      event,
      ...context
    },
    "Security event recorded"
  );
}

export function logPerformanceEvent(
  operation: string,
  durationMs: number,
  context?: Record<string, unknown>
): void {
  performanceLogger.info(
    {
      operation,
      durationMs,
      ...context
    },
    "Performance measurement recorded"
  );
}

export const loggingEnvironment = Object.freeze({
  production: isProduction,
  development: isDevelopment,
  level: env.LOG_LEVEL,
  format: env.LOG_FORMAT
});
