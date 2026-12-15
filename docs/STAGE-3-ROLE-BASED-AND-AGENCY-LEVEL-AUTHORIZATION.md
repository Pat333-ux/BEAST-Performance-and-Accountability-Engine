
# Stage 3 — Role-Based and Agency-Level Authorization

## 1. Purpose

This document establishes the authorization architecture for BEAST Performance and Accountability Engine.

Authentication establishes who is accessing the platform. Authorization determines what that verified identity is permitted to do.

BEAST must enforce permissions at the function, resource, and agency levels. A valid login must never automatically grant unrestricted access to resident-service records, agency performance information, audit evidence, or executive administrative functions.

This document defines implementation requirements and does not certify that authorization controls are currently operational.

## 2. Authorization Objectives

The authorization system must:

1. Enforce least-privilege access.
2. Separate authentication from authorization.
3. Restrict access by assigned role.
4. Enforce agency-level data isolation.
5. Protect sensitive resident and operational information.
6. Restrict administrative operations.
7. Prevent unauthorized cross-agency access.
8. Record privileged actions.
9. Support permission revocation.
10. Provide automated authorization testing.

## 3. Authorization Architecture

BEAST should use a combination of:

- Role-Based Access Control (RBAC).
- Resource-Level Access Control.
- Agency-Level Access Control.
- Explicit Permission Checks.
- Contextual restrictions for sensitive operations.

A role identifies a category of responsibilities. It does not automatically grant access to every resource.

Permissions must be checked against the requested operation and the specific resource.

## 4. Proposed Role Structure

The following roles are proposed starting points. They must be mapped to actual organizational responsibilities and approved before deployment.

| Role | Intended responsibility |
|---|---|
| Platform Administrator | Technical platform configuration |
| Executive Administrator | Approved executive oversight |
| Agency Administrator | Administration within assigned agency |
| Agency Analyst | Authorized agency performance analysis |
| Auditor | Read-only access to approved audit evidence |
| Program Manager | Approved program-level operations |
| Resident Support Operator | Authorized resident-service workflows |
| Integration Service | Approved machine-to-machine operations |
| Read-Only Reviewer | Limited access to approved reports |

No role should be assigned automatically based solely on an email address, client request, or self-declared identity.

## 5. Permission Model

Permissions must be represented as explicit capabilities.

Examples:

```text
agency:read
agency:update
metrics:read
metrics:create
metrics:update
benchmarks:read
benchmarks:manage
alerts:read
alerts:manage
audit:read
audit:export
reports:read
reports:export
users:manage
roles:manage
system:configure
```

These are proposed permission identifiers. The final list must match the actual application functions.

Permissions must be centrally defined and consistently enforced.

## 6. Agency-Level Isolation

Agency-level authorization is mandatory wherever data is scoped to an agency.

Every protected agency resource request must establish:

1. Verified identity.
2. Assigned role.
3. Approved agency scope.
4. Requested action.
5. Resource ownership or permitted sharing relationship.

A user assigned to Agency A must not gain access to Agency B simply by changing an agency identifier in a URL, query parameter, request body, or API call.

Agency scope must be derived from trusted authorization records, not blindly accepted from the request.

## 7. Resource-Level Authorization

Authorization must be enforced at the resource level, not merely at the route level.

For example:

```typescript
interface AuthorizationContext {
  subject: string;
  roles: string[];
  permissions: string[];
  agencyIds: string[];
}

interface ResourceAccessRequest {
  action: string;
  resourceType: string;
  resourceId: string;
  agencyId?: string;
}
```

These interfaces illustrate the intended design and must be adapted to existing application types.

The authorization service must verify that the requested action is permitted for the specific resource.

## 8. Deny-by-Default Policy

All protected operations must use a deny-by-default policy.

Access must be denied when:

- No authenticated identity exists.
- The required permission is missing.
- The agency scope is missing or invalid.
- Resource ownership cannot be verified.
- The authorization record is revoked.
- The resource is outside the user's approved scope.
- The authorization service cannot establish a valid decision.

Unexpected authorization errors must not silently grant access.

## 9. Separation of Duties

Sensitive administrative responsibilities must be separated where practical.

Examples:

- A platform operator should not automatically receive audit-review privileges.
- An agency analyst should not automatically manage user accounts.
- An auditor should not modify the evidence being reviewed.
- A resident-support operator should not automatically change performance benchmarks.
- An integration service should not inherit human administrative privileges.

High-impact actions may require an independent approval or second-person review.

## 10. Executive Access Controls

Executive oversight must be implemented through explicitly assigned permissions.

Approved executive reports may provide cross-agency aggregate information.

However, executive status alone must not create unrestricted access to identifiable resident records.

Access to sensitive information must have:

- A documented operational purpose.
- An approved permission.
- Appropriate resource scope.
- Audit logging.
- Additional review where required.

## 11. Auditor Access Controls

Auditor permissions should prioritize evidence integrity.

An auditor may receive approved read-only access to:

- Performance measurement history.
- Accountability events.
- Benchmark definitions.
- Approved audit records.
- Report-generation history.
- Evidence verification metadata.

Auditor permissions must not allow unauthorized modification or deletion of audit evidence.

Audit exports must be protected and logged.

## 12. Administrative Permission Changes

Role and permission changes must be controlled.

Requirements:

- Only authorized administrators may modify assignments.
- Every change must identify the affected account.
- The previous and new authorization state must be recorded.
- The acting administrator must be identified.
- Changes must have timestamps.
- Revoked permissions must take effect within the documented revocation window.
- Privilege escalation attempts must be rejected.

Changes to highly privileged roles should require stronger verification and independent review.

## 13. API Enforcement

Authorization checks must be applied consistently across:

- REST endpoints.
- Administrative endpoints.
- Reporting endpoints.
- Export operations.
- Background jobs.
- Integration interfaces.
- Database access paths exposed through application services.

Frontend visibility controls are not security controls.

Hiding a button does not prevent a user from calling its underlying API.

Every protected backend operation must enforce its own authorization requirements.

## 14. Sensitive Data Protection

Authorization must account for information sensitivity.

Additional restrictions may apply to:

- Identifiable resident information.
- Household records.
- Case-related information.
- Authentication records.
- Security incident information.
- Confidential agency material.

Aggregate reporting must use appropriate privacy safeguards.

Small-group results and combinations of attributes that could identify a resident must be reviewed before release.

## 15. Authorization Audit Events

Record significant authorization events, including:

- Role assignment.
- Role removal.
- Permission changes.
- Agency-scope changes.
- Privileged access.
- Denied sensitive operations.
- Administrative actions.
- Report exports.
- Attempts to access resources outside approved scope.

Audit records should identify:

- Acting subject.
- Requested action.
- Resource category.
- Applicable agency scope.
- Decision.
- Timestamp.
- Correlation identifier.

Avoid logging unnecessary resident data or secrets.

## 16. Authorization Testing

Automated tests must verify:

1. Unauthenticated requests are rejected.
2. Users without permissions are denied.
3. Agency A cannot access Agency B resources.
4. Changing a URL identifier does not bypass authorization.
5. Changing a request-body agency identifier does not bypass authorization.
6. Read-only roles cannot modify records.
7. Auditors cannot alter protected evidence.
8. Revoked permissions stop working.
9. Administrative routes require privileged permissions.
10. Background jobs enforce service identity permissions.
11. Cross-agency aggregate reporting follows approved rules.
12. Direct API calls cannot bypass frontend restrictions.

Tests must include both allowed and denied cases.

## 17. Authorization Verification Register

| Verification | Status | Evidence |
|---|---|---|
| Role definitions | Pending | Approved role matrix |
| Permission catalog | Pending | Permission inventory |
| Deny-by-default | Pending | Authorization tests |
| Agency isolation | Pending | Cross-agency tests |
| Resource authorization | Pending | Resource tests |
| Administrative restrictions | Pending | Privilege tests |
| Auditor restrictions | Pending | Read-only tests |
| Permission revocation | Pending | Revocation tests |
| Audit logging | Pending | Audit test results |
| Sensitive data controls | Pending | Privacy review |
| API enforcement | Pending | Integration tests |

Allowed statuses:

- PASS
- FAIL
- BLOCKED
- NOT APPLICABLE
- NOT RUN

## 18. Definition of Done

Authorization implementation is complete only when:

- Roles are approved and documented.
- Permissions are explicitly defined.
- Access is denied by default.
- Resource-level checks are implemented.
- Agency-level isolation is enforced.
- Privileged operations are restricted.
- Permission changes are auditable.
- Revocation behavior is tested.
- Sensitive information is protected.
- Automated authorization tests pass.
- API enforcement is verified.

## 19. Release Gate

No production release may be described as authorization-verified until cross-agency isolation, resource-level restrictions, privileged operations, and denied-access behavior have been tested.

A role assignment must never be treated as unlimited access.

BEAST must protect the integrity of agency information, resident privacy, and executive accountability through enforceable backend authorization.

---

**BEAST Performance and Accountability Engine**

Stage 3 — Actual Implementation and Verification

Document classification: Security Engineering Standard  
Status: Implementation Requirements  
Verification status: Pending actual implementation and testing
