
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler
} from "express";

export interface AuthenticatedPrincipal {
  subject: string;
  issuer: string;
  roles: string[];
  scopes: string[];
}

export interface AuthenticationResult {
  authenticated: boolean;
  principal?: AuthenticatedPrincipal;
}

export type TokenVerifier = (
  token: string
) => Promise<AuthenticationResult>;

declare global {
  namespace Express {
    interface Request {
      principal?: AuthenticatedPrincipal;
    }
  }
}

function unauthorized(
  res: Response,
  req: Request,
  message = "Authentication is required."
): void {
  res.status(401).json({
    success: false,
    error: {
      code: "UNAUTHENTICATED",
      message,
      requestId: req.requestId || "unavailable"
    }
  });
}

function extractBearerToken(
  authorization: string | undefined
): string | null {
  if (!authorization) {
    return null;
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  return match?.[1] ?? null;
}

export function createAuthenticationMiddleware(
  verifyToken: TokenVerifier
): RequestHandler {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const token = extractBearerToken(
      req.headers.authorization
    );

    if (!token) {
      unauthorized(res, req);
      return;
    }

    try {
      const result = await verifyToken(token);

      if (
        !result.authenticated ||
        !result.principal ||
        !result.principal.subject ||
        !result.principal.issuer
      ) {
        unauthorized(
          res,
          req,
          "The supplied credentials could not be verified."
        );
        return;
      }

      req.principal = Object.freeze({
        subject: result.principal.subject,
        issuer: result.principal.issuer,
        roles: Object.freeze([
          ...result.principal.roles
        ]) as unknown as string[],
        scopes: Object.freeze([
          ...result.principal.scopes
        ]) as unknown as string[]
      });

      next();
    } catch {
      // Do not expose token contents or verification details.
      res.status(401).json({
        success: false,
        error: {
          code: "AUTHENTICATION_FAILED",
          message: "Authentication could not be completed.",
          requestId: req.requestId || "unavailable"
        }
      });
    }
  };
}

export const requireAuthentication: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.principal) {
    unauthorized(res, req);
    return;
  }

  next();
};
