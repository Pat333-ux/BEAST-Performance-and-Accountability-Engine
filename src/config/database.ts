
import { PrismaClient } from "@prisma/client";

import { databaseLogger } from "./logger.js";

let databaseConnected = false;
let databaseConnecting: Promise<void> | null = null;

export const database = new PrismaClient({
  log: ["error", "warn"],
  errorFormat: "minimal"
});

/**
 * Establish PostgreSQL connectivity.
 */
export async function connectDatabase(): Promise<void> {
  if (databaseConnected) {
    return;
  }

  if (databaseConnecting) {
    return databaseConnecting;
  }

  databaseConnecting = (async () => {
    try {
      await database.$connect();

      databaseConnected = true;

      databaseLogger.info(
        "PostgreSQL database connection established"
      );
    } catch (error) {
      databaseLogger.error(
        {
          error:
            error instanceof Error
              ? error.message
              : "Unknown database connection error"
        },
        "PostgreSQL connection failed"
      );

      throw new Error(
        "BEAST database initialization failed."
      );
    } finally {
      databaseConnecting = null;
    }
  })();

  return databaseConnecting;
}

/**
 * Verify database availability.
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await database.$queryRaw`SELECT 1`;

    return true;
  } catch (error) {
    databaseLogger.error(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown database health error"
      },
      "Database health verification failed"
    );

    return false;
  }
}

/**
 * Retrieve database connection status.
 */
export function isDatabaseConnected(): boolean {
  return databaseConnected;
}

/**
 * Gracefully disconnect PostgreSQL.
 */
export async function disconnectDatabase(): Promise<void> {
  if (!databaseConnected && !databaseConnecting) {
    return;
  }

  try {
    if (databaseConnecting) {
      await databaseConnecting;
    }

    await database.$disconnect();

    databaseConnected = false;

    databaseLogger.info(
      "PostgreSQL database connection closed"
    );
  } catch (error) {
    databaseLogger.error(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown database shutdown error"
      },
      "Database disconnection failed"
    );

    throw new Error(
      "BEAST database shutdown encountered an error."
    );
  }
}

/**
 * Execute a database availability verification.
 */
export async function verifyDatabaseConnection(): Promise<{
  connected: boolean;
  timestamp: string;
}> {
  const connected = await checkDatabaseHealth();

  return {
    connected,
    timestamp: new Date().toISOString()
  };
}
