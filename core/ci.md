# CI, scaffold parity, and first-run verification

Every new project scaffold must pass its first validation pipeline cleanly — without product features,
without deployment credentials, and without surprises between local checks and hosted CI.

## 1. Minimum runnable scaffold and local/CI parity

A scaffold is runnable before the first feature arrives, while keeping all product behavior for
`tailor-add-feature`:

1. **Clean dependency install from lockfiles**: generate and commit lockfiles, then verify a clean
   locked install using the exact command CI will run (for example `npm ci`,
   `pnpm install --frozen-lockfile`, `dotnet restore --locked-mode`, `uv sync --locked`,
   `go mod download` with `go.sum`).
2. **Startup or build check**: verify the project compiles/builds with zero warnings and that the
   minimal entrypoint starts cleanly (or answers its scaffold health check for services).
3. **First-run test behavior (no product behavior)**:
   - Run the test runner with the exact CI command.
   - If the selected test runner fails when zero tests exist, prefer its documented empty-suite mode
     (for example `--passWithNoTests` in Jest/Vitest).
   - If the runner does not support an empty-suite mode (or requires at least one test to execute),
     add **one minimal scaffold smoke test** that verifies process startup or the scaffold health check.
     Never add sample product features or business logic to satisfy the test runner.
4. **Exact local/CI gate parity**: run the formatter check, build/analyzers with warnings as errors,
   tests, OSV-Scanner, and gitleaks locally using the **exact same commands** configured in the CI file.

## 2. CI version and pinning policy (separate from product stack LTS)

CI infrastructure has its own version policy, independent from the product stack's LTS-first policy.
Verify both policies independently when generating or updating pipelines:

- **Resolve current stable versions at generation time**: look up the maintainers' current stable
  compatible releases for every CI action, plugin, reusable job, container image, and runner image.
  Never copy stale versions from memory or skip compatibility checks.
- **Pin by default with the safest provider-native mechanism** (for every generated project):
  - **GitHub Actions**: pin third-party and official actions to a verified full 40-character commit SHA
    with a readable version comment (for example `actions/checkout@<40-char-sha> # vX.Y.Z`).
  - **Container images** (GitLab CI `image:`, GitHub Actions `container:`, service containers): pin by
    immutable digest (`<image>:<tag>@sha256:<digest>`).
  - **Reusable jobs, templates, and plugins**: pin to an immutable commit SHA, digest, or exact
    verified release reference supported by the provider.
  - **Runner images**: pick a current stable supported runner image for the stack's target OS.
- **Compatibility exceptions**: if a provider or ecosystem cannot use a full SHA or digest, record the
  exact reason in an inline comment next to the pin and in `.tailor/project.md` (or an ADR when it
  changes an architectural constraint).

## 3. Modeling and validating the generated CI config

Before saving, validate the generated configuration (using local linters/parsers when available and
structural review against the rules below) and model every concern explicitly:

- **Events and target**: validate pushes and PRs/MRs against the integration branch
  (`repository.baseBranch` or `repository.defaultBranch`). Scope independent targets separately.
- **Names**: prefer `ci`, `release` and `deploy` where named workflows exist. Prefix
  independent products when needed, such as `website-ci` and `website-deploy`. Preserve
  working conventions on adoption. Check name-based triggers and badges before renaming.
- **Required result**: use `verify` directly for one job or aggregate every planned check
  with a final job that runs even after failure. Require the plan and all expected
  results. Only accept skips explicitly excluded by the plan. Missing, failed or
  cancelled work must block success. Use a successful pipeline where names are unavailable.
  Document the result in the guide. Ask the owner to confirm it passes before replacing
  existing required checks. Never change host settings.
- **Minimal permissions**: declare least-privilege token permissions (for example
  `permissions: { contents: read }` at workflow level in GitHub Actions; minimal job permissions in
  GitLab CI).
- **Fork safety**: validation jobs must never expose write permissions or deployment secrets to
  untrusted fork pull/merge requests.
- **Supported runners**: verify every job targets a runner OS/architecture supported by the provider
  and required by the stack.
- **Separate credential-free validation from deploy jobs**:
  - Validation CI (`ci.yml` or validation stages) must run and pass with **zero user accounts,
    deployment credentials, or custom secrets**.
  - Put deployment in a separate workflow file (`deploy.yml`) or in explicitly gated deploy jobs (tag,
    manual trigger, or protected environment) so missing deploy credentials never break the scaffold's
    first validation pipeline.
- **Prerequisites without noise**: surface a required account, runner, permission, or secret only when
  it actually matters and cannot be inferred. Explain the required owner action in plain words adapted
  to `profile`, without ever collecting credentials.
- **Code host vs. product host**: generate the CI config for `repository.host` even when the product
  deploys elsewhere ([git.md](git.md)). Skip hosted CI files for local-only repositories
  (`repository.host = "none"`), and use provider-neutral CI guidance when the provider is unknown.

## 4. Observing the first run and diagnosing failures

Tailor never asks for credentials and never calls hosting APIs directly. After pushing the scaffold:

- **When remote checks are observable**: if an authenticated host CLI is already available in the local
  environment (`gh` for GitHub, `glab` for GitLab) — or if the user shares the remote failure output —
  inspect the first validation run on the host.
  - If a validation step fails for a reason within Tailor's scope (workflow syntax, runner/toolchain
    setup, empty-suite exit code, lockfile/cache mismatch, analyzer or scanner invocation), diagnose
    the failure and fix it within the two-attempt limit ([pipeline.md](pipeline.md#attempt-limit)).
  - If the failure is an external blocker (missing account, billing/runner quota, CI disabled on the
    host, repository/organization permission policy, or an explicitly triggered deploy missing secrets),
    stop and report in plain language adapted to `profile`:
    1. **Failing step** — exact job and step name.
    2. **Impact** — what is blocked remotely vs. what already passed locally.
    3. **What Tailor tried** — the local parity checks and any in-scope fixes already attempted.
    4. **Smallest action needed** — the single minimal step for the user, never asking for credentials.
- **When remote checks are not observable**: prefer the verified local parity result, record it in
  `.tailor/project.md`, and explicitly label the remote CI status as **unverified** (or **not
  applicable** for local-only repositories). Never claim remote CI passed unless it was actually
  observed.
