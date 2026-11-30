# Personal data

Basic, jurisdiction-independent practice.

- **Minimize**: collect only what the feature needs; prefer not storing over protecting.
- **Purpose**: write down in the feature file why each personal field exists.
- **Protect**: encrypt sensitive fields at rest; restrict access by role; never put personal data in URLs.
- **Logs**: never log personal data or secrets; mask identifiers when correlation needs them.
- **Retention**: define how long data lives and how it is deleted; deletion must be possible on request.
- **Exports and backups**: same protection as the primary store.
