#!/usr/bin/env bats
# Representative scaffold and first-pipeline verification fixtures (core/ci.md).

setup() {
    REPO="$(CDPATH='' cd -- "$BATS_TEST_DIRNAME/.." && pwd -P)"
    WORK="$(mktemp -d)"
}

teardown() {
    rm -rf "$WORK"
}

create_minimal_runnable_project() {
    dir="$1"
    test_mode="$2"
    mkdir -p "$dir/.tailor" "$dir/src" "$dir/tests" "$dir/docs"

    # Committed lockfile representing pinned dependencies.
    cat > "$dir/deps.lock" << 'EOF'
lockfileVersion=1
runtime=posix-sh
EOF

    # Minimal runnable entrypoint with health check (no product features).
    cat > "$dir/src/app.sh" << 'EOF'
#!/bin/sh
set -eu
case "${1:-}" in
    --health) echo "ok" ;;
    *) echo "started" ;;
esac
EOF
    chmod +x "$dir/src/app.sh"

    # Shared commands used identically locally and in CI.
    cat > "$dir/scripts.sh" << 'EOF'
#!/bin/sh
set -eu
case "${1:-}" in
    install-locked)
        test -f deps.lock
        ;;
    format-check)
        test -f src/app.sh
        ;;
    build-and-start)
        sh -n src/app.sh
        [ "$(sh src/app.sh --health)" = "ok" ]
        ;;
    test-empty-suite)
        # Documented empty-suite mode passes when no product tests exist.
        found="$(find tests -name '*.test.sh' 2>/dev/null || true)"
        if [ -z "$found" ]; then
            echo "0 product tests (empty-suite mode enabled)"
            exit 0
        fi
        for t in $found; do sh "$t"; done
        ;;
    test-strict)
        # Strict runner requires at least one test (satisfied by scaffold smoke test).
        found="$(find tests -name '*.test.sh' 2>/dev/null || true)"
        [ -n "$found" ] || { echo "no tests found" >&2; exit 1; }
        for t in $found; do sh "$t"; done
        ;;
    scan)
        # Credential-free dependency and secret parity check placeholder.
        ! grep -rnE 'BEGIN (RSA|OPENSSH) PRIVATE KEY' src tests
        ;;
    *)
        exit 2
        ;;
esac
EOF
    chmod +x "$dir/scripts.sh"

    if [ "$test_mode" = "smoke" ]; then
        cat > "$dir/tests/health.test.sh" << 'EOF'
#!/bin/sh
set -eu
[ "$(sh src/app.sh --health)" = "ok" ]
EOF
        chmod +x "$dir/tests/health.test.sh"
    fi
}

@test "GitHub Actions scaffold passes first-run validation with no product tests and absent deploy credentials" {
    proj="$WORK/gh-project"
    create_minimal_runnable_project "$proj" empty
    mkdir -p "$proj/.github/workflows"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "saveMode": "branch",
  "repository": {
    "remote": "origin",
    "host": "github",
    "provider": "github",
    "defaultBranch": "main",
    "visibility": "public",
    "collaboration": "solo",
    "protection": { "branchProtected": true, "requiredChecks": ["validate"] }
  }
}
EOF

    cat > "$proj/.github/workflows/ci.yml" << 'EOF'
name: ci
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: sh scripts.sh install-locked
      - run: sh scripts.sh format-check
      - run: sh scripts.sh build-and-start
      - run: sh scripts.sh test-empty-suite
      - run: sh scripts.sh scan
EOF

    # Deploy pipeline is separate and gated so absent deploy credentials never break validation.
    cat > "$proj/.github/workflows/deploy.yml" << 'EOF'
name: deploy
on:
  push:
    tags: ["v*"]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Deploy
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
        run: test -n "$DEPLOY_TOKEN"
EOF

    run sh "$REPO/scripts/check-ci-scaffold.sh" "$proj"
    [ "$status" -eq 0 ]

    # Execute the exact credential-free CI validation commands with deploy credentials unset.
    run env -u DEPLOY_TOKEN sh -c "cd '$proj' && sh scripts.sh install-locked && sh scripts.sh format-check && sh scripts.sh build-and-start && sh scripts.sh test-empty-suite && sh scripts.sh scan"
    [ "$status" -eq 0 ]
}

@test "GitLab CI scaffold on non-main defaultBranch passes with smoke test, digest-pinned image, and absent deploy credentials" {
    proj="$WORK/gl-project"
    create_minimal_runnable_project "$proj" smoke

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "saveMode": "branch",
  "repository": {
    "remote": "origin",
    "host": "gitlab",
    "provider": "gitlab",
    "defaultBranch": "trunk",
    "visibility": "private",
    "collaboration": "team",
    "protection": { "branchProtected": true, "requiredChecks": ["validate"] }
  }
}
EOF

    cat > "$proj/.gitlab-ci.yml" << 'EOF'
stages:
  - validate
  - deploy

image: alpine:3.21@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

validate:
  stage: validate
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == "trunk"
  script:
    - sh scripts.sh install-locked
    - sh scripts.sh format-check
    - sh scripts.sh build-and-start
    - sh scripts.sh test-strict
    - sh scripts.sh scan

deploy:
  stage: deploy
  when: manual
  rules:
    - if: $CI_COMMIT_TAG
  script:
    - test -n "$DEPLOY_TOKEN"
EOF

    run sh "$REPO/scripts/check-ci-scaffold.sh" "$proj"
    [ "$status" -eq 0 ]

    run env -u DEPLOY_TOKEN sh -c "cd '$proj' && sh scripts.sh install-locked && sh scripts.sh format-check && sh scripts.sh build-and-start && sh scripts.sh test-strict && sh scripts.sh scan"
    [ "$status" -eq 0 ]
}

@test "local-only scaffold passes verification without hosted CI files" {
    proj="$WORK/local-project"
    create_minimal_runnable_project "$proj" empty

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "saveMode": "main",
  "repository": {
    "remote": null,
    "host": "none",
    "provider": "none",
    "defaultBranch": "main",
    "visibility": "local",
    "collaboration": "solo",
    "protection": null
  }
}
EOF

    run sh "$REPO/scripts/check-ci-scaffold.sh" "$proj"
    [ "$status" -eq 0 ]

    run sh -c "cd '$proj' && sh scripts.sh install-locked && sh scripts.sh format-check && sh scripts.sh build-and-start && sh scripts.sh test-empty-suite && sh scripts.sh scan"
    [ "$status" -eq 0 ]
}

@test "check-ci-scaffold rejects unpinned actions, secrets in validation CI, unpinned images, and wrong default branch" {
    proj="$WORK/bad-gh"
    mkdir -p "$proj/.tailor" "$proj/.github/workflows"
    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "repository": { "host": "github", "defaultBranch": "trunk" }
}
EOF
    cat > "$proj/.github/workflows/ci.yml" << 'EOF'
name: ci
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "${{ secrets.DEPLOY_TOKEN }}"
EOF

    run sh "$REPO/scripts/check-ci-scaffold.sh" "$proj"
    [ "$status" -eq 1 ]
    [[ "$output" == *"unpinned GitHub Action"* ]]
    [[ "$output" == *"credential-free"* ]]
    [[ "$output" == *"defaultBranch 'trunk'"* ]]

    gl="$WORK/bad-gl"
    mkdir -p "$gl/.tailor"
    cat > "$gl/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "repository": { "host": "gitlab", "defaultBranch": "main" }
}
EOF
    cat > "$gl/.gitlab-ci.yml" << 'EOF'
image: node:22
validate:
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
  script:
    - echo ok
EOF

    run sh "$REPO/scripts/check-ci-scaffold.sh" "$gl"
    [ "$status" -eq 1 ]
    [[ "$output" == *"unpinned container image"* ]]
}

@test "custom workflow names and pinned actions without labels use the product branch" {
    mkdir -p "$WORK/.tailor" "$WORK/.github/workflows"
    echo '{"repository":{"host":"github","defaultBranch":"main","baseBranch":"site","protection":{"requiredChecks":["verify"]}}}' > "$WORK/.tailor/state.json"
    file="$WORK/.github/workflows/site.yaml"
    cat > "$file" <<'END'
on:
  push: {branches: [site]}
  pull_request: {branches: [site]}
permissions: {contents: read}
jobs:
  verify:
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
  publish:
    if: github.event_name == 'push' && github.ref_type == 'tag'
    permissions: {contents: write}
END
    sh "$REPO/scripts/check-ci-scaffold.sh" "$WORK"
    sed '/    if:/d' "$file" > "$WORK/tmp"
    mv "$WORK/tmp" "$file"
    run sh "$REPO/scripts/check-ci-scaffold.sh" "$WORK"
    [ "$status" -eq 1 ]
    [[ "$output" == *"read-only permissions"* ]]
}

@test "aggregate verification must include every prerequisite and fail closed" {
    mkdir -p "$WORK/.tailor" "$WORK/.github/workflows"
    echo '{"repository":{"host":"github","protection":{"requiredChecks":["verify","lint"]}}}' > "$WORK/.tailor/state.json"
    file="$WORK/.github/workflows/ci.yml"
    cat > "$file" <<'END'
on: [push, pull_request]
permissions: {contents: read}
jobs:
  lint:
    steps: [{run: lint}]
  verify:
    needs: [lint]
    if: always()
    permissions: {}
    steps:
      - env:
          PASSED: ${{ needs.lint.result == 'success' }}
        run: test "$PASSED" = true
END
    sh "$REPO/scripts/check-ci-scaffold.sh" "$WORK"
    cp "$file" "$WORK/base"
    for edit in '/needs: /d' '/if: /d' 's/success/skipped/' 's/lint/build/g' 's/always()/false/'; do
        sed "$edit" "$WORK/base" > "$file"
        run sh "$REPO/scripts/check-ci-scaffold.sh" "$WORK"
        [ "$status" -ne 0 ]
    done
}
