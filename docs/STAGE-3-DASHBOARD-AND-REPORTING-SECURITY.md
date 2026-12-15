
# Stage 3 — Dashboard and Reporting Security

## 1. Purpose

This document defines the security and privacy requirements for the
BEAST Performance and Accountability Engine dashboard and reporting
subsystems.

The objectives are to:

- Protect resident and household information.
- Enforce role-based and agency-level access.
- Secure executive and operational dashboards.
- Prevent unauthorized report generation and downloads.
- Protect exported files from spreadsheet formula injection.
- Prevent sensitive information from leaking through logs or errors.
- Ensure dashboard queries cannot modify operational records.
- Establish auditable reporting activity.
- Apply privacy safeguards to aggregated analytics.
- Ensure every report has a documented data source and reporting period.

This document establishes implementation requirements. It does not
represent confirmation that the controls have already been implemented.

## 2. Security Principles

All dashboard and reporting functionality MUST follow these principles:

1. Authentication before protected data access.
2. Authorization for every protected resource.
3. Agency-level data isolation.
4. Least-privilege permissions.
5. Data minimization.
6. Secure-by-default reporting.
7. Read-only dashboard operations.
8. Auditable export activity.
9. Consistent metric definitions.
10. Protection against inference and re-identification.
11. Secure handling of generated files.
12. Human oversight of consequential decisions.

## 3. Protected Information Categories

The system MUST classify information before making it available to
dashboard or reporting services.

Proposed classifications:

### 3.1 Public Information

Information approved for unrestricted public release.

Examples:

- Published aggregate performance results.
- Approved public program descriptions.
- Publicly documented organizational information.
- Approved service availability statistics.

### 3.2 Internal Operational Information

Information intended for authorized personnel.

Examples:

- Internal service workload.
- Operational performance indicators.
- Internal processing statistics.
- Non-public agency operational reports.

### 3.3 Confidential Organizational Information

Information requiring restricted organizational access.

Examples:

- Internal audit findings.
- Restricted accountability records.
- Security incident summaries.
- Confidential operational assessments.

### 3.4 Restricted Resident Information

Information requiring heightened protection.

Examples:

- Names and contact information.
- Household identifiers.
- Application and case references.
- Benefit-related records.
- Health-related information.
- Financial and household circumstances.
- Documents containing personally identifiable information.

Actual classification and handling rules MUST be approved by the
organization's responsible privacy and security authorities.

## 4. Authentication Requirements

Protected dashboards MUST require an authenticated identity.

The application MUST:

- Validate identity through an approved authentication mechanism.
- Reject expired credentials.
- Reject invalid signatures or tokens.
- Validate issuer and audience where applicable.
- Enforce token expiration and session policies.
- Support secure logout and session termination.
- Avoid storing credentials in browser-accessible persistent storage
  unless the architecture has an approved security justification.
- Protect authentication endpoints against abuse.

A successful login MUST NOT automatically grant access to every
dashboard or report.

## 5. Authorization Requirements

Authorization MUST be enforced on the server.

The user interface may hide unavailable features, but hiding a button
is not an authorization control.

Every protected request MUST verify:

- Authenticated actor.
- Required permission.
- Organizational scope.
- Requested resource scope.
- Applicable data classification.
- Permitted operation.

The system MUST use deny-by-default authorization.

## 6. Role-Based Dashboard Access

The following roles are proposed examples and require formal approval.

### Resident

May view only information explicitly authorized for that resident.

### Case or Service Operator

May view operational information within assigned responsibilities.

### Agency Supervisor

May view authorized agency-level performance and workload information.

### Executive Oversight

May view approved organization-wide aggregate and accountability reports.

### Auditor

May inspect authorized audit and evidence records.

### System Administrator

May manage technical configuration without automatically receiving
unrestricted access to resident information.

Role assignment MUST be separate from permission enforcement.

Administrative privileges MUST NOT imply unrestricted access to all
sensitive data.

## 7. Agency-Level Data Isolation

All agency-restricted queries MUST enforce organizational boundaries.

Required controls:

- Resolve agency scope from trusted authorization context.
- Never trust an agency identifier supplied only by the client.
- Validate resource ownership before returning records.
- Validate organizational scope on every mutation.
- Prevent cross-agency data access by identifier substitution.
- Restrict aggregate reporting to approved scopes.
- Audit privileged cross-agency access.

Database queries MUST include the necessary organizational restrictions.

Application-level filtering alone MUST NOT be the only protection
when stronger database or service-level controls are practical.

## 8. Dashboard Read-Only Architecture

Dashboard retrieval operations MUST NOT create operational side effects.

Read endpoints MUST NOT:

- Generate accountability alerts.
- Modify resident records.
- Change agency performance measurements.
- Create audit findings.
- Trigger benefit decisions.
- Modify alert lifecycle state.
- Generate duplicate notifications.

Dashboard calculations SHOULD use approved reporting services or
precomputed analytical views.

Any exception to read-only behavior MUST be explicitly documented,
authorized, and audited.

## 9. Data Minimization

Dashboard responses MUST include only the information needed for
the requested function.

Required practices:

- Prefer aggregate statistics over individual records.
- Use internal identifiers only when operationally necessary.
- Avoid displaying names by default.
- Avoid returning full resident records from summary endpoints.
- Avoid unnecessary health or financial information.
- Mask sensitive fields where practical.
- Apply pagination and maximum result limits.
- Restrict detailed record access to authorized workflows.

The backend MUST enforce minimization. Frontend masking alone is
insufficient.

## 10. Aggregate Reporting and Privacy Thresholds

Aggregate reports MUST be evaluated for disclosure risk.

The implementation SHOULD support:

- Minimum group-size thresholds.
- Suppression of small reporting groups.
- Suppression of complementary values that could reveal hidden values.
- Restricted breakdowns for sensitive categories.
- Consistent rules across exports and dashboard views.
- Review of repeated queries that could enable inference.

A minimum cell-size threshold MUST be approved using the relevant
data sensitivity and re-identification risk.

The system MUST NOT assume that aggregation automatically makes
information anonymous.

## 11. Executive Dashboard Requirements

Executive dashboards SHOULD provide approved organizational indicators,
including:

- Service delivery performance.
- Processing timeliness.
- Workload and capacity.
- Service completion.
- Unresolved operational issues.
- Accountability trends.
- Data quality.
- System reliability.
- Agency-level comparisons where valid.
- Resident outcome measures where appropriately supported.

Each metric MUST identify:

- Metric name.
- Definition.
- Calculation method.
- Source data.
- Reporting period.
- Last updated timestamp.
- Data completeness.
- Applicable comparison limitations.

Executive dashboards MUST distinguish measured results from estimates,
targets, forecasts, and incomplete information.

## 12. Reporting Comparability

Reports MUST NOT compare incompatible datasets without disclosure.

The reporting service MUST validate:

- Reporting period.
- Metric definition and version.
- Data source.
- Population included.
- Exclusion rules.
- Aggregation method.
- Unit of measurement.
- Missing-data treatment.
- Applicable benchmark version.

Comparisons MUST identify material limitations.

A numerical ranking MUST NOT be presented as proof of overall agency
quality without appropriate context.

## 13. Export Authorization

Report export MUST require explicit permission.

Potential permissions:

- reports:view
- reports:view_sensitive
- reports:export
- reports:export_sensitive
- reports:manage_templates
- reports:view_audit

Export permissions MUST be checked on the server for every request.

The export service MUST NOT rely on frontend permissions.

Sensitive exports SHOULD require stronger authorization and, where
appropriate, additional approval.

## 14. Export File Security

Generated files MUST be handled as protected information.

Required safeguards:

- Validate export format.
- Restrict permitted columns.
- Enforce row limits.
- Apply pagination or controlled background generation.
- Prevent CSV formula injection.
- Use safe filenames.
- Avoid including secrets in file metadata.
- Restrict file storage access.
- Apply expiration and deletion policies.
- Record export activity.
- Prevent unauthorized direct downloads.

Temporary export files MUST NOT be stored in publicly accessible
directories.

### 14.1 CSV Formula Injection

Untrusted cell values MUST be safely encoded before CSV export.

The implementation MUST address spreadsheet formula prefixes such as:

- =
- +
- -
- @

It MUST also consider leading whitespace and control characters
that could cause spreadsheet applications to interpret values
as formulas.

Escaping MUST be implemented consistently and tested against
the supported spreadsheet applications.

### 14.2 File Download Authorization

Every download MUST verify:

- Authenticated identity.
- Export ownership or delegated access.
- Export expiration.
- Organizational scope.
- Required permission.

A difficult-to-guess URL MUST NOT be treated as sufficient authorization.

## 15. Report Generation Security

Report generation MUST validate user-supplied parameters.

Required validation:

- Date range.
- Agency identifier.
- Metric identifier.
- Requested columns.
- Output format.
- Maximum record count.
- Filter parameters.
- Sort fields.
- Pagination parameters.

Dynamic SQL MUST use parameterized queries or approved safe query
builders.

User-supplied fields MUST NOT be inserted directly into SQL,
filesystem paths, or shell commands.

## 16. API Response Security

Protected reporting APIs MUST use consistent response controls.

Required practices:

- Avoid returning internal stack traces.
- Avoid exposing database connection information.
- Avoid returning secret configuration.
- Avoid exposing internal filesystem paths.
- Validate response fields.
- Apply secure cache policies to sensitive responses.
- Restrict CORS to approved origins where browser access requires it.
- Apply appropriate security headers.

Sensitive responses SHOULD use no-store cache directives where
appropriate to prevent unintended browser or intermediary caching.

## 17. Logging and Audit Requirements

The system MUST record security-relevant reporting activity.

Required events include:

- Dashboard access to restricted information.
- Sensitive report generation.
- Export creation.
- Export download.
- Export expiration.
- Permission denial.
- Cross-agency access attempts.
- Administrative report-template changes.
- Access to restricted audit reports.

Audit events SHOULD record:

- Event identifier.
- Actor identity.
- Report or resource identifier.
- Action performed.
- Organizational scope.
- Timestamp.
- Outcome.
- Correlation identifier.

Audit logs MUST NOT contain unnecessary resident information,
authentication tokens, passwords, or secret keys.

## 18. Rate Limiting and Abuse Prevention

Dashboard and reporting endpoints MUST be protected against abuse.

Controls SHOULD include:

- Per-user request limits.
- Per-role request limits.
- Export generation limits.
- Maximum concurrent exports.
- Maximum report date ranges.
- Query timeouts.
- Pagination limits.
- Suspicious repeated-query detection.

Rate limits MUST account for legitimate executive and operational
workloads.

Expensive reports SHOULD use background processing instead of
unbounded synchronous requests.

## 19. Report Template Governance

Report templates MUST be controlled and versioned.

Each approved template SHOULD identify:

- Template identifier.
- Version.
- Owner.
- Approval status.
- Data classification.
- Authorized roles.
- Included metrics.
- Permitted filters.
- Export permissions.
- Revision history.

Changes to sensitive report templates MUST be reviewed and audited.

Unapproved templates MUST NOT be made available for restricted data.

## 20. Retention and Deletion

Dashboard caches, generated exports, and temporary report artifacts
MUST follow approved retention rules.

The implementation MUST define:

- Cache expiration.
- Export expiration.
- Temporary-file cleanup.
- Secure deletion procedures where applicable.
- Audit retention.
- Legal preservation requirements.
- Backup handling.

Deletion of an export MUST NOT unintentionally delete the underlying
source records or required audit evidence.

## 21. Security Testing Matrix

| Test ID | Scenario | Expected Result |
|---|---|---|
| RPT-001 | Unauthenticated dashboard request | Denied |
| RPT-002 | Unauthorized role requests restricted report | Denied |
| RPT-003 | Agency identifier substitution | Cross-agency access denied |
| RPT-004 | Direct export download without permission | Denied |
| RPT-005 | Expired export download | Denied |
| RPT-006 | CSV formula payload | Safely encoded |
| RPT-007 | SQL injection attempt in report filter | Rejected or safely parameterized |
| RPT-008 | Excessive report range | Controlled rejection |
| RPT-009 | Dashboard GET request | No operational side effect |
| RPT-010 | Small aggregate reporting group | Suppressed according to policy |
| RPT-011 | Sensitive response caching | Approved cache restrictions applied |
| RPT-012 | Restricted report access | Audited |
| RPT-013 | Export file exposure attempt | Unauthorized access denied |
| RPT-014 | Excessive export generation | Rate controls enforced |
| RPT-015 | Missing metric definition | Report identifies incomplete metadata |
| RPT-016 | Invalid template version | Rejected |
| RPT-017 | Unauthorized template modification | Denied |
| RPT-018 | Sensitive data in application logs | No unnecessary exposure |

Tests MUST use synthetic or approved test data.

## 22. Verification Evidence

The implementation team MUST retain:

- Authentication and authorization test results.
- Agency isolation test results.
- Report export security tests.
- CSV injection test results.
- SQL injection test results.
- Aggregate privacy test results.
- Dashboard read-only verification.
- Export retention and deletion evidence.
- Audit event samples.
- Report template approval records.
- Security review findings.
- Corrective action evidence.

Evidence MUST identify the tested application version and date.

## 23. Acceptance Criteria

This work item may be accepted only when:

1. Protected dashboards require authentication.
2. Server-side authorization is enforced.
3. Agency-level data isolation is tested.
4. Dashboard reads do not create operational side effects.
5. Sensitive data is minimized.
6. Aggregate disclosure safeguards are implemented.
7. Report generation is permission-controlled.
8. Export downloads are individually authorized.
9. CSV formula injection is addressed.
10. Query inputs are safely validated.
11. Report activity is auditable.
12. Rate and resource limits are enforced.
13. Retention controls are documented and tested.
14. Security test evidence is reviewed.

Unverified requirements MUST remain open.

## 24. Final Engineering Standard

BEAST dashboards and reports must provide useful operational intelligence
without compromising resident privacy, agency confidentiality, or
organizational accountability.

Every protected report must have an authorized purpose, a traceable
data source, a defined reporting period, and enforceable access controls.

The system must protect information at the point of collection,
processing, storage, presentation, export, and deletion.

Security is demonstrated through tested controls and retained evidence,
not merely through the existence of a policy document.

**Stage 3 objective:** Deliver secure, privacy-conscious, auditable
dashboard and reporting capabilities suitable for controlled operational
evaluation.
