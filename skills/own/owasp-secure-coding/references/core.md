# Core controls

Organized after the areas of the [OWASP Application Security Verification Standard (ASVS)](https://owasp.org/www-project-application-security-verification-standard/);
topic guidance in the [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/).

| Area | Check | Reference |
|---|---|---|
| Architecture | Trust boundaries are known; security controls are centralized, not copied per feature. | [Secure design](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html) |
| Authentication | Framework identity stack; strong password hashing (Argon2id, scrypt or bcrypt); MFA available for privileged users; rate-limited login. | [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| Sessions | Secure, HttpOnly, SameSite cookies; rotation on login; server-side expiry. | [Session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) |
| Access control | Deny by default; check ownership of every object; no authorization decided on the client. | [Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) |
| Input and output | Allow-list validation; contextual output encoding; safe templating; no dynamic code evaluation. | [Input validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [XSS prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) |
| Injection | Parameterized queries, safe process APIs without shells, path normalization. | [Injection prevention](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html) |
| Cryptography | Platform libraries only; no custom algorithms; keys in a key store; TLS everywhere. | [Cryptographic storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) |
| Errors and logging | Generic messages to users; structured security events in logs; no secrets or personal data logged. | [Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |
| Data protection | Least data; encryption at rest for sensitive data; no sensitive data in URLs. | [personal-data.md](personal-data.md) |
| Communication | HTTPS only, HSTS, modern TLS; certificate validation never disabled. | [Transport layer security](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html) |
| Files | Validate type and size; store outside the web root; random names; scan when possible. | [File upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) |
| Configuration | Security headers (CSP, frame-ancestors, referrer policy); no debug in production; least-privilege service accounts. | [HTTP headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) |
| Dependencies | Lockfile, pinned versions, dependency scanner in CI, `supply-chain-risk-auditor` before adding a package. | [Vulnerable dependency management](https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html) |
| CI/CD | Least-privilege tokens; third-party actions pinned to a commit; secrets only in the CI secret store. | [CI/CD security](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html) |
