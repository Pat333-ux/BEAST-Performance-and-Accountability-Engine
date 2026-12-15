
import { database } from "../../config/database.js";

export type AuditAction =
  | "AUTHENTICATION_SUCCESS"
  | "AUTHENTICATION_FAILURE"
  | "ACCESS_DENIED"
  | "RECORD_CREATED"
  | "RECORD_UPDATED"
  | "RECORD_VIEWED"
  | "RECORD_EXPORTED"
  | "ADMINISTRATIVE_ACTION"
  | "PERMISSION_CHANGED"
  | "SYSTEM_CONFIGURATION_CHANGED"
  | "PERFORMANCE_REPORT_CREATED"
  | "ALERT_GENERATED";

export interface RecordAuditEventInput {
  actorId?: string;
  action: AuditAction;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  requestId?: string;
  source?: string;
}

export interface AuditEventResult {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actorId: string | null;
  createdAt: Date;
}

const MAX_METADATA_LENGTH = 10_000;

function validateInput(
  input: RecordAuditEventInput
): void {
  if (!input.action.trim()) {
    throw new Error("Audit action is required.");
  }

  if (!input.entityType.trim()) {
    throw new Error("Audit entity type is required.");
  }

  if (input.actorId && input.actorId.length > 255) {
    throw new Error("Audit actor identifier is too long.");
  }

  if (input.entityType.length > 100) {
    throw new Error("Audit entity type is too long.");
  }

  if (input.entityId && input.entityId.length > 255) {
    throw new Error("Audit entity identifier is too long.");
  }

  if (input.requestId && input.requestId.length > 255) {
    throw new Error("Audit request identifier is too long.");
  }

  if (input.source && input.source.length > 100) {
    throw new Error("Audit source is too long.");
  }

  const metadataLength = JSON.stringify(
    input.metadata ?? {}
  ).length;

  if (metadataLength > MAX_METADATA_LENGTH) {
    throw new Error("Audit metadata exceeds the permitted size.");
  }
}

export async function recordAuditEvent(
  input: RecordAuditEventInput
): Promise<AuditEventResult> {
  validateInput(input);

  const event = await database.auditEvent.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: {
        ...(input.metadata ?? {}),
        requestId: input.requestId,
        source: input.source ?? "BEAST_APPLICATION"
      }
    },
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      actorId: true,
      createdAt: true
    }
  });

  return {
    id: event.id,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId,
    actorId: event.actorId,
    createdAt: event.createdAt
  };
}

export async function getAuditEvents(input: {
  actorId?: string;
  action?: AuditAction;
  entityType?: string;
  entityId?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}): Promise<AuditEventResult[]> {
  const limit = input.limit ?? 100;

  if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
    throw new Error("Audit query limit must be between 1 and 500.");
  }

  if (
    input.startDate &&
    Number.isNaN(input.startDate.getTime())
  ) {
    throw new Error("Invalid audit start date.");
  }

  if (
    input.endDate &&
    Number.isNaN(input.endDate.getTime())
  ) {
    throw new Error("Invalid audit end date.");
  }

  if (
    input.startDate &&
    input.endDate &&
    input.startDate > input.endDate
  ) {
    throw new Error("Audit start date cannot follow end date.");
  }

  const events = await database.auditEvent.findMany({
    where: {
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      createdAt: {
        gte: input.startDate,
        lte: input.endDate
      }
    },
    orderBy: {
      createdAt: "desc"
    },
    take: limit,
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      actorId: true,
      createdAt: true
    }
  });

  return events;
}
