
import { Router } from "express";

import { performanceRouter } from "./performance-routes.js";

export const apiRouter = Router();

/**
 * Central BEAST API route registry.
 *
 * All division routers should be registered here
 * using their assigned API namespace.
 */

// Performance and Accountability Engine
apiRouter.use(
  "/performance",
  performanceRouter
);

/**
 * API service discovery.
 *
 * Lists the currently registered API divisions.
 */
apiRouter.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "BEAST System 3.0",
    apiVersion: "v1",
    registeredDivisions: [
      {
        name: "Performance and Accountability Engine",
        path: "/performance",
        status: "registered"
      }
    ],
    architecture: {
      routing: "centralized",
      modular: true,
      versioned: true
    },
    timestamp: new Date().toISOString()
  });
});
