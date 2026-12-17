---
name: nodejs
description: Keep the Tailor website build and CI reproducible with the approved Node.js runtime.
---

# Node.js build toolchain

- Use Node.js 26.15.0 LTS for local development and CI. Keep the project version file, declared runtime requirement, and workflow in sync.
- Use the npm CLI bundled with that runtime. Commit the npm lockfile and use npm ci in CI so the installed dependency tree matches the lockfile.
- Route local and CI validation through the same package scripts. Check the types, lint, run tests, and build before packaging the generated files.
- Keep Node.js APIs in build-time tooling. Production embeds browser-compatible code and serves the generated static assets from GitHub Pages.

## References

- [Node.js v26.15.0 LTS](https://nodejs.org/en/blog/release/v26.15.0)
- [Node.js 26.15.0 API reference](https://nodejs.org/download/release/v26.15.0/docs/api/)
- [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/)

Documentation accessed on 2026-12-17.
