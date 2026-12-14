#!/usr/bin/env bats

setup() {
    REPO_ROOT="$(CDPATH='' cd -- "$(dirname "$BATS_TEST_FILENAME")/.." && pwd -P)"
    CHECK="$REPO_ROOT/scripts/check-context-budget.sh"
    TMP_DIR="$(mktemp -d)"
}

teardown() {
    rm -rf "$TMP_DIR"
}

@test "compact project.md with trimmed 20-row history passes context budget check" {
    cat > "$TMP_DIR/project.md" << 'EOF'
# Bakery Orders

## Business

- **Goal**: Online cake pickup ordering.

## Stack

| Technology | Version | Why |
|---|---|---|
| Astro | 5.1 | Fast static pages |

## Architecture

Modular monolith.

## Features

- [Order placement](features/order-placement.md) — customers place pickup orders.

## Pending

None.

## History

| Date | Command | Summary |
|---|---|---|
EOF
    i=1
    while [ "$i" -le 20 ]; do
        printf '| 2026-12-%02d | tailor-add-feature | Delivered item %d |\n' "$i" "$i" >> "$TMP_DIR/project.md"
        i=$((i + 1))
    done

    run sh "$CHECK" project "$TMP_DIR/project.md"
    [ "$status" -eq 0 ]
    [[ "$output" == *"context budget passed (project)"* ]]
}

@test "project.md fails when History exceeds 20 rows, Features embeds inline criteria, or file exceeds 16 KB" {
    cat > "$TMP_DIR/bloated.md" << 'EOF'
# Bloated

## Business
Goal.

## Stack
Node.

## Architecture
Monolith.

## Features
- Given a user When clicking submit Then order is created.

## Pending
None.

## History

| Date | Command | Summary |
|---|---|---|
EOF
    i=1
    while [ "$i" -le 25 ]; do
        printf '| 2026-12-01 | tailor-add-feature | Entry %d %s |\n' "$i" "$(printf '%0700d' 0)" >> "$TMP_DIR/bloated.md"
        i=$((i + 1))
    done

    run sh "$CHECK" project "$TMP_DIR/bloated.md"
    [ "$status" -ne 0 ]
    [[ "$output" == *"exceeds 16384-byte hard ceiling"* ]]
    [[ "$output" == *"compact link index"* ]]
    [[ "$output" == *"maximum 20"* ]]
}

@test "compact checkpoint.json passes and bloated or transcript-bearing checkpoint fails" {
    cat > "$TMP_DIR/checkpoint.json" << 'EOF'
{
  "command": "tailor-add-feature",
  "step": "execution",
  "detail": "Batch 2 in progress",
  "next": "Run T4 in pair mode",
  "slug": "checkout",
  "attempts": { "T3": 1 },
  "activeTask": { "id": "T4", "batch": 2, "mode": "pair" },
  "updatedAt": "2026-12-14T18:00:00Z"
}
EOF
    run sh "$CHECK" checkpoint "$TMP_DIR/checkpoint.json"
    [ "$status" -eq 0 ]
    [[ "$output" == *"context budget passed (checkpoint)"* ]]

    # Reject raw transcript blobs and oversized checkpoints (>8 KB)
    big_blob="$(printf '%09000d' 0)"
    jq -n --arg blob "$big_blob" '{
        command: "tailor-add-feature",
        step: "interview",
        next: "ask next question",
        updatedAt: "2026-12-14T18:00:00Z",
        transcript: $blob
    }' > "$TMP_DIR/bloated-checkpoint.json"

    run sh "$CHECK" checkpoint "$TMP_DIR/bloated-checkpoint.json"
    [ "$status" -ne 0 ]
    [[ "$output" == *"exceeds 8192-byte hard ceiling"* ]]
    [[ "$output" == *"never raw transcripts"* ]]
}

@test "tailor entry command remains read-only, skips startup model guard, and defines status overview" {
    entry="$REPO_ROOT/commands/tailor/SKILL.md"
    grep -Fq 'read-only' "$entry"
    grep -Fq 'skip' "$entry"
    grep -Fq 'session model startup guard' "$entry"
    grep -Fq 'status' "$entry"
    grep -Fq 'Project & stack' "$entry"
    grep -Fq 'Progress' "$entry"
    grep -Fq 'Pending' "$entry"
    grep -Fq 'Session' "$entry"
    grep -Fq 'Next step' "$entry"
}
