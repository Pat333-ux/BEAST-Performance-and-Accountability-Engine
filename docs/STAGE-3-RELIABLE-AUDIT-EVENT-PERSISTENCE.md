
# Stage 3 — Reliable Audit-Event Persistence

## 1. Purpose

This document establishes the requirements for reliable, durable, and verifiable audit-event persistence within the BEAST Performance and Accountability Engine.

An accountability platform must be able to demonstrate what happened, when it happened, which authenticated identity or system performed the action, and whether the operation succeeded or failed.

Audit events must not silently disappear because of asynchronous processing failures, application restarts, database outages, or incomplete transactions.

This document defines implementation requirements. It does not certify that the existing audit implementation has passed verification.

## 2. Core Objectives

The audit persistence system must:

1. Reliably record security-relevant and business-critical actions.
2. Preserve event integrity.
3. Associate events with verified identities.
4. Record timestamps and correlation identifiers.
5. Prevent duplicate event processing where idempotency is required.
6. Preserve evidence across application restarts.
7. Detect incomplete or failed persistence.
8. Restrict unauthorized modification and deletion.
9. Support independent verification.
10. Maintain a documented retention policy.

## 3. Audit Event Categories

The system should distinguish the following event categories.

| Category | Examples |
|---|---|
| Authentication | Login, logout, failed login |
| Authorization | Permission granted or denied |
| Administration | Role and configuration changes |
| Measurement | Performance measurement created or corrected |
| Benchmark | Target created or revised |
| Accountability | Accountability event created or resolved |
| Alert | Alert generated, acknowledged, or closed |
| Reporting | Report generated or exported |
| Integration | External system submission or verification |
| Security | Suspicious activity or access-control failure |
| Data lifecycle | Retention or approved deletion event |

Each event must use a documented event classification.

## 4. Required Event Structure

A persisted audit event should contain:

```typescript
export interface AuditEventRecord {
  eventId: string;
  eventType: string;
  occurredAt: Date;
  recordedAt: Date;
  actorId: string | null;
  actorType: "USER" | "SERVICE" | "SYSTEM";
  action: string;
  resourceType: string;
  resourceId: string | null;
  agencyId: string | null;
  outcome: "SUCCESS" | "FAILURE" | "DENIED";
  correlationId: string;
  schemaVersion: number;
  metadata?: Record<string, unknown>;
}
```

This is an illustrative contract. Adapt it to the actual database schema and application types.

Do not store passwords, access tokens, refresh tokens, or unnecessary resident information in audit metadata.

## 5. Durable Persistence Requirements

Critical audit records must be written to durable storage.

An application must not treat an event as persisted merely because:

- A logging function was called.
- A message was placed in memory.
- An asynchronous task was scheduled.
- An HTTP response was returned.
- A message was sent without a durable acknowledgment.

The system must receive and verify confirmation that the audit record has been committed or durably accepted by an approved persistence mechanism.

## 6. Transactional Audit Persistence

When a business operation and its audit event must succeed together, use a database transaction.

Example conceptual workflow:

```text
BEGIN TRANSACTION

1. Validate operation.
2. Apply business data change.
3. Create audit event.
4. Commit transaction.

If any required step fails:
ROLL BACK TRANSACTION
```

Examples include:

- Creating a performance measurement.
- Updating an approved benchmark.
- Changing an administrative permission.
- Resolving an accountability event.
- Modifying a protected system configuration.

A successful business change must not be committed without its required audit record.

## 7. Transactional Outbox Pattern

Where audit events must be delivered asynchronously, evaluate a transactional outbox.

The outbox event must be written in the same transaction as the business operation.

A separate worker can then process pending events.

Required behavior:

1. Business operation begins.
2. Business record is updated.
3. Outbox event is inserted.
4. Transaction commits.
5. Worker retrieves pending events.
6. Event is delivered to durable audit storage.
7. Delivery status is updated.
8. Failed deliveries are retried.
9. Repeated delivery is handled idempotently.

An outbox worker must not delete unprocessed events merely because delivery failed.

## 8. Idempotency and Duplicate Prevention

Every audit event must have a unique event identifier.

Where delivery may be retried, the persistence system must support idempotent processing.

Requirements:

- Stable event ID.
- Unique database constraint.
- Duplicate detection.
- Safe retry behavior.
- Delivery status.
- Error tracking.

Repeated delivery of the same event must not create multiple logically identical audit records.

Different legitimate actions must not be incorrectly collapsed into one event.

## 9. Event Ordering

The system must distinguish event occurrence time from persistence time.

Required timestamps:

- `occurredAt`: when the action took place.
- `recordedAt`: when the event was durably recorded.

Where event order is important, use a documented ordering mechanism.

Do not rely solely on timestamps from unsynchronized application servers.

For distributed processing, use event identifiers, sequence information, or other reliable ordering metadata where appropriate.

## 10. Audit Integrity

Audit evidence must be protected against unauthorized alteration.

Controls should include:

- Restricted database write permissions.
- Separation between application and audit administration.
- Append-oriented event handling.
- Immutable or tamper-evident storage where appropriate.
- Integrity verification.
- Controlled retention operations.
- Documented access procedures.

If cryptographic hashes or chained event digests are used, document their algorithm, key management, verification process, and recovery limitations.

A hash alone does not prove that an event was truthful when originally submitted.

## 11. Failure Handling

The system must explicitly handle:

- Database unavailability.
- Transaction rollback.
- Outbox worker failure.
- Duplicate delivery.
- Invalid event structure.
- Storage exhaustion.
- Network interruption.
- Retry exhaustion.
- Corrupted event data.

Critical operations requiring audit evidence must fail safely when the required durable audit record cannot be guaranteed.

Noncritical telemetry may use a separate best-effort policy, but it must not be confused with required accountability evidence.

## 12. Retry and Dead-Letter Handling

Asynchronous delivery must use controlled retries.

The retry policy must define:

- Maximum attempts.
- Retry intervals.
- Backoff strategy.
- Maximum event age.
- Dead-letter conditions.
- Administrative review process.
- Recovery procedure.

Dead-letter events must remain available for investigation and controlled reprocessing.

A failed audit event must never be silently discarded.

## 13. Audit Access and Privacy

Access to audit records must be restricted.

Requirements include:

- Read-only reviewer permissions.
- Authorized administrative access.
- Agency scope restrictions where applicable.
- Export logging.
- Sensitive metadata filtering.
- Retention enforcement.
- Protection against unauthorized deletion.

Audit records should contain enough evidence to establish accountability without unnecessarily duplicating sensitive resident records.

## 14. Monitoring and Operational Alerts

Monitor:

- Pending outbox count.
- Oldest unprocessed event age.
- Failed persistence attempts.
- Retry count.
- Dead-letter count.
- Database write failures.
- Event processing latency.
- Duplicate-event rejection count.

Critical audit persistence failures must produce an operational alert.

Monitoring must not depend exclusively on the same failed storage path being monitored.

## 15. Audit Verification

Authorized reviewers should be able to verify:

- Event identity.
- Event type.
- Actor identity or system classification.
- Action.
- Resource reference.
- Timestamp.
- Outcome.
- Correlation identifier.
- Persistence status.
- Integrity verification result, where supported.

Verification procedures must not modify the original evidence.

## 16. Automated Test Requirements

Tests must cover:

1. Successful audit persistence.
2. Failed database writes.
3. Transaction rollback.
4. Business operation and audit atomicity.
5. Outbox event creation.
6. Successful asynchronous delivery.
7. Retry behavior.
8. Duplicate event handling.
9. Dead-letter processing.
10. Application restart recovery.
11. Event ordering.
12. Unauthorized modification attempts.
13. Sensitive metadata filtering.
14. Retention enforcement.
15. Persistence failure alerts.

Tests must verify both successful and failed processing paths.

## 17. Verification Register

| Verification | Status | Evidence |
|---|---|---|
| Event schema | Pending | Schema review |
| Durable storage | Pending | Persistence tests |
| Transactional behavior | Pending | Transaction tests |
| Outbox processing | Pending / N/A | Worker tests |
| Idempotency | Pending | Duplicate tests |
| Retry behavior | Pending | Failure tests |
| Dead-letter handling | Pending / N/A | Recovery tests |
| Event integrity | Pending | Integrity tests |
| Access restrictions | Pending | Authorization tests |
| Privacy filtering | Pending | Metadata tests |
| Monitoring | Pending | Alert tests |
| Restart recovery | Pending | Recovery evidence |

Allowed statuses:

- PASS
- FAIL
- BLOCKED
- NOT APPLICABLE
- NOT RUN

## 18. Definition of Done

Reliable audit persistence is complete only when:

- Required event types are defined.
- Event records have stable identifiers.
- Critical events are durably persisted.
- Required business and audit operations are transactionally consistent.
- Asynchronous delivery is recoverable where used.
- Duplicate delivery is controlled.
- Failed events remain traceable.
- Unauthorized modification is restricted.
- Sensitive information is protected.
- Monitoring identifies persistence failures.
- Automated tests pass.
- Verification evidence is retained.

## 19. Release Gate

No critical accountability workflow may be described as audit-verified until its required events are demonstrably durable and recoverable.

A scheduled logging operation is not proof of persistence.

A successful HTTP response is not proof of audit integrity.

BEAST must be able to demonstrate that critical actions leave a reliable and reviewable evidence record.

---

**BEAST Performance and Accountability Engine**

Stage 3 — Actual Implementation and Verification

Document classification: Audit and Data Integrity Engineering Standard  
Status: Implementation Requirements  
Verification status: Pending actual implementation and testing
