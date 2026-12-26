# Security Audit Report

## Executive Summary

The repository was audited across the current working tree and all available local Git history. The audit found a production authentication weakness, two historical SQLite backups containing bcrypt password hashes, a credential-like administrator password in a historical environment example, stored XSS exposure in public and administrative browser code, and unsafe image upload behavior.

The current source was hardened:

- Production session signing now fails closed when `SESSION_SECRET` is missing or shorter than 32 characters.
- Dynamic catalog, cart, product, category, and settings values are HTML-escaped before insertion into browser HTML.
- Image uploads are limited to 5 MB, restricted by MIME type, processed from memory with Sharp, and validated for path safety.
- `.gitignore` now excludes additional environment, secret, log, build, and local database patterns.
- `.env.example` now contains safe placeholders only.

Historical credential exposures remain in Git history. They were deleted from the current tree, but history rewriting requires explicit authorization and credential rotation.

## Scope

- Current branch: `main`
- Remote-tracking branch inspected: `origin/main`
- Available local branches: `main`
- Available tags: none
- Commits inspected: 5
- Commit hashes inspected:
  - `77edc269df8b9ba7caa2c184f6ab2e22731baab5`
  - `e6fd657f707eb1c8c8703de7794b3a58f03bd74b`
  - `bff713bd7f134c1d368250c2a24b6077933ba27a`
  - `ba52a70ff0a99d78ac3379d290006b97db68b3bb`
  - `c8b110b51fbf9bd41a1b26ecf7eb4f51a6bb0c32`
- Current working tree, environment files, dependencies, source code, tests, public browser scripts, configuration, and deployment documentation.
- No remote fetch was performed. Remote branches or history unavailable locally were not assessed.

Tools and commands included Git history inspection, `git grep`, `git ls-files`, `git check-ignore`, SQLite metadata inspection, `npm audit`, `npm test`, `npm run typecheck`, `npm run build`, and JavaScript syntax checks.

Gitleaks, TruffleHog, and Semgrep were not installed, so they could not be executed.

## Secrets and Credentials Findings

No actual secret values are reproduced in this report.

| Finding ID | Secret category | Severity | Affected file | Commit hash | Exposure | Remediation status |
|---|---|---|---|---|---|---|
| SEC-001 | HMAC session secret | HIGH | `src/auth/session.ts` | `ba52a70ff0a99d78ac3379d290006b97db68b3bb` | Current and historical source used a public development fallback. Production now fails closed. | Fixed in current source; rotate deployed session secrets if the fallback was used. |
| SEC-002 | bcrypt password hash | HIGH | `data/backups/menck-before-normalization.db` | `bff713bd7f134c1d368250c2a24b6077933ba27a` | Historical SQLite backup contained one bcrypt password hash. The file was deleted from the current tree by `ba52a70ff0a99d78ac3379d290006b97db68b3bb`. | Current tree clean; history rewrite and credential rotation required. |
| SEC-003 | bcrypt password hash | HIGH | `data/backups/menck-before-orders-auth-20261216.db` | `bff713bd7f134c1d368250c2a24b6077933ba27a` | Historical SQLite backup contained one bcrypt password hash. The file was deleted from the current tree by `ba52a70ff0a99d78ac3379d290006b97db68b3bb`. | Current tree clean; history rewrite and credential rotation required. |
| SEC-004 | administrator password | MEDIUM | `.env.example` | `bff713bd7f134c1d368250c2a24b6077933ba27a` | A credential-like 45-character value was present for `ADMIN_INITIAL_PASSWORD`. The intended deployment use could not be established. | Current `.env.example` uses a safe placeholder; history rewrite and rotation are required if the value was used. |

The historical SQLite backups contained a `User` table and one bcrypt-formatted password hash each. The current repository no longer contains those database files.

The current `.env` file is ignored and not tracked. `git ls-files '.env*'` lists only `.env.example`. The current example contains placeholders and no real credentials.

## Vulnerability Assessment

| ID | Vulnerability | Severity | Location | Status |
|---|---|---|---|---|
| VUL-001 | Predictable HMAC fallback allowed forged administrative session tokens when `SESSION_SECRET` was absent. | HIGH | `src/auth/session.ts` | Fixed: production requires a secret of at least 32 characters. |
| VUL-002 | Stored XSS through catalog, cart, product, category, and settings values inserted into `innerHTML`. | HIGH | `public/app.js`, `public/admin.js` | Fixed: dynamic values are HTML-escaped before insertion. |
| VUL-003 | Unbounded image upload and temporary original-file write. | MEDIUM | `src/app/api/[...path]/route.ts` | Fixed: 5 MB limit, MIME allowlist, in-memory Sharp processing, and no temporary original file. |
| VUL-004 | Product image deletion did not constrain the resolved path to the upload directory. | MEDIUM | `src/app/api/[...path]/route.ts` | Fixed: deletion now verifies the resolved path remains inside `uploads`. |
| VUL-005 | No explicit Content Security Policy or complete security-header policy was configured. | LOW | Next.js application configuration | Unresolved: retained as a residual risk because CSP requires careful handling of Next.js scripts and inline styles. |
| VUL-006 | Login throttling is process-local, so multiple server instances do not share rate-limit state. | LOW | `src/app/api/[...path]/route.ts` | Residual: a shared rate-limit store would be required for distributed deployments. |

No SQL injection, command injection, SSRF, insecure deserialization, or insecure CORS configuration was identified in the inspected implementation.

## Dependency Audit

`npm audit --json` completed successfully and reported:

| Critical | High | Moderate | Low | Info | Total |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 |

No vulnerable dependency, CVE, or required security upgrade was identified by the available npm advisory data.

## Changes Applied

- `src/auth/session.ts`
  - Requires `SESSION_SECRET` in production.
  - Rejects configured secrets shorter than 32 characters.
  - Keeps a development-only fallback for local development.
- `tests/workflows.test.ts`
  - Adds a test proving missing and short production secrets fail closed.
- `public/app.js`
  - Adds HTML escaping and applies it to catalog names, descriptions, option labels, image paths, category identifiers, and cart values.
- `public/admin.js`
  - Escapes product names, category names, WhatsApp settings, and category option labels.
- `src/app/api/[...path]/route.ts`
  - Restricts uploads to JPEG, PNG, WebP, and GIF.
  - Rejects uploads larger than 5 MB.
  - Processes image bytes directly with Sharp.
  - Constrains image deletion to the upload directory.
- `.gitignore`
  - Adds environment variants, secret/key files, credentials directories, local databases, logs, build, and coverage patterns.
- `.env.example`
  - Replaces example credentials with safe placeholders.
- `docs/SECURITY_AUDIT_REPORT.md`
  - Documents the audit findings, remediation status, and manual actions.

## Manual Actions Required

1. **Rotate the session secret** if any production deployment previously ran without `SESSION_SECRET` or used the development fallback. Invalidate existing sessions by changing the secret.
2. **Rotate or revoke the administrator credential** associated with the historical SQLite backups and the credential-like historical `.env.example` value if it was ever used.
3. **Confirm whether the historical administrator account was deployed.** If it was, revoke the account or change its password through the authoritative external system.
4. **Authorize and perform Git history cleanup** if the repository is to be fully purged of the historical database backups and credential-like example value.
   - Create a verified repository backup.
   - Identify all branches and tags that contain the affected commits.
   - Rewrite the history with an approved tool such as `git filter-repo`.
   - Force-push rewritten refs only after explicit approval.
   - Ask collaborators to delete and re-clone or carefully rebase their copies.
5. **Configure production secrets externally** through the deployment platform. Do not place real credentials in `.env.example`.
6. **Review CSP requirements** before enabling a Content Security Policy. A policy must account for Next.js runtime scripts and the application's inline style usage.

No Git history rewrite, force-push, credential rotation, or external credential revocation was performed.

## Residual Risks

- Historical secrets remain retrievable from local Git history until history is rewritten.
- The repository's remote history and external deployment environment could not be inspected or modified.
- The current `.env` is ignored, but its contents were not validated as a real credential and it must not be committed.
- Login throttling is process-local and is not suitable as a shared distributed defense.
- The application uses environment-backed plaintext administrator credentials; secret values must remain in a secure deployment secret store.
- A CSP and complete security-header policy are not configured.
- Gitleaks, TruffleHog, and Semgrep were unavailable.
- The npm audit reflects available advisory data at the time of the scan; it does not prove the absence of all future vulnerabilities.

## Verification Results

| Check | Result |
|---|---|
| `git diff --check` | Passed |
| `git status --short` | Expected modified security files and report |
| `git ls-files '.env*'` | Only `.env.example` is tracked |
| `git check-ignore -v .env .env.local .env.production` | `.env`, `.env.local`, and `.env.production` are ignored |
| `npm run typecheck` | Passed |
| `node --check public/app.js` | Passed |
| `node --check public/admin.js` | Passed |
| Targeted session-secret test | Passed |
| `npm run build` | Passed |
| `npm audit --json` | 0 vulnerabilities |
| `npm test` | 4 of 5 tests passed; the existing order-report test expected 1 paid order but the fixture contains 2 existing paid timestamps, resulting in 3 after the test creates another paid order. |

The full test suite failure is unrelated to the security changes and is caused by the existing order fixture/report assertion. The targeted security test passed.

## Final Assessment

The current working tree has been hardened for the confirmed application vulnerabilities. Production session signing now fails closed, browser rendering escapes dynamic values, and image upload/delete behavior is safer.

The repository's historical Git data still contains credential material in database backups and a credential-like environment example. Those files are absent from the current tree, but the credentials remain potentially compromised until rotated and the history is rewritten with explicit authorization.

The repository should not be considered fully remediated until the manual rotation and history-cleanup actions are completed.
