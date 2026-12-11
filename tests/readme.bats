#!/usr/bin/env bats
# Representative audience-first README verification fixtures (core/project-readme.md).

setup() {
    REPO="$(CDPATH='' cd -- "$BATS_TEST_DIRNAME/.." && pwd -P)"
    WORK="$(mktemp -d)"
}

teardown() {
    rm -rf "$WORK"
}

@test "open-source library README follows badge order, omits unreleased badge, and resolves guides" {
    proj="$WORK/oss-lib"
    mkdir -p "$proj/.tailor" "$proj/docs"
    touch "$proj/LICENSE" "$proj/CONTRIBUTING.md" "$proj/docs/repository.md"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "profile": "professional",
  "readmeAudience": "developer",
  "saveMode": "branch",
  "repository": {
    "remote": "origin",
    "host": "github",
    "provider": "github",
    "defaultBranch": "main",
    "visibility": "public",
    "collaboration": "solo"
  }
}
EOF

    cat > "$proj/README.md" << 'EOF'
# MetaphonePtBr

Brazilian Portuguese phonetic encoding library for name and text matching.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/example/metaphone-pt-br/actions/workflows/ci.yml/badge.svg)](https://github.com/example/metaphone-pt-br/actions/workflows/ci.yml)
[![Platform](https://img.shields.io/badge/platform-.NET%2010-555.svg)](#quick-start)

## Status

Initial scaffold in development; no package has been published yet.

## Quick start

Run `dotnet test` locally from the repository root to verify the scaffold.

## Planned

- Phonetic encoder API and NuGet package publication.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/repository.md](docs/repository.md).
EOF

    run sh "$REPO/scripts/check-readme.sh" "$proj"
    [ "$status" -eq 0 ]
}

@test "end-user product README refreshes on first feature without published-release claims until a release exists" {
    proj="$WORK/end-user-app"
    mkdir -p "$proj/.tailor" "$proj/docs"
    touch "$proj/LICENSE" "$proj/docs/deploy.md" "$proj/docs/repository.md"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "profile": "layperson",
  "readmeAudience": "end-user",
  "saveMode": "branch",
  "repository": {
    "remote": "origin",
    "host": "github",
    "provider": "github",
    "defaultBranch": "main",
    "visibility": "public",
    "collaboration": "solo"
  }
}
EOF

    # 1. Scaffold README: honest availability, planned capabilities separate, no release badge.
    cat > "$proj/README.md" << 'EOF'
# Chronova

Organize your photos and videos by capture time.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/example/chronova/actions/workflows/ci.yml/badge.svg)](https://github.com/example/chronova/actions/workflows/ci.yml)

## Current availability

In development — not yet released. Follow [docs/deploy.md](docs/deploy.md) once the first release is ready.

## Planned

- Chronological photo and video organization.
EOF

    run sh "$REPO/scripts/check-readme.sh" "$proj"
    [ "$status" -eq 0 ]

    # 2. First feature lands: README refreshes usage/examples while still omitting unpublished release claims.
    cat > "$proj/README.md" << 'EOF'
# Chronova

Organize your photos and videos by capture time.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/example/chronova/actions/workflows/ci.yml/badge.svg)](https://github.com/example/chronova/actions/workflows/ci.yml)

## Current availability

Working from source (first release not published yet).

## Try it now

Build locally with `go build ./cmd/chronova` and run `./chronova --dry-run ./photos`.

## Maintainers

See [docs/deploy.md](docs/deploy.md) and [docs/repository.md](docs/repository.md).
EOF

    run sh "$REPO/scripts/check-readme.sh" "$proj"
    [ "$status" -eq 0 ]

    # 3. Once a release exists, the release badge is allowed in order License -> CI -> Release -> Ecosystem.
    cat > "$proj/README.md" << 'EOF'
# Chronova

Organize your photos and videos by capture time.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/example/chronova/actions/workflows/ci.yml/badge.svg)](https://github.com/example/chronova/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/example/chronova)](https://github.com/example/chronova/releases)
[![Platforms](https://img.shields.io/badge/platforms-macOS%20%7C%20Linux%20%7C%20Windows-555.svg)](#install)

## Install

Download the latest release from GitHub Releases and run `chronova`.
EOF

    run sh "$REPO/scripts/check-readme.sh" --released "$proj"
    [ "$status" -eq 0 ]
}

@test "private shared project README omits open-source badges and guides operators cleanly" {
    proj="$WORK/private-ops"
    mkdir -p "$proj/.tailor" "$proj/docs"
    touch "$proj/docs/deploy.md" "$proj/docs/repository.md"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "profile": "professional",
  "readmeAudience": "operator",
  "saveMode": "branch",
  "repository": {
    "remote": "origin",
    "host": "gitlab",
    "provider": "gitlab",
    "defaultBranch": "main",
    "visibility": "private",
    "collaboration": "team"
  }
}
EOF

    cat > "$proj/README.md" << 'EOF'
# Billing Sync Service

Internal service synchronizing invoices with the accounting ledger.

## Current status

Initial scaffold verified locally; first business workflow pending.

## Run locally

Run `make check` to verify formatting, build, and startup checks.

## Operations and collaboration

- Deployment guide: [docs/deploy.md](docs/deploy.md)
- Repository rules: [docs/repository.md](docs/repository.md)
EOF

    run sh "$REPO/scripts/check-readme.sh" "$proj"
    [ "$status" -eq 0 ]
}

@test "check-readme rejects wrong badge order, premature release claims, private OSS badges, and broken links" {
    proj="$WORK/bad-readme"
    mkdir -p "$proj/.tailor"
    touch "$proj/LICENSE"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "readmeAudience": "end-user",
  "repository": {
    "host": "github",
    "visibility": "public"
  }
}
EOF

    cat > "$proj/README.md" << 'EOF'
# BadApp

[![CI](https://github.com/example/bad/actions/workflows/ci.yml/badge.svg)](https://github.com/example/bad/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/example/bad)](https://github.com/example/bad/releases)

Download the latest release from `https://github.com/example/bad/releases/latest/download/app.tar.gz`.
See [docs/missing.md](docs/missing.md).
EOF

    run sh "$REPO/scripts/check-readme.sh" "$proj"
    [ "$status" -eq 1 ]
    [[ "$output" == *"badge out of order"* ]]
    [[ "$output" == *"before any release exists"* ]]
    [[ "$output" == *"published-release claim"* ]]
    [[ "$output" == *"broken relative link"* ]]

    priv="$WORK/bad-private"
    mkdir -p "$priv/.tailor"
    touch "$priv/LICENSE"
    cat > "$priv/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "readmeAudience": "contributor",
  "repository": {
    "host": "github",
    "visibility": "private"
  }
}
EOF
    cat > "$priv/README.md" << 'EOF'
# SecretApp

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
EOF

    run sh "$REPO/scripts/check-readme.sh" "$priv"
    [ "$status" -eq 1 ]
    [[ "$output" == *"private repository"* ]]
}
