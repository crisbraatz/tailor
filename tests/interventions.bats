#!/usr/bin/env bats

setup() {
    REPO_ROOT="$(CDPATH='' cd -- "$(dirname "$BATS_TEST_FILENAME")/.." && pwd -P)"
    CHECK="$REPO_ROOT/scripts/check-interventions.sh"
    TMP_DIR="$(mktemp -d)"
}

teardown() {
    rm -rf "$TMP_DIR"
}

@test "repository satisfies human-intervention contract, machine preferences, Top 10, and recovery rules" {
    run sh "$CHECK" repo "$REPO_ROOT"
    [ "$status" -eq 0 ]
    [[ "$output" == *"interventions check passed (repo)"* ]]
}

@test "machine preferences schema accepts valid profile + skillCatalog and rejects persisted language or reviewStyle" {
    cat > "$TMP_DIR/prefs.json" << 'EOF'
{
  "schemaVersion": 1,
  "profile": "professional",
  "skillCatalog": true
}
EOF
    run sh "$CHECK" preferences "$TMP_DIR/prefs.json"
    [ "$status" -eq 0 ]

    cat > "$TMP_DIR/bad-prefs.json" << 'EOF'
{
  "schemaVersion": 1,
  "profile": "layperson",
  "skillCatalog": false,
  "language": "pt-BR",
  "reviewStyle": "condensed"
}
EOF
    run sh "$CHECK" preferences "$TMP_DIR/bad-prefs.json"
    [ "$status" -ne 0 ]
    [[ "$output" == *"must never be persisted"* ]]
}

@test "project.md Features index check enforces most-recent-first ordering with dates" {
    cat > "$TMP_DIR/project.md" << 'EOF'
# App

## Features

- [Checkout](features/checkout.md) (2026-12-14) — complete order payment.
- [Catalog](features/catalog.md) (2026-12-10) — browse available items.
- [Login](features/login.md) (2026-12-01) — sign in with email.
EOF
    run sh "$CHECK" features-order "$TMP_DIR/project.md"
    [ "$status" -eq 0 ]

    cat > "$TMP_DIR/unsorted.md" << 'EOF'
# App

## Features

- [Login](features/login.md) (2026-12-01) — sign in with email.
- [Checkout](features/checkout.md) (2026-12-14) — complete order payment.
EOF
    run sh "$CHECK" features-order "$TMP_DIR/unsorted.md"
    [ "$status" -ne 0 ]
    [[ "$output" == *"most-recent first"* ]]
}
