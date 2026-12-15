
# Stage 3 — Database Schema and Migration Verification

## 1. Purpose

This standard establishes the requirements for validating the BEAST Performance and Accountability Engine database structure, migration history, relational integrity, data consistency, and recovery procedures.

The objective is to ensure that database changes are controlled, reproducible, auditable, and safe for the information and service workflows managed by BEAST.

This document defines verification requirements. It does not claim that the current database has passed these checks.

## 2. Core Objectives

The database verification process must establish:

1. A valid and documented database schema.
2. Reproducible database migrations.
3. Consistent relationships between database entities.
4. Appropriate primary and foreign key constraints.
5. Protection against accidental data loss.
6. Reliable migration execution across environments.
7. Documented backup and recovery procedures.
8. Data integrity checks.
9. Appropriate access restrictions.
10. Auditable database changes.

## 3. Database Inventory

Before modifying the database, inventory the existing implementation.

Inspect:

```text
prisma/schema.prisma
prisma/migrations/
prisma/seed.ts
prisma.config.ts
.env.example
package.json
```

Record:

- Database engine and supported version.
- Schema models and relationships.
- Migration directories.
- Existing migration history.
- Seed configuration.
- Environment variable requirements.
- Index definitions.
- Unique constraints.
- Foreign key behavior.
- Database access configuration.

If a listed file does not exist, record it as absent rather than assuming it is configured.

## 4. Schema Validation

If Prisma is used, execute:

```bash
npx prisma validate
```

Then generate the client:

```bash
npx prisma generate
```

Review the schema for:

- Model naming consistency.
- Primary key definitions.
- Foreign key relationships.
- Required and optional fields.
- Unique constraints.
- Index coverage.
- Timestamp conventions.
- Decimal and numeric precision.
- Nullable field behavior.
- Referential actions.
- Enum compatibility.

All schema changes must have a documented reason.

## 5. Entity Relationship Integrity

Database relationships must reflect the actual business rules of the application.

Review relationships involving:

- Agencies.
- Performance measurements.
- Benchmarks.
- Accountability events.
- Alerts.
- Audit events.
- Reporting periods.
- Metric definitions.
- User and authorization records, if present.

For each relationship, establish:

- Parent entity.
- Child entity.
- Relationship cardinality.
- Required or optional status.
- Deletion behavior.
- Update behavior.
- Applicable uniqueness rules.

No relationship should be added merely because it appears useful. It must reflect a defined application requirement.

## 6. Migration Directory Verification

Inspect the migration history:

```bash
npx prisma migrate status
```

Review every migration for:

- Migration identifier.
- Creation purpose.
- Schema changes.
- Data transformations.
- Destructive operations.
- Index creation or removal.
- Foreign key changes.
- Rollout dependencies.

Migrations must be retained in source control.

Do not modify an already-applied migration to conceal a database inconsistency.

If a correction is required, create a new migration with an explicit explanation.

## 7. Clean Database Reproducibility

A fresh development or test database must be constructible from the committed migration history.

Use an isolated test database.

Where appropriate, execute:

```bash
npx prisma migrate deploy
```

Verify that:

- All expected migrations execute.
- The resulting schema matches the intended schema.
- No unexpected manual database changes are required.
- Application code can connect using the configured test credentials.
- The database can be seeded when a seed process is configured.

Never use a destructive reset command against a production database.

## 8. Migration Safety

Each migration must be reviewed for operational risk.

Special review is required for:

- Dropping tables.
- Dropping columns.
- Changing primary keys.
- Replacing foreign keys.
- Converting data types.
- Making nullable fields required.
- Removing indexes.
- Rewriting large datasets.

Where necessary, use an expand-and-contract approach:

1. Introduce compatible schema changes.
2. Deploy application code that supports both representations.
3. Migrate existing data.
4. Verify the new representation.
5. Remove obsolete structures in a later controlled release.

Production migrations require an approved backup and recovery plan.

## 9. Referential Integrity

Verify that database constraints prevent invalid relationships.

Examples of required tests include:

- A measurement cannot reference a nonexistent agency.
- An accountability event cannot reference a nonexistent measurement when that relationship is required.
- A benchmark cannot reference an invalid metric definition.
- Duplicate records prohibited by business rules cannot be inserted.
- Required parent-child relationships remain consistent.

These are examples of intended integrity checks. Confirm actual model names and relationships against the existing schema.

## 10. Data Quality Rules

Define validation requirements for important fields.

Examples:

| Data category | Validation |
|---|---|
| Reporting period | Valid start and end dates |
| Measurement | Valid numeric value and unit |
| Benchmark | Defined metric and comparison period |
| Agency | Valid unique identifier |
| Alert | Valid severity and status |
| Audit event | Timestamp and event classification |
| Metric definition | Stable identifier and version |

Additional controls must prevent:

- Invalid numeric values.
- Unintended duplicate measurements.
- Missing reporting periods.
- Invalid timestamps.
- Inconsistent metric units.
- Unrecognized status values.

## 11. Index and Query Review

Review indexes for frequently used queries.

Potential index areas include:

- Agency identifiers.
- Metric identifiers.
- Reporting periods.
- Event timestamps.
- Alert status.
- Benchmark versions.
- Audit event classifications.

Indexes must be supported by actual query patterns.

Avoid adding unnecessary indexes that increase write costs and storage usage.

Record query-performance observations before and after significant index changes.

## 12. Transaction Requirements

Operations that must succeed or fail together should use database transactions.

Examples include:

- Creating a measurement and its associated audit record.
- Recording an accountability event and updating its processing state.
- Completing a multi-record data correction.
- Persisting a migration-related application state change.

For critical audit operations, evaluate a transactional outbox design to prevent business data from being committed while its corresponding audit event is lost.

Transaction boundaries must be documented and tested.

## 13. Seed Data Controls

Seed scripts must be reviewed before execution.

Verify:

- Referenced models exist.
- Required fields are supplied.
- Foreign key dependencies are respected.
- Unique values do not collide.
- Repeated execution is safe where intended.
- Test fixtures do not contain real resident information.
- Production seed operations require explicit authorization.

Seed scripts must not silently overwrite existing production records.

## 14. Backup and Recovery

Establish a documented backup policy for each deployment environment.

The policy must identify:

- Backup frequency.
- Retention period.
- Encryption requirements.
- Storage location.
- Access restrictions.
- Recovery ownership.
- Restoration procedures.
- Recovery point objective (RPO).
- Recovery time objective (RTO).

Backups must be tested through restoration exercises.

A backup that has never been restored successfully is not sufficient evidence of recoverability.

## 15. Privacy and Database Security

Database controls must include:

- Least-privilege database accounts.
- Restricted administrative access.
- Encrypted connections where supported.
- Protected credentials.
- Separation of development, test, and production data.
- Appropriate encryption at rest.
- Controlled database exports.
- Documented retention and deletion procedures.

Sensitive resident information must not be copied into public test fixtures, source code, or ordinary application logs.

## 16. Migration Verification Register

Maintain the following evidence register.

| Verification | Status | Required evidence |
|---|---|---|
| Database inventory | Pending | Schema inventory |
| Schema validation | Pending | Validation output |
| Client generation | Pending | Generation output |
| Migration status | Pending | Migration report |
| Clean deployment | Pending | Isolated database result |
| Referential integrity | Pending | Constraint test results |
| Data quality | Pending | Validation test results |
| Transaction behavior | Pending | Transaction tests |
| Seed compatibility | Pending / N/A | Seed execution results |
| Backup restoration | Pending | Restoration evidence |
| Database security | Pending | Security review |

Use only:

- PASS
- FAIL
- BLOCKED
- NOT APPLICABLE
- NOT RUN

## 17. Definition of Done

Database verification is complete only when:

- The schema is inventoried.
- Schema validation succeeds.
- Required migrations are committed.
- Migration execution is reproducible.
- Relationships and constraints are tested.
- Data quality rules are documented.
- Transaction behavior is verified.
- Seed scripts are compatible where applicable.
- Backup restoration is demonstrated.
- Database security requirements are reviewed.
- Evidence is recorded and retained.

## 18. Release Gate

No database release may be described as verified until the required migration, integrity, and recovery checks have been executed.

Any unresolved data integrity issue must be recorded in the Stage 3 defect register.

Database changes must never be allowed to silently compromise resident-service records, performance measurements, or audit evidence.

---

**BEAST Performance and Accountability Engine**

Stage 3 — Actual Implementation and Verification

Document classification: Database Engineering Standard  
Status: Verification Requirements  
Verification status: Pending actual database testing
