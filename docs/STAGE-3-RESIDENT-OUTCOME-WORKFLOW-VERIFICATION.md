
# Stage 3 — Resident Outcome Workflow Verification

## 1. Purpose

This document defines the implementation and verification requirements
for resident-centered service workflows within the BEAST Performance and
Accountability Engine.

The goal is to establish a consistent, auditable process for tracking
service requests and their progress without confusing administrative
activity with successful resident outcomes.

The workflow MUST support:

- Resident intake.
- Household and service-need assessment.
- Consent and authorization tracking.
- Eligibility-related referral without unauthorized determinations.
- Agency and provider coordination.
- Assignment of service responsibilities.
- Action and deadline tracking.
- Resident communication.
- Follow-up.
- Outcome documentation.
- Escalation of unresolved operational barriers.
- Privacy and audit protections.

This specification does not establish that any agency has partnered
with or authorized BEAST.

## 2. Core Resident-Service Principles

The workflow MUST follow these principles:

1. Resident-centered service delivery.
2. Clear responsibility for each operational action.
3. Accurate and traceable status information.
4. Data minimization.
5. Explicit consent where required.
6. Human review of consequential decisions.
7. No unsupported claims of service completion.
8. Transparent treatment of unresolved needs.
9. Accessible communication.
10. Preservation of audit evidence.

BEAST MUST distinguish between a service referral, an agency response,
an approved service, and a verified resident outcome.

These are different events and MUST NOT be represented as equivalent.

## 3. Standard Workflow

The proposed workflow consists of the following stages:

1. Intake received.
2. Intake validation.
3. Resident needs identified.
4. Consent and authorization reviewed.
5. Service plan established.
6. Referral prepared.
7. Referral transmitted through an authorized channel.
8. Referral acknowledgment recorded.
9. Responsible party assigned.
10. Follow-up scheduled.
11. Service response documented.
12. Outcome verified or marked unresolved.
13. Case or service episode closed according to policy.

Each stage MUST have defined entry conditions and exit conditions.

## 4. Intake Requirements

Intake MUST capture only information necessary for the requested service.

Potential intake information includes:

- Resident or household reference.
- Requested service category.
- Contact preference.
- Relevant household circumstances.
- Requested assistance.
- Urgency indicators.
- Intake source.
- Date received.
- Consent status where applicable.

Sensitive information MUST NOT be collected merely because the platform
is capable of storing it.

The intake process MUST support incomplete submissions where permitted
and clearly identify missing required information.

The system MUST NOT silently convert missing information into an
assumption about resident circumstances.

## 5. Intake Validation

Every intake submission MUST pass defined validation rules.

Validation SHOULD include:

- Required-field checks.
- Format checks.
- Duplicate-submission detection.
- Date validation.
- Service-category validation.
- Authorization checks.
- Consent requirements.
- Safe handling of attachments.
- Malformed-input rejection.

A rejected submission MUST have an understandable reason that does not
unnecessarily expose sensitive system details.

Duplicate detection MUST NOT automatically delete or merge records
without an approved process.

## 6. Resident Needs Assessment

The assessment workflow SHOULD allow authorized personnel to record
identified service needs.

Potential categories include:

- Housing stability.
- Food assistance.
- Healthcare access.
- Utility assistance.
- Transportation.
- Employment support.
- Family support.
- Emergency assistance.
- Other approved community services.

These categories describe requested or identified assistance.
They do not establish eligibility for any public program.

The system MUST record the source and date of an assessment.

Automated suggestions MUST be identified as suggestions and remain
subject to authorized human review.

## 7. Consent and Authorization

The platform MUST distinguish between:

- Consent to collect information.
- Consent to use information for a specified purpose.
- Consent to share information.
- Legal authority to disclose information.
- Authorization to act on behalf of a resident.

These concepts MUST NOT be treated as interchangeable.

The system SHOULD record:

- Consent or authorization type.
- Scope.
- Date obtained.
- Expiration where applicable.
- Source of authorization.
- Revocation status.
- Responsible actor.

The platform MUST NOT transmit protected resident information to an
external organization without an appropriate legal basis and approved
sharing process.

Revoked or expired permissions MUST be enforced by subsequent workflows.

## 8. Service Planning

An authorized service plan SHOULD identify:

- Resident-stated need.
- Proposed service category.
- Desired next action.
- Responsible organization or internal team.
- Assigned operator.
- Expected follow-up date.
- Applicable urgency.
- Dependencies.
- Current status.

The service plan MUST distinguish between resident preferences,
operational recommendations, and confirmed commitments.

An estimated completion date MUST NOT be represented as a guaranteed
service date.

## 9. Referral Management

Referral records MUST identify:

- Referral identifier.
- Related service episode.
- Requested service.
- Intended recipient organization.
- Referral creation timestamp.
- Authorized transmission method.
- Consent or disclosure basis.
- Current referral status.
- Acknowledgment information.
- Follow-up requirements.

Proposed referral states:

- DRAFT
- READY_FOR_REVIEW
- APPROVED
- SENT
- ACKNOWLEDGED
- ACCEPTED
- DECLINED
- PENDING_INFORMATION
- COMPLETED
- CANCELLED
- FAILED

A referral MUST NOT be marked SENT unless the transmission process
provides evidence that the approved channel accepted the submission
for delivery.

A referral MUST NOT be marked ACCEPTED merely because it was sent.

## 10. Agency and Provider Coordination

Coordination MUST be based on verified authority and approved channels.

The system MUST distinguish:

- Internal BEAST assignment.
- Proposed external referral.
- Confirmed external recipient.
- Referral acknowledgment.
- Confirmed service acceptance.
- Verified service delivery.

The existence of an organization in a directory MUST NOT imply an
active partnership or agreement.

External integration MUST require documented technical and legal
authorization.

Where an external system is unavailable, the workflow MUST provide
an approved manual documentation process without pretending that an
electronic transmission occurred.

## 11. Action Tracking

Every operational action SHOULD be represented by a traceable record.

An action record SHOULD contain:

- Action identifier.
- Related service episode.
- Description.
- Assigned responsibility.
- Created timestamp.
- Due date, if applicable.
- Current status.
- Completion timestamp.
- Evidence reference.
- Responsible actor.

Proposed action states:

- NOT_STARTED
- IN_PROGRESS
- WAITING
- BLOCKED
- COMPLETED
- CANCELLED
- OVERDUE

An action MUST NOT be marked COMPLETED without an appropriate
completion record.

## 12. Deadline Management

The system MUST distinguish between:

- Statutory deadlines.
- Agency-established deadlines.
- Provider commitments.
- Internal operational targets.
- Suggested follow-up dates.

Every deadline SHOULD identify its source and authority.

The platform MUST NOT invent a legal deadline based on an internal
service target.

Date calculations MUST use documented timezone and calendar rules.

Changes to deadline information MUST be auditable.

## 13. Resident Communication

Communication records SHOULD capture:

- Communication channel.
- Timestamp.
- Communication purpose.
- Delivery status where available.
- Responsible actor.
- Related service episode.
- Resident communication preference.
- Required follow-up.

The system MUST distinguish a message prepared from a message sent,
and a message sent from a message successfully delivered.

Communication MUST use approved channels and protect sensitive
resident information.

The platform MUST NOT claim that a resident received or understood
a communication without supporting evidence.

## 14. Follow-Up Management

Follow-up workflows MUST make unresolved actions visible.

Required capabilities SHOULD include:

- Scheduled follow-up.
- Missed follow-up identification.
- Follow-up assignment.
- Follow-up completion.
- Escalation of unresolved dependencies.
- Contact-attempt history.
- Resident response documentation.

A missed contact MUST NOT automatically be classified as resident
noncooperation.

The system MUST permit accurate documentation of unsuccessful
contact attempts and circumstances outside the resident's control.

## 15. Outcome Classification

The platform MUST use controlled outcome categories.

Proposed categories:

- SERVICE_COMPLETED
- SERVICE_PARTIALLY_COMPLETED
- REFERRAL_ACCEPTED
- REFERRAL_DECLINED
- RESIDENT_WITHDREW
- UNABLE_TO_CONTACT
- SERVICE_UNAVAILABLE
- PENDING_EXTERNAL_ACTION
- PENDING_RESIDENT_ACTION
- UNRESOLVED
- INSUFFICIENT_EVIDENCE

Each category MUST have a documented definition.

A referral accepted by an external organization MUST NOT automatically
count as a completed resident service.

An internal task completed by an operator MUST NOT automatically count
as a successful resident outcome.

## 16. Outcome Verification

Outcome records MUST identify the evidence supporting the classification.

Potential evidence includes:

- Resident confirmation.
- Authorized provider confirmation.
- Approved agency status response.
- Verified service delivery record.
- Authorized internal documentation.

The system MUST record:

- Outcome category.
- Verification status.
- Evidence source.
- Verification timestamp.
- Responsible reviewer.
- Supporting reference.
- Limitations or uncertainty.

Where evidence is unavailable, the outcome MUST remain unverified
or unresolved.

The platform MUST NOT manufacture successful outcomes to improve
performance metrics.

## 17. Case and Service Episode Closure

Closure MUST be based on defined conditions.

Before closure, the workflow SHOULD verify:

- Required actions have been reviewed.
- Referral states are accurate.
- Outstanding dependencies are documented.
- Outcome classification is recorded.
- Required follow-up is completed or explicitly transferred.
- Required audit events are persisted.
- Closure authority is established.

An unresolved service episode MAY be closed administratively only
under an approved policy, with the unresolved condition clearly
preserved.

Administrative closure MUST NOT be represented as service success.

## 18. Reopening and Continuing Assistance

The system SHOULD support reopening when:

- A previously completed service was not actually delivered.
- A resident reports a continuing need.
- New evidence changes the outcome.
- An external referral fails.
- An unresolved dependency returns.
- A prior closure was erroneous.

Reopening MUST preserve the original history.

The system MUST distinguish a reopened service episode from an entirely
new service request.

## 19. Resident Status Visibility

Resident-facing status descriptions MUST be understandable.

Examples:

- Request received.
- Information needed.
- Under review.
- Referral prepared.
- Referral sent.
- Waiting for response.
- Follow-up scheduled.
- Service reported completed.
- Completion verified.
- Additional assistance needed.
- Request closed.

Internal technical statuses SHOULD be translated into clear language.

Resident-facing descriptions MUST NOT imply approval, eligibility,
or a confirmed service that has not occurred.

## 20. Workflow Data Model

The implementation SHOULD support separate records for:

- Resident reference.
- Service episode.
- Intake submission.
- Needs assessment.
- Consent record.
- Service plan.
- Referral.
- Action item.
- Communication event.
- Follow-up event.
- Outcome record.
- Evidence reference.
- Closure record.
- Audit event.

The data model MUST preserve relationships and history without
unnecessarily duplicating restricted resident information.

Every record MUST have a stable identifier and appropriate
organizational scope.

## 21. Failure Handling

The workflow MUST handle operational failures explicitly.

Examples:

- Invalid intake.
- Duplicate submission.
- Referral transmission failure.
- External service unavailable.
- Missing authorization.
- Expired consent.
- Failed notification.
- Database persistence failure.
- Conflicting status update.
- Unavailable evidence.

Failures MUST NOT silently convert into successful completion.

Retry operations MUST be idempotent where applicable.

Critical workflow failures MUST be observable and auditable.

## 22. Privacy and Access Controls

Every workflow operation MUST enforce:

- Authentication.
- Role-based authorization.
- Resource-level permissions.
- Agency-level isolation.
- Purpose limitation.
- Data minimization.
- Consent and disclosure rules.
- Audit logging.

Resident-facing access MUST be restricted to records the authenticated
resident is authorized to view.

Staff access MUST be limited to assigned responsibilities and
approved organizational scope.

## 23. Performance Measurement

Workflow performance MUST be measured using clearly defined events.

Potential measures include:

- Intake validation time.
- Time to first action.
- Referral transmission time.
- Referral acknowledgment time.
- Follow-up completion rate.
- Unresolved service episode rate.
- Verified service completion rate.
- Referral failure rate.
- Average time in each workflow state.

Every measure MUST specify:

- Numerator.
- Denominator.
- Measurement period.
- Start event.
- End event.
- Exclusion rules.
- Data completeness.
- Source system.
- Metric version.

Performance reporting MUST distinguish process activity from
verified resident outcomes.

## 24. Verification Test Matrix

| Test ID | Scenario | Expected Result |
|---|---|---|
| RES-001 | Valid intake submission | Accepted and recorded |
| RES-002 | Missing required intake field | Validation response |
| RES-003 | Duplicate intake submission | Duplicate handled safely |
| RES-004 | Unauthorized consent scope | Disclosure denied |
| RES-005 | Revoked authorization | Subsequent disclosure blocked |
| RES-006 | Referral prepared | Not represented as sent |
| RES-007 | Referral transmission failure | Failure recorded |
| RES-008 | Referral acknowledgment | Acknowledgment separately recorded |
| RES-009 | Operator action completed | Completion evidence retained |
| RES-010 | Missed follow-up | Escalated or tracked according to policy |
| RES-011 | No resident response | Not classified automatically as noncooperation |
| RES-012 | Unverified service completion | Outcome remains unverified |
| RES-013 | Partial service delivery | Partial outcome classification |
| RES-014 | Administrative closure | Not counted as successful service |
| RES-015 | Reopened service episode | Prior history retained |
| RES-016 | Unauthorized agency access | Denied |
| RES-017 | Database persistence failure | Workflow failure detected |
| RES-018 | Dashboard retrieval | No workflow state mutation |
| RES-019 | External organization not authorized | Transmission blocked |
| RES-020 | Missing outcome evidence | Outcome not verified |

Tests MUST use synthetic or approved test records.

## 25. Evidence Register

The implementation team MUST retain:

- Workflow schema and migration evidence.
- Intake validation tests.
- Consent enforcement tests.
- Referral state-transition tests.
- Action tracking tests.
- Follow-up tests.
- Outcome verification tests.
- Closure and reopening tests.
- Agency isolation tests.
- Privacy review evidence.
- Audit persistence evidence.
- Metric calculation tests.
- Failure and recovery evidence.

Evidence MUST identify the tested software version and date.

## 26. Acceptance Criteria

This work item may be accepted only when:

1. Intake validation is implemented and tested.
2. Consent and authorization are enforced.
3. Referral states are distinct and accurate.
4. External transmission is authorized and verifiable.
5. Actions have accountable ownership.
6. Follow-up is traceable.
7. Outcome classifications are controlled.
8. Successful outcomes require supporting evidence.
9. Administrative closure is distinct from service completion.
10. Reopening preserves history.
11. Agency isolation is tested.
12. Sensitive data is protected.
13. Workflow metrics use approved definitions.
14. Automated tests pass and evidence is retained.

Unverified requirements MUST remain open.

## 27. Final Engineering Standard

BEAST must measure what actually happens to a resident's service request,
not merely how many records an organization processes.

A referral is not a delivered service.
An acknowledgment is not a completed action.
An internal closure is not proof of resident success.

The system must preserve these distinctions in its data model,
operational workflows, dashboards, and accountability reports.

**Stage 3 objective:** Establish a resident-centered service workflow
whose actions, responsibilities, and outcomes can be independently
traced and verified.
