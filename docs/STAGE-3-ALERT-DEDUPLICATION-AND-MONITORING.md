
# Stage 3 — Alert Deduplication and Monitoring

## 1. Purpose

This document defines the implementation and verification requirements for
reliable alert generation, duplicate prevention, alert lifecycle management,
and operational monitoring within the BEAST Performance and Accountability
Engine.

The objectives are to:

- Prevent duplicate alerts for the same underlying condition.
- Separate alert generation from dashboard read operations.
- Preserve a reliable history of alert creation and status changes.
- Support acknowledgment, assignment, escalation, and resolution.
- Prevent notification retries from creating duplicate notifications.
- Monitor alert processing and delivery failures.
- Enforce agency-level and role-based access restrictions.
- Protect resident information in alert records and notifications.

This document establishes requirements. It does not claim that these
capabilities have already been implemented or verified.

## 2. Core Design Principles

The alert system MUST follow these principles:

1. Deterministic alert identity.
2. Idempotent alert creation.
3. Durable persistence.
4. Explicit lifecycle transitions.
5. Auditable state changes.
6. Separation of reads and writes.
7. Least-privilege access.
8. Resident privacy protection.
9. Observable failure handling.
10. Human accountability for consequential actions.

An alert is an operational signal. It is not, by itself, a determination
of benefit eligibility, legal status, fraud, or resident misconduct.

## 3. Alert Event Lifecycle

Every alert MUST have a defined lifecycle.

Proposed lifecycle:

- DETECTED
- OPEN
- ACKNOWLEDGED
- ASSIGNED
- ESCALATED
- RESOLVED
- CLOSED
- REOPENED

The implementation MUST define which transitions are permitted.

Example transition rules:

| Current State | Requested State | Requirement |
|---|---|---|
| DETECTED | OPEN | Create or persist alert |
| OPEN | ACKNOWLEDGED | Authorized user acknowledges |
| ACKNOWLEDGED | ASSIGNED | Assign responsible operator |
| ASSIGNED | ESCALATED | Escalation criteria satisfied |
| OPEN | RESOLVED | Authorized resolution |
| ASSIGNED | RESOLVED | Authorized resolution |
| RESOLVED | CLOSED | Closure requirements satisfied |
| CLOSED | REOPENED | Authorized reopening with reason |

Invalid transitions MUST be rejected and recorded.

## 4. Deterministic Alert Identity

The system MUST generate a stable fingerprint for each alert condition.

A fingerprint SHOULD use normalized values representing:

- Alert rule identifier.
- Agency or organizational scope.
- Affected resource identifier.
- Metric identifier.
- Reporting period.
- Rule or policy version.
- Relevant condition identifier.

Example conceptual fingerprint:

    SHA256(
      ruleId +
      agencyId +
      resourceId +
      metricId +
      reportingPeriod +
      ruleVersion
    )

The actual implementation MUST use canonical serialization before hashing.

The fingerprint MUST NOT include unnecessary resident-identifying information.

The fingerprint MUST distinguish genuinely different reporting periods
and different rule versions when those differences change the meaning of
an alert.

## 5. Deduplication and Idempotent Generation

Alert generation MUST be safe to retry.

Required controls:

- Database uniqueness constraint on the applicable alert fingerprint.
- Idempotency key for alert-generation requests.
- Atomic persistence of alert creation.
- Concurrency-safe duplicate handling.
- Defined behavior when an alert already exists.
- Audit record for meaningful changes to an existing alert.

Repeated processing of the same condition MUST NOT create multiple active
alerts for the same fingerprint.

The system MUST distinguish between:

1. Repeated detection of an existing condition.
2. A changed condition requiring an update.
3. A new reporting period.
4. A new rule version.
5. A previously resolved condition that has genuinely returned.

A returning condition MAY reopen an alert or create a new linked alert,
according to an explicitly approved lifecycle policy.

## 6. Separate Alert Generation from Dashboard Reads

Dashboard GET requests MUST NOT independently create alerts or modify
accountability records.

Required architectural separation:

- Alert evaluation service: evaluates eligible source measurements.
- Alert persistence service: creates or updates alert records.
- Notification service: delivers approved notifications.
- Dashboard query service: reads existing alert records.
- Audit service: records significant alert operations.

A dashboard request MUST NOT trigger uncontrolled alert generation.

Alert generation SHOULD be initiated through a scheduled worker, an
explicit domain event, or an authorized operational command.

Read endpoints MUST remain read-only unless an explicitly documented
business operation requires otherwise.

## 7. Severity and Priority

Severity and operational priority MUST be separate concepts.

Proposed severity levels:

- INFORMATIONAL
- LOW
- MODERATE
- HIGH
- CRITICAL

Severity describes the significance of the underlying condition.

Priority describes how quickly an authorized operator should respond.

The system MUST define:

- Severity assignment rules.
- Priority calculation rules.
- Escalation thresholds.
- Human review requirements.
- Rules for reducing severity.
- Rules for closing critical alerts.

A critical alert MUST NOT be silently suppressed by routine deduplication
or notification cooldown rules.

Automated severity classification MUST be explainable and reviewable.

## 8. Acknowledgment and Assignment

Authorized operators MUST be able to:

- View alerts within their permitted scope.
- Acknowledge an alert.
- Assign an alert to an authorized operator or team.
- Record an acknowledgment timestamp.
- Record assignment history.
- Add an operational note without exposing unnecessary resident data.

Every acknowledgment and assignment MUST record:

- Alert identifier.
- Acting user or service identity.
- Previous state.
- New state.
- Timestamp.
- Reason or supporting note when required.

Unauthorized users MUST NOT change alert ownership or status.

## 9. Escalation

Escalation rules MUST be explicit and configurable.

Potential escalation inputs include:

- Severity.
- Priority.
- Time since creation.
- Time since acknowledgment.
- Time remaining before an applicable deadline.
- Failed delivery attempts.
- Unresolved operational dependencies.

Escalation MUST be recorded as an auditable event.

The system MUST NOT invent statutory deadlines or treat an internal service
target as a legal deadline.

Escalation policies MUST identify the responsible operational authority.

## 10. Resolution and Reopening

An alert MUST NOT be marked resolved without a documented resolution action.

Resolution records SHOULD include:

- Resolution category.
- Resolution timestamp.
- Authorized actor.
- Supporting explanation.
- Related evidence reference, if applicable.

Sensitive supporting evidence SHOULD remain in its authorized source
system rather than being copied into an alert notification.

Reopening MUST require an authorized action or a documented automated
rule with human review where appropriate.

The system MUST preserve the previous resolution history.

## 11. Suppression and Cooldown Controls

Suppression and cooldown mechanisms MUST reduce noise without hiding
important events.

Required controls:

- Rule-specific cooldown periods.
- Documented suppression reasons.
- Expiration timestamps for temporary suppression.
- Audit records for suppression changes.
- Critical-alert bypass rules.
- Monitoring for excessive suppression.

Suppression MUST NOT erase an alert or its history.

A suppressed notification MUST remain distinguishable from an alert that
was never generated.

## 12. Notification Reliability

Notification delivery MUST be separate from alert creation.

The notification system SHOULD support:

- Durable delivery queue.
- Idempotent notification identifiers.
- Retry policy with bounded backoff.
- Maximum retry count.
- Failed-delivery state.
- Dead-letter handling.
- Delivery timestamps.
- Provider response metadata.
- Operational retry controls.

A failed notification MUST NOT cause the underlying alert to disappear.

Retrying a notification MUST NOT send duplicate messages when the delivery
provider supports idempotency or equivalent deduplication.

Notifications MUST contain only the minimum information needed by the
authorized recipient.

## 13. Alert Storm Protection

The platform MUST detect and control excessive alert volume.

Monitoring SHOULD include:

- Alerts generated per minute.
- Alerts generated per rule.
- Duplicate generation attempts.
- Failed alert persistence.
- Notification retry volume.
- Escalation volume.
- Reopened alert volume.
- Suppressed alert volume.

Potential controls:

- Per-rule generation limits.
- Queue backpressure.
- Worker concurrency limits.
- Circuit breakers for failing notification providers.
- Operational warning thresholds.

Critical events MUST remain observable during alert-volume protection.

Any rate-limiting behavior MUST be documented and auditable.

## 14. Agency and Tenant Isolation

Every alert query and mutation MUST enforce organizational scope.

Required checks:

- Agency-scoped alert visibility.
- Resource-level authorization.
- Role-based action permissions.
- Deny-by-default behavior.
- Explicit cross-agency access authorization.
- Auditing of privileged access.

An operator from one agency MUST NOT obtain another agency's restricted
alerts by changing an identifier in an API request.

Executive and oversight access MUST follow separately approved permissions
and applicable privacy requirements.

## 15. Resident Privacy

Alert records MUST avoid unnecessary personal information.

Required safeguards:

- Use internal resource references where practical.
- Avoid unnecessary names, addresses, and sensitive case details.
- Restrict alert descriptions to operationally necessary information.
- Protect notification content.
- Apply retention and deletion policies.
- Audit sensitive record access.
- Prevent resident information from appearing in application logs.

Alert metadata MUST NOT become an unprotected duplicate resident database.

## 16. Monitoring and Operational Health

The alert subsystem SHOULD expose measurable operational signals.

Recommended metrics:

| Metric | Purpose |
|---|---|
| alert_generation_total | Total alert-generation attempts |
| alert_created_total | Successfully created alerts |
| alert_duplicate_total | Deduplication events |
| alert_persistence_failure_total | Failed database persistence |
| alert_processing_duration | Processing latency |
| alert_open_count | Current open alert volume |
| alert_escalation_total | Escalation activity |
| notification_delivery_total | Delivery attempts |
| notification_failure_total | Failed deliveries |
| notification_retry_total | Retried deliveries |
| alert_queue_depth | Pending alert workload |

Metrics MUST avoid personally identifying information.

Health checks SHOULD distinguish:

- Process health.
- Database connectivity.
- Alert worker health.
- Queue availability.
- Notification provider availability.

A healthy API process MUST NOT be interpreted as proof that every alert
and notification subsystem is operational.

## 17. Service-Level Objectives

The project MUST establish measurable service objectives before
production acceptance.

Potential objectives include:

- Alert processing latency.
- Alert persistence success rate.
- Notification delivery success rate.
- Queue recovery time.
- Duplicate active-alert rate.
- Monitoring availability.

Numerical targets MUST be approved using actual workload measurements
and operational capacity.

Targets MUST NOT be presented as achieved performance until supported
by measured evidence.

## 18. API Behavior

The implementation SHOULD provide clearly separated operations.

Illustrative endpoints:

    GET    /api/v1/alerts
    GET    /api/v1/alerts/:id
    POST   /api/v1/alerts/evaluate
    POST   /api/v1/alerts/:id/acknowledge
    POST   /api/v1/alerts/:id/assign
    POST   /api/v1/alerts/:id/escalate
    POST   /api/v1/alerts/:id/resolve
    POST   /api/v1/alerts/:id/reopen

These are proposed endpoint contracts, not confirmation that the routes
currently exist.

Every mutation MUST validate identity, permission, organizational scope,
input data, and lifecycle transition.

## 19. Audit Requirements

The system MUST preserve an audit history for:

- Alert creation.
- Duplicate detection where operationally significant.
- Severity and priority changes.
- Acknowledgment.
- Assignment.
- Escalation.
- Suppression.
- Resolution.
- Closure.
- Reopening.
- Notification delivery failure and recovery.
- Privileged access.

Audit records SHOULD contain:

- Event identifier.
- Alert identifier.
- Event type.
- Actor identity.
- Timestamp.
- Previous and new state where applicable.
- Reason or correlation reference.
- Trace or correlation identifier.

Audit events MUST be persisted through the approved durable audit
architecture established in Stage 3.

## 20. Verification and Test Matrix

The implementation MUST be tested against the following scenarios.

| Test ID | Scenario | Expected Result |
|---|---|---|
| ALT-001 | Same condition processed twice | One active alert |
| ALT-002 | Concurrent duplicate processing | One active alert |
| ALT-003 | Different reporting periods | Distinct alerts when required |
| ALT-004 | Different rule versions | Correct version-aware behavior |
| ALT-005 | Worker retry | No duplicate alert |
| ALT-006 | Application restart | Persisted alerts remain available |
| ALT-007 | Dashboard GET request | No alert creation side effect |
| ALT-008 | Invalid lifecycle transition | Rejected and audited |
| ALT-009 | Unauthorized acknowledgment | Denied |
| ALT-010 | Unauthorized agency access | Denied |
| ALT-011 | Notification provider failure | Alert remains persisted |
| ALT-012 | Notification retry | Duplicate delivery prevented where supported |
| ALT-013 | Critical alert during cooldown | Critical event remains observable |
| ALT-014 | Suppression expiration | Rule resumes according to policy |
| ALT-015 | Alert reopening | Prior history retained |
| ALT-016 | Excessive alert volume | Controls activate and are observable |
| ALT-017 | Sensitive information in logs | No unnecessary resident data |
| ALT-018 | Audit persistence failure | Failure is detected and handled |

Tests MUST use isolated test data and must not send real resident
notifications.

## 21. Evidence Register

The implementation team MUST retain:

- Alert schema and migration evidence.
- Unique constraint verification.
- Deduplication test results.
- Concurrency test results.
- Lifecycle transition test results.
- Authorization test results.
- Notification retry evidence.
- Dashboard read-only verification.
- Monitoring configuration.
- Operational failure simulations.
- Audit persistence evidence.
- Code review and approval records.

Each evidence item MUST identify the tested software version and date.

## 22. Acceptance Criteria

This work item is eligible for acceptance only when:

1. Alert identity is deterministic.
2. Duplicate creation is prevented under concurrent execution.
3. Dashboard reads do not create alerts.
4. Alert lifecycle transitions are enforced.
5. Unauthorized state changes are rejected.
6. Notification retries are controlled.
7. Critical alerts remain observable.
8. Agency isolation is tested.
9. Resident privacy safeguards are tested.
10. Audit history is durable.
11. Monitoring signals are available.
12. Test evidence is reviewed and retained.

Unverified requirements MUST remain open.

## 23. Final Engineering Standard

The BEAST alert subsystem must provide dependable operational awareness
without producing duplicate work, concealing important conditions,
exposing resident information, or allowing unauthorized changes.

Every alert must have a traceable reason for existing, an authorized
operational path, and a verifiable history.

Reliability is demonstrated through implementation, testing, monitoring,
and retained evidence—not through documentation alone.

**Stage 3 objective:** Establish an alerting and monitoring subsystem
that is deterministic, auditable, privacy-conscious, and resilient under
normal operation and failure conditions.
