# Mobile

Organized after the control groups of the [OWASP Mobile Application Security Verification Standard (MASVS)](https://mas.owasp.org/MASVS/);
testing guidance in the [MASTG](https://mas.owasp.org/MASTG/).

| Group | What to do |
|---|---|
| Storage | Sensitive data only in the platform keystore/keychain; nothing sensitive in logs, backups, clipboard or screenshots of sensitive screens. |
| Crypto | Platform cryptography APIs; keys generated and kept in hardware-backed stores; no hard-coded keys. |
| Auth | Authentication enforced by the backend; biometrics bound to a keystore key, never a local boolean. |
| Network | TLS only; certificate validation never disabled; consider pinning for high-risk apps. |
| Platform | Minimal permissions; exported components and deep links validated; WebViews locked down (no file access, no JavaScript bridges to untrusted content). |
| Code | Dependencies current and scanned; inputs from intents, URLs and files validated; release builds without debug flags. |
| Resilience | For high-risk apps only: tamper and root/jailbreak detection, obfuscation — never a substitute for server-side checks. |
| Privacy | Collect the minimum; declare data use honestly in store listings; let users delete their data. |

Platform specifics come from level 2 skills (Apple's Xcode skills, Google's `android/skills`).
