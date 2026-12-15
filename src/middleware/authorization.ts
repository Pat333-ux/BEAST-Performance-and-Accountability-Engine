
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler
} from "express";

import type {
  AuthenticatedPrincipal
} from "./authentication.js";

export const BEAST_ROLES = {
  RESIDENT: "resident",
  SERVICE_WORKER: "service_worker",
  AGENCY_MANAGER: "agency_manager",
  AUDITOR: "auditor",
  EXECUTIVE_ADMIN: "executive_admin",
  SYSTEM_ADMIN: "system_admin"
} as const;

export type BeastRole =
  (typeof BEAST_ROLES)[keyof typeof BEAST_ROLES];

export const BEAST_PERMISSIONS = {
  READ_OWN_RECORDS: "resident:records:read_own",
  SUBMIT_REQUEST: "resident:requests:create",
  READ_ASSIGNED_CASES: "cases:read_assigned",
  UPDATE_ASSIGNED_CASES: "cases:update_assigned",
  READ_AGENCY_REPORTS: "agency:reports:read",
  MANAGE_AGENCY_PROGRAMS: "agency:programs:manage",
  READ_AUDIT_RECORDS: "audit:records:read",
  EXPORT_PERFORMANCE_DATA: "performance:data:export",
  MANAGE_SYSTEM_CONFIGURATION: "system:configuration:manage",
  MANAGE_ACCESS_POLICIES: "system:access:manage"
} as const;

export type BeastPermission =
  (typeof BEAST_PERMISSIONS)[keyof typeof BEAST_PERMISSIONS];

export interface AuthorizationPolicy {
  roles?: BeastRole[];
  permissions?: BeastPermission[];
  requireAllPermissions?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      principal?: AuthenticatedPrincipal;
    }
  }
}

function forbidden(
  req: Request,
  res: Response
): void {
  res.status(403).json({
    success: false,
    error: {
      code: "ACCESS_DENIED",
      message: "You do not have permission to perform this operation.",
      requestId: req.requestId || "unavailable"
    }
  });
}

function isAuthenticated(
  req: Request
): req is Request & { principal: AuthenticatedPrincipal } {
  return Boolean(req.principal?.subject);
}

export function authorize(
  policy: AuthorizationPolicy
): RequestHandler {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!isAuthenticated(req)) {
      res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication is required.",
          requestId: req.requestId || "unavailable"
        }
      });
      return;
    }

    const principal = req.principal;

    if (policy.roles?.length) {
      const hasRole = policy.roles.some((role) =>
        principal.roles.includes(role)
      );

      if (!hasRole) {
        forbidden(req, res);
        return;
      }
    }

    if (policy.permissions?.length) {
      const hasPermissions = policy.requireAllPermissions
        ? policy.permissions.every((permission) =>
            principal.scopes.includes(permission)
          )
        : policy.permissions.some((permission) =>
            principal.scopes.includes(permission)
          );

      if (!hasPermissions) {
        forbidden(req, res);
        return;
      }
    }

    next();
  };
}

export function requireRole(
  ...roles: BeastRole[]
): RequestHandler {
  return authorize({ roles });
}

export function requirePermission(
  ...permissions: BeastPermission[]
): RequestHandler {
  return authorize({
    permissions,
    requireAllPermissions: true
  });
}

export function requireAnyPermission(
  ...permissions: BeastPermission[]
): RequestHandler {
  return authorize({
    permissions,
    requireAllPermissions: false
  });
}
