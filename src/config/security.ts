
import { env } from "./env.js";

const allowedOrigins = env.CORS_ORIGIN
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const securityConfig = Object.freeze({
  cors: Object.freeze({
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ] as const,
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-ID"
    ] as const,
    exposedHeaders: [
      "X-Request-ID",
      "RateLimit-Limit",
      "RateLimit-Remaining",
      "RateLimit-Reset"
    ] as const
  }),

  requestLimits: Object.freeze({
    jsonBody: "1mb",
    urlEncodedBody: "1mb"
  }),

  securityHeaders: Object.freeze({
    contentSecurityPolicy: env.NODE_ENV === "production",
    crossOriginResourcePolicy: "same-origin" as const,
    referrerPolicy: "no-referrer" as const,
    hidePoweredBy: true
  }),

  sensitiveFields: [
    "password",
    "token",
    "authorization",
    "residentReference",
    "dateOfBirth",
    "socialSecurityNumber",
    "medicalRecordNumber"
  ] as const
});

export function isAllowedOrigin(
  origin: string | undefined
): boolean {
  // Requests without an Origin header are not browser
  // cross-origin requests. Other controls still apply.
  if (!origin) {
    return true;
  }

  return allowedOrigins.includes(origin);
}

export function getAllowedOrigins(): readonly string[] {
  return Object.freeze([...allowedOrigins]);
}
