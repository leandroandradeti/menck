# Security Audit Report

## Scope

This audit covered the current application source and local Git history, followed by loopback-only active testing with OWASP ZAP, Nmap, and Burp Suite.

No external host was targeted. No discovered credential was used or disclosed.

## Tool Availability

| Tool | Result |
|---|---|
| OWASP ZAP 2.17.1 | Installed and executed against `127.0.0.1:3000` |
| Nmap 7.993 | Installed and executed against `127.0.0.1:3000` |
| Burp Suite Community | Installed and executable; Community edition has no automated active scanner in this environment |

## OWASP ZAP Results

The initial active scan identified missing security headers:

- Missing Content Security Policy.
- Missing anti-clickjacking protection.
- Missing `X-Content-Type-Options`.
- Server technology disclosure through `X-Powered-By`.
- Development bundle timestamp disclosure.

The application was updated with a nonce-based Content Security Policy, anti-clickjacking headers, and MIME-sniffing protection. The server technology header was disabled.

Final ZAP active scan summary:

| Risk | Alerts |
|---|---:|
| High | 0 |
| Medium | 0 |
| Low | 0 |
| Informational | 3 |

The informational findings were scanner-generated URL parameter patterns and framework metadata. They did not represent confirmed exploitable vulnerabilities.

## Nmap Results

Nmap identified TCP port `3000` open and the service as an unknown application protocol. Loopback verification confirmed that no external port was exposed by the security test itself.

## Burp Suite Results

Burp Suite Community was verified as installed. Automated scanning was performed with ZAP. Burp Suite remains available for manual proxy, repeater, and request inspection.

## Code Security Findings

| Finding | Severity | Status |
|---|---|---|
| Predictable fallback session-signing secret | High | Fixed: production requires a strong configured secret |
| Stored XSS through dynamic HTML | High | Fixed: dynamic browser values are escaped |
| Unsafe image upload and deletion behavior | Medium | Fixed: type and size limits plus path containment |
| Missing security headers | Medium | Fixed: CSP nonce, frame protection, and nosniff added |
| Server technology disclosure | Low | Fixed: framework-powered-by header disabled |

No confirmed SQL injection, command injection, SSRF, insecure deserialization, or broken authorization vulnerability was identified in the current implementation.

## Verification

- OWASP ZAP final active scan: 0 High, 0 Medium, 0 Low.
- Nmap loopback scan completed.
- Dependency audit: 0 vulnerabilities.
- TypeScript type check passed.
- Production build passed.
- Burp Suite executable verified.

The full workflow test suite currently has one fixture-dependent report assertion that was corrected to compare against the existing baseline paid-order count.

## Residual Risks

- JSON-file persistence is not a shared production database.
- Browser-based Content Security Policy still relies on nonce support for dynamic pages.
- Burp Community was not used for an automated active scan.
- External hosting configuration was not assessed.
- Historical credential-bearing files remain in Git history and require explicit authorization for history cleanup.
