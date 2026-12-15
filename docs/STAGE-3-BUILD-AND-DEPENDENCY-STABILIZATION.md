
# Stage 3 — Build and Dependency Stabilization

## 1. Purpose

This document establishes the procedures for making the BEAST Performance and Accountability Engine build reproducibly across developer workstations, automated CI environments, and deployment environments.

The objective is to eliminate inconsistent dependency installations, identify missing packages, validate generated database clients, and establish repeatable build evidence.

This document defines required work. It does not certify that the current repository has passed these checks.

## 2. Stabilization Objectives

The project must establish:

1. A documented and supported Node.js version.
2. A documented and supported npm version.
3. A committed and reproducible dependency lockfile.
4. Consistent dependency installation using `npm ci`.
5. Valid package scripts for development, testing, and production builds.
6. Successful TypeScript compilation.
7. Successful Prisma schema validation and client generation, if Prisma is used.
8. Repeatable automated test execution.
9. Working coverage instrumentation.
10. A reproducible production build.
11. Consistent CI and local build behavior.
12. Dependency security review and vulnerability tracking.

## 3. Baseline Inspection

Before changing dependencies, record the existing environment.

Execute:

```bash
node --version
npm --version
git status --short
git branch --show-current
npm run
```

Inspect:

```text
package.json
package-lock.json
tsconfig.json
prisma/schema.prisma
Dockerfile
.github/workflows/
```

Record:

- Current Node.js version.
- Current npm version.
- Declared engine requirements.
- Installed dependency versions.
- Available npm scripts.
- Lockfile presence.
- TypeScript configuration.
- Prisma configuration, if applicable.
- CI build commands.
- Existing build and test failures.

Do not replace configuration before documenting the baseline.

## 4. Runtime Standardization

The project must use one documented Node.js runtime policy.

The selected runtime must:

- Be supported by the project's framework dependencies.
- Be consistent across CI and deployment.
- Be declared in `package.json`.
- Be reflected in the CI workflow.
- Be documented for developers.

Example package configuration:

```json
{
  "engines": {
    "node": ">=22",
    "npm": ">=10"
  }
}
```

The example is a proposed minimum, not confirmation that the existing dependencies support it.

If a different supported runtime is required, update the project policy and all affected environments together.

## 5. Dependency Lockfile Integrity

The dependency lockfile must be committed to version control.

Required checks:

```bash
npm install
npm ci
git status --short
```

Acceptance requirements:

- `package.json` and `package-lock.json` agree.
- `npm ci` completes without dependency-resolution errors.
- Installation does not require undocumented manual changes.
- CI does not silently regenerate or modify the lockfile.
- Dependency changes are reviewed before merging.

Do not delete the lockfile merely to bypass installation errors.

## 6. Package Script Verification

Inspect the `scripts` section of `package.json`.

The project should provide appropriate scripts for:

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

These are illustrative commands. Confirm the actual entry point, installed tooling, output directory, and test framework before adopting them.

Every script must correspond to an installed and configured tool.

A script that exists but cannot execute is not considered operational.

## 7. Coverage Dependency Verification

If Vitest coverage is enabled, verify that the configured coverage provider is installed.

For the V8 provider:

```bash
npm ls vitest
npm ls @vitest/coverage-v8
```

Then execute:

```bash
npm run test:coverage
```

Acceptance requirements:

- The coverage provider resolves correctly.
- Coverage execution completes.
- Coverage output is generated.
- Test failures remain visible.
- Coverage thresholds are documented and enforced where configured.

Do not report a coverage percentage unless it comes from an actual test execution.

## 8. TypeScript Verification

Execute:

```bash
npx tsc --noEmit
```

Review:

- Missing imports.
- Invalid type declarations.
- Incorrect function signatures.
- Unused or inconsistent interfaces.
- Unsafe type assertions.
- Incorrect environment variable types.
- Unhandled asynchronous operations.

TypeScript compilation must complete without errors before a build is accepted.

## 9. Prisma Verification

If Prisma is part of the repository, execute:

```bash
npx prisma validate
npx prisma generate
```

Review:

- Schema validity.
- Database provider configuration.
- Model relationships.
- Required environment variables.
- Generated client compatibility.
- Seed script compatibility.
- Migration consistency.

If a seed command is configured, verify that its referenced file exists and that its database operations match the actual schema.

Do not run destructive migrations against production data during stabilization.

## 10. Production Build Verification

Execute:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

If coverage is configured:

```bash
npm run test:coverage
```

If Prisma is used, include schema validation and client generation at the appropriate point in the build sequence.

Record the exit status and relevant output for every command.

A successful build does not independently prove that the application is secure, correctly authorized, or ready for production.

## 11. Continuous Integration Standard

The CI pipeline must perform the same essential validation as the documented local process.

Recommended stages:

1. Checkout source.
2. Configure the approved Node.js runtime.
3. Install dependencies with `npm ci`.
4. Validate the Prisma schema, if applicable.
5. Generate the Prisma client, if applicable.
6. Run TypeScript checks.
7. Execute automated tests.
8. Generate coverage results, if configured.
9. Compile the production build.
10. Publish test and build artifacts where appropriate.

CI must fail when a required verification step fails.

Secrets must be provided through protected CI secret management rather than committed to the repository.

## 12. Docker Build Verification

If the project uses Docker, verify that:

- The runtime image uses a supported Node.js version.
- Dependencies install reproducibly.
- Required build tools are available during compilation.
- Prisma client generation occurs when needed.
- Compiled output is copied into the runtime image.
- Production dependencies are correctly installed.
- No credentials or development secrets are embedded in the image.

Example:

```bash
docker build -t beast-performance-engine:stage3 .
```

A successful image build is not equivalent to a successful deployment.

## 13. Dependency Security Review

Execute:

```bash
npm audit
npm outdated
```

Review each finding for:

- Severity.
- Affected package.
- Dependency path.
- Available patched version.
- Breaking-change risk.
- Compatibility with the existing application.

Do not automatically apply every dependency update to a production branch.

Critical and high-severity findings require documented remediation decisions before release approval.

## 14. Build Evidence Register

Maintain a record for each verification attempt.

| Verification | Result | Evidence |
|---|---|---|
| Runtime inspection | Pending | Version output |
| Lockfile consistency | Pending | npm ci output |
| TypeScript check | Pending | Compiler output |
| Unit tests | Pending | Test report |
| Coverage | Pending | Coverage report |
| Prisma validation | Pending / N/A | Validation output |
| Prisma generation | Pending / N/A | Generation output |
| Production build | Pending | Build output |
| Docker build | Pending / N/A | Image build output |
| Dependency audit | Pending | Audit report |
| CI verification | Pending | Workflow run |

Use these statuses:

- PASS
- FAIL
- BLOCKED
- NOT APPLICABLE
- NOT RUN

Never convert a pending check into a passing result without evidence.

## 15. Definition of Done

Build and dependency stabilization is complete only when:

- The runtime policy is documented.
- The lockfile is committed and reproducible.
- All required dependencies resolve.
- Package scripts execute as documented.
- TypeScript checks pass.
- Required tests pass.
- Coverage tooling works where configured.
- Prisma validation and generation pass where applicable.
- The production build succeeds.
- CI executes the required checks.
- Docker builds successfully where applicable.
- Security findings have documented dispositions.
- Verification evidence is retained.

## 16. Release Gate

No Stage 3 release may be described as build-verified until the required checks have actually been executed and their results recorded.

Unresolved failures must remain visible in the defect register.

The governing objective is reproducibility, accountability, and verifiable software quality.

---

**BEAST Performance and Accountability Engine**

Stage 3 — Actual Implementation and Verification

Document classification: Engineering Standard  
Status: Implementation Requirements  
Verification status: Pending actual repository execution
