# Runtime boundaries

Original Tailor guidance complementing OWASP ASVS 5.0 for modern runtime boundaries that standard web
checklists often miss. Kept in a separate file so `core.md` stays cleanly aligned with upstream OWASP
updates.

| Area | Check | Reference |
|---|---|---|
| Untrusted LLM / AI output | Treat model output as untrusted user input: validate against strict schemas/allow-lists before executing commands, queries, SQL, HTML rendering, URLs, or tool calls; never concatenate unvalidated external content into privileged instructions. | [OWASP Top 10 for LLM Applications (2025)](https://genai.owasp.org/llm-top-10/) |
| SSRF & DNS rebinding | When fetching user-supplied or externally derived URLs, validate scheme (`https` only by default), resolve DNS and block loopback, link-local, metadata (`169.254.169.254`), and private ranges *at connection time* (or pin the resolved IP) so DNS rebinding cannot bypass the check; re-validate on every redirect hop. | [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) |
| Destructive operations on derived paths or IDs | Before deleting, overwriting, or moving files, buckets, or records from derived paths/identifiers, canonicalize (`realpath`/normalized root), verify containment inside an explicit base directory or tenant boundary, reject symlinks or traversal segments (`..`), and guard bulk deletes with explicit bounds or dry-run checks. | [OWASP Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal), [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) |

## References

- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) — Edition: 2025 — Verified: 2026-12-14
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — Edition: living cheat sheet — Verified: 2026-12-14
- [OWASP Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal) — Edition: living guide — Verified: 2026-12-14
