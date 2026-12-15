
# Stage 3 — Automated Integration and Security Tests

## 1. Purpose

This document establishes the automated testing and security verification
requirements for the BEAST Performance and Accountability Engine.

The objectives are to:

- Establish repeatable automated testing.
- Verify integration between application components.
- Detect regressions before release.
- Verify authentication and authorization.
- Test agency-level data isolation.
- Validate database integrity.
- Verify alert deduplication.
- Verify audit-event persistence.
- Test resident workflow accuracy.
- Verify API and external integration behavior.
- Detect dependency and security vulnerabilities.
- Produce reproducible verification evidence.

This document defines the testing requirements. It does not claim
that the current repository has passed these tests.

## 2. Testing Principles

All automated testing MUST follow these principles:

1. Tests MUST be repeatable.
2. Tests MUST use controlled test data.
3. Tests MUST isolate production information.
4. Tests MUST verify expected behavior.
5. Tests MUST test failure conditions.
6. Tests MUST not rely on undocumented external services.
7. Tests MUST preserve test-result evidence.
8. Security tests MUST cover negative authorization cases.
9. Critical business rules MUST have automated coverage.
10. A passing test MUST represent an actual assertion.

A test that merely executes code without verifying its behavior MUST
NOT be treated as meaningful functional coverage.

## 3. Testing Architecture

The testing architecture SHOULD contain:

- Unit tests.
- Service integration tests.
- API integration tests.
- Database integration tests.
- Authorization tests.
- Security tests.
- Workflow tests.
- Concurrency tests.
- Regression tests.
- Build verification.
- Deployment verification.

Each test category MUST have a documented purpose and execution method.

## 4. Unit Testing

Unit tests MUST verify individual functions and business rules.

Priority areas include:

- Metric calculations.
- Benchmark comparisons.
- Trend directionality.
- Alert fingerprint generation.
- Alert lifecycle transitions.
- Authorization decision logic.
- Request validation.
- Idempotency behavior.
- Outcome classification.
- Deadline calculations.
- Data normalization.
- Export sanitization.

Unit tests SHOULD avoid unnecessary external dependencies.

Test cases MUST cover normal, boundary, and invalid inputs.

## 5. Service Integration Testing

Service integration tests MUST verify that related application services
work together correctly.

Required integration areas include:

- Authentication and authorization.
- Metric collection and aggregation.
- Benchmark calculation and reporting.
- Alert evaluation and persistence.
- Alert generation and notification.
- Audit events and transactional persistence.
- Resident intake and workflow management.
- Referral creation and state changes.
- Export generation and access control.
- API controllers and domain services.

Tests MUST verify actual persisted results when persistence is part
of the expected behavior.

## 6. Database Integration Testing

Database tests MUST use a controlled test database.

Required verification includes:

- Schema validation.
- Migration execution.
- Referential integrity.
- Unique constraints.
- Foreign-key behavior.
- Transaction rollback.
- Concurrent writes.
- Idempotency constraints.
- Audit persistence.
- Seed-data compatibility.
- Query scope enforcement.

Tests MUST NOT use production data.

Each database test SHOULD start from a predictable state or use
a controlled transaction and cleanup strategy.

## 7. API Integration Testing

API tests MUST verify complete request and response behavior.

Required checks include:

- Authentication.
- Authorization.
- Request validation.
- Response schema.
- HTTP status code.
- Error response structure.
- Pagination.
- Rate limiting.
- Resource ownership.
- Agency isolation.
- Idempotency.
- Audit behavior.

Tests MUST exercise the registered application routes rather than
only testing isolated controller functions.

## 8. Authentication and Authorization Testing

Security tests MUST include both permitted and prohibited access.

Required cases:

- Valid authenticated user.
- Invalid token.
- Expired token.
- Missing token.
- Invalid token issuer.
- Invalid token audience.
- Missing permission.
- Revoked access.
- Resource outside assigned scope.
- Agency identifier substitution.
- Privileged operation without required role.
- Service identity without required permission.

The test suite MUST verify that access is denied by default.

## 9. Alert Testing

Alert tests MUST verify:

- Deterministic fingerprint generation.
- Duplicate prevention.
- Concurrent duplicate processing.
- Rule-version changes.
- Reporting-period changes.
- Alert state transitions.
- Invalid transitions.
- Acknowledgment permissions.
- Assignment permissions.
- Escalation behavior.
- Resolution evidence.
- Reopening history.
- Suppression expiration.
- Notification retry behavior.
- Dashboard read-only behavior.

The suite MUST verify that a dashboard read does not create an alert.

## 10. Audit Testing

Audit tests MUST verify:

- Required events are created.
- Event identifiers are unique.
- Actor identity is recorded.
- Timestamps are valid.
- Critical event persistence is durable.
- Transaction rollback is handled.
- Retry does not duplicate events.
- Event history remains available.
- Unauthorized audit access is denied.
- Sensitive information is minimized.

The test suite MUST simulate audit persistence failure.

Critical business operations MUST NOT falsely report success when
mandatory audit persistence has failed.

## 11. Resident Workflow Testing

Resident workflow tests MUST verify:

- Intake validation.
- Duplicate intake handling.
- Consent enforcement.
- Authorization revocation.
- Referral state transitions.
- Referral transmission failure.
- Action assignment.
- Follow-up scheduling.
- Outcome verification.
- Administrative closure.
- Reopening.
- Privacy enforcement.

Tests MUST distinguish administrative activity from actual
service completion.

An unverified service outcome MUST NOT be counted as a verified
successful resident outcome.

## 12. Performance and Load Testing

Performance testing SHOULD measure:

- API response latency.
- Database query latency.
- Concurrent request handling.
- Alert processing throughput.
- Report generation duration.
- Queue processing time.
- Memory consumption.
- CPU utilization.
- Error rates.
- Recovery after temporary dependency failure.

Tests SHOULD use representative synthetic workloads.

Performance targets MUST be approved before release.

Results MUST include workload characteristics and test environment.

A performance result without workload context MUST NOT be presented
as proof of general platform capacity.

## 13. Security Testing

Security verification MUST address:

- Injection vulnerabilities.
- Broken access control.
- Authentication weaknesses.
- Sensitive-data exposure.
- Unsafe file handling.
- CSV formula injection.
- Cross-agency access.
- Rate-limit bypass.
- Webhook forgery.
- Replay attacks.
- Insecure configuration.
- Dependency vulnerabilities.
- Secret exposure.
- Error-message information leakage.

Automated scanning MUST supplement, not replace, code review
and security assessment.

## 14. Dependency and Supply-Chain Testing

The build pipeline SHOULD verify:

- Lockfile consistency.
- Installed dependency integrity.
- Known dependency vulnerabilities.
- Unsupported package versions.
- Unexpected dependency changes.
- License-policy compatibility where required.
- Secret exposure in committed files.

Dependency updates MUST be reviewed and tested.

Automated vulnerability reports MUST be triaged by severity and
actual exploitability.

A scanner warning MUST NOT automatically be represented as a
confirmed exploitable vulnerability.

## 15. Test Environment Requirements

Testing environments MUST be separated from production.

The project SHOULD maintain:

- Local development environment.
- Automated CI environment.
- Dedicated integration-test database.
- Controlled security-test environment.
- Staging environment where available.

Environment configuration MUST NOT expose production secrets.

Test fixtures MUST use synthetic or approved non-production data.

External integration tests SHOULD use mocks, simulators, or explicitly
authorized test environments.

## 16. Test Data Management

Test data MUST be controlled and reproducible.

The implementation SHOULD define:

- Fixture creation.
- Fixture cleanup.
- Database reset strategy.
- Synthetic resident records.
- Synthetic agency records.
- Synthetic audit events.
- Synthetic referral records.
- Synthetic alert conditions.
- Test identity providers.
- Test service accounts.

Production resident information MUST NOT be copied into ordinary
automated test environments.

## 17. Continuous Integration Requirements

The CI pipeline SHOULD execute the following sequence:

1. Checkout source.
2. Install dependencies from the lockfile.
3. Validate dependency consistency.
4. Run static analysis.
5. Run formatting checks.
6. Run TypeScript checks.
7. Validate database schema.
8. Generate required database clients.
9. Run unit tests.
10. Run integration tests.
11. Run security checks.
12. Generate coverage reports.
13. Build application artifacts.
14. Publish test results.

A failed mandatory check MUST fail the pipeline.

The exact command names MUST match the repository's actual package
scripts and installed tooling.

Illustrative commands:

    npm ci
    npm run lint
    npm run typecheck
    npx prisma validate
    npx prisma generate
    npm run test
    npm run test:integration
    npm run test:coverage
    npm run build

These commands are examples and MUST be reconciled with the
repository's actual configuration before use.

## 18. Coverage Requirements

Coverage MUST be measured and interpreted carefully.

The project SHOULD establish minimum targets for:

- Statements.
- Branches.
- Functions.
- Lines.

Critical business logic MUST receive priority.

Coverage reports MUST identify:

- Tested modules.
- Untested modules.
- Uncovered branches.
- Excluded files.
- Coverage configuration.
- Test execution date.

High line coverage does not establish that security controls
or business rules are correct.

The project MUST NOT manipulate exclusions merely to inflate
reported coverage.

## 19. Test Failure Management

Every test failure MUST be investigated.

Failure classifications SHOULD include:

- Application defect.
- Test defect.
- Environment defect.
- Dependency defect.
- Data setup defect.
- Infrastructure failure.
- Flaky test.
- External dependency failure.

A flaky test MUST NOT simply be ignored.

Retries MAY be used for diagnostic purposes, but a repeated failure
MUST remain visible in the evidence.

Known failures MUST be recorded in the defect register.

## 20. Test Reporting

Every automated test run SHOULD preserve:

- Run identifier.
- Source commit identifier.
- Software version.
- Environment.
- Start timestamp.
- Completion timestamp.
- Test count.
- Passed count.
- Failed count.
- Skipped count.
- Coverage summary.
- Security scan findings.
- Build result.
- Artifact references.

Test reports MUST distinguish:

- Passed.
- Failed.
- Skipped.
- Not executed.
- Blocked.
- Not applicable.

Skipped tests MUST NOT be counted as passing tests.

## 21. Verification Test Matrix

| Test ID | Test Area | Expected Result |
|---|---|---|
| QA-001 | Unit tests | Business rules verified |
| QA-002 | Service integration | Services interact correctly |
| QA-003 | Database migrations | Migrations execute safely |
| QA-004 | Authentication | Invalid identities denied |
| QA-005 | Authorization | Unauthorized access denied |
| QA-006 | Agency isolation | Cross-agency access blocked |
| QA-007 | Alert deduplication | Duplicate alert prevented |
| QA-008 | Alert concurrency | One valid active record |
| QA-009 | Dashboard reads | No write side effects |
| QA-010 | Audit persistence | Required events durable |
| QA-011 | Audit failure | Failure safely handled |
| QA-012 | Resident intake | Invalid data rejected |
| QA-013 | Referral lifecycle | State transitions validated |
| QA-014 | Outcome verification | Evidence required |
| QA-015 | Export security | Unauthorized export denied |
| QA-016 | CSV injection | Dangerous values handled |
| QA-017 | API idempotency | Duplicate operation prevented |
| QA-018 | Webhook security | Forgery and replay blocked |
| QA-019 | Dependency scanning | Findings reported |
| QA-020 | Build verification | Application builds successfully |
| QA-021 | Performance testing | Workload results recorded |
| QA-022 | Recovery testing | Defined failure recovery verified |

## 22. Release Blocking Conditions

The following conditions SHOULD block release:

- Critical authentication failure.
- Confirmed unauthorized cross-agency access.
- Unprotected restricted resident information.
- Critical database integrity failure.
- Mandatory audit persistence failure.
- Duplicate critical business operations.
- Uncontrolled external data disclosure.
- Failed required security checks.
- Failed required integration tests.
- Unreproducible build.
- Missing required migration evidence.

Exceptions MUST require documented approval, risk assessment,
mitigation, and an expiration or remediation plan.

A release exception MUST NOT be used to conceal an unresolved
security or privacy incident.

## 23. Evidence Register

The implementation team MUST retain:

- CI execution records.
- Unit-test results.
- Integration-test results.
- Database test results.
- Authentication test results.
- Authorization test results.
- Security scan reports.
- Dependency scan reports.
- Coverage reports.
- Performance test results.
- Recovery test results.
- Build artifacts.
- Defect references.
- Approval records.

Each evidence item MUST identify the tested source commit and
execution date.

## 24. Acceptance Criteria

This work item may be accepted only when:

1. Automated test architecture is established.
2. Unit tests verify critical business logic.
3. Integration tests verify connected services.
4. Database tests verify persistence and integrity.
5. Authentication and authorization tests pass.
6. Alert deduplication tests pass.
7. Audit persistence tests pass.
8. Resident workflow tests pass.
9. Export and API security tests pass.
10. CI runs required checks consistently.
11. Coverage reports are reproducible.
12. Failed tests are visible and tracked.
13. Release-blocking conditions are documented.
14. Verification evidence is retained.

Unverified requirements MUST remain open.

## 25. Final Engineering Standard

BEAST must demonstrate its reliability through repeatable tests,
controlled environments, security verification, and traceable
release evidence.

A successful build alone does not prove correct behavior.
A passing unit test alone does not prove secure integration.
A coverage percentage alone does not prove resident-service quality.

Every critical workflow must be verified at the level where it
actually operates.

**Stage 3 objective:** Establish a repeatable automated verification
system capable of identifying defects, security weaknesses,
integration failures, and regressions before release.
