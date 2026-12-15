
import { z } from "zod";

const booleanFromEnv = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  APP_NAME: z
    .string()
    .min(1)
    .default("BEAST-Performance-and-Accountability-Engine"),

  APP_PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  APP_HOST: z.string().min(1).default("127.0.0.1"),

  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (value) =>
        value.startsWith("postgresql://") ||
        value.startsWith("postgres://"),
      "DATABASE_URL must use PostgreSQL"
    ),

  API_VERSION: z.string().min(1).default("v1"),

  API_BASE_PATH: z.string().startsWith("/").default("/api/v1"),

  REQUEST_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(120000)
    .default(30000),

  CORS_ORIGIN: z.string().default("http://localhost:3000"),

  TRUST_PROXY: booleanFromEnv,

  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),

  LOG_FORMAT: z.enum(["json", "pretty"]).default("json"),

  METRICS_ENABLED: booleanFromEnv.default(true),

  HEALTH_CHECK_ENABLED: booleanFromEnv.default(true),

  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .default(60000),

  RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .min(1)
    .default(100),

  DATABASE_CONNECTION_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(120000)
    .default(10000),

  AUDIT_LOGGING_ENABLED: booleanFromEnv.default(true),

  AUDIT_RETENTION_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .default(365),

  DATA_MINIMIZATION_ENABLED: booleanFromEnv.default(true),

  SENSITIVE_DATA_LOGGING: booleanFromEnv,

  DEBUG_MODE: booleanFromEnv
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));

  console.error("BEAST environment configuration is invalid:", errors);

  throw new Error(
    "BEAST startup aborted: environment configuration validation failed."
  );
}

export const env = Object.freeze(result.data);

export type EnvironmentConfig = typeof env;

export const isProduction = env.NODE_ENV === "production";

export const isDevelopment = env.NODE_ENV === "development";

export const isTest = env.NODE_ENV === "test";
