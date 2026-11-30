# API risks

Organized after the [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/). Applies to REST and GraphQL.

| # | Risk | What to do |
|---|---|---|
| API1 | Broken object level authorization | For every object id received, check on the server that the caller may access that object. Test with another user's id. |
| API2 | Broken authentication | Framework authentication; short-lived tokens; validate signature, issuer, audience and expiry; rate-limit credential endpoints. |
| API3 | Broken object property level authorization | Explicit request and response models; never bind or return whole entities; allow-list writable fields. |
| API4 | Unrestricted resource consumption | Pagination with a maximum page size, request size limits, timeouts, rate limits; GraphQL depth and cost limits. |
| API5 | Broken function level authorization | Deny by default per route and per operation; administrative routes separated and checked. |
| API6 | Unrestricted access to sensitive business flows | Identify flows that harm the business if automated (purchases, sign-ups, coupons) and add limits or friction. |
| API7 | Server-side request forgery | Never fetch user-supplied URLs without an allow-list of hosts and schemes; block internal address ranges. |
| API8 | Security misconfiguration | Strict CORS, security headers, no stack traces, disabled unused HTTP methods, hardened defaults. |
| API9 | Improper inventory management | Versioned API, documented with OpenAPI or schema; old versions retired; no forgotten debug endpoints. |
| API10 | Unsafe consumption of APIs | Treat third-party responses as untrusted input: validate, time out, limit size, never follow redirects blindly. |
