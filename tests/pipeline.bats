#!/usr/bin/env bats

setup() {
    REPO_ROOT="$(CDPATH='' cd -- "$(dirname "$BATS_TEST_FILENAME")/.." && pwd -P)"
    CHECK="$REPO_ROOT/scripts/check-pipeline.sh"
    TMP_DIR="$(mktemp -d)"
}

teardown() {
    rm -rf "$TMP_DIR"
}

@test "feature verification ledger passes when every AC-N has automated or human evidence and passed verdict" {
    cat > "$TMP_DIR/orders.md" << 'EOF'
# Orders

## Acceptance criteria

- **AC-1**: Given a valid cart When submitting an order Then the order is stored and returned by id.
- **AC-2**: Given the checkout screen When navigating with VoiceOver Then every control is announced cleanly.

## Verification

| Criterion | Method | Evidence | Verdict |
|---|---|---|---|
| AC-1 | automated | `tests/orders.test.ts :: persists order and returns id` | passed |
| AC-2 | human | User confirmed VoiceOver check on iOS simulator (2026-12-14) | passed |
EOF
    run sh "$CHECK" feature "$TMP_DIR/orders.md"
    [ "$status" -eq 0 ]
    [[ "$output" == *"pipeline check passed (feature)"* ]]
}

@test "feature verification ledger rejects missing criterion proof, placeholder evidence, or pending/failed verdicts" {
    cat > "$TMP_DIR/incomplete.md" << 'EOF'
# Incomplete

## Acceptance criteria

- **AC-1**: Given input When saved Then it persists.
- **AC-2**: Given invalid input When saved Then it fails cleanly.

## Verification

| Criterion | Method | Evidence | Verdict |
|---|---|---|---|
| AC-1 | automated | `<test identifier>` | pending |
EOF
    run sh "$CHECK" feature "$TMP_DIR/incomplete.md"
    [ "$status" -ne 0 ]
    [[ "$output" == *"missing concrete verification evidence"* ]]
    [[ "$output" == *"must be passed before save"* ]]
    [[ "$output" == *"AC-2 has no row"* ]]
}

@test "plan check passes for parallel batches with integration checks, single-task batches without them, and agent/pair/human modes" {
    cat > "$TMP_DIR/plan.md" << 'EOF'
### Batch 1 (parallel)

- [ ] T1 — Define schema · tier: execute · mode: agent · depends: none · status: todo
- [ ] T2 — Add validator · tier: execute · mode: agent · depends: none · status: todo
- Integration check: run build and unit tests for Orders.

### Batch 2

- [ ] T3 — Wire API endpoint · tier: execute · mode: agent · depends: T1, T2 · status: todo

### Batch 3

- [ ] T4 — Fine-tune checkout screen with user · tier: plan · mode: pair · depends: T3 · status: todo

### Batch 4

- [ ] T5 — Confirm VoiceOver pass on device · tier: plan · mode: human · depends: T4 · status: todo
EOF
    run sh "$CHECK" plan "$TMP_DIR/plan.md"
    [ "$status" -eq 0 ]
    [[ "$output" == *"pipeline check passed (plan)"* ]]
}

@test "plan check rejects missing parallel integration check, redundant single-task check, invalid modes, and forward dependencies" {
    cat > "$TMP_DIR/bad-plan.md" << 'EOF'
### Batch 1 (parallel)

- [ ] T1 — First · tier: execute · mode: agent · depends: T2 · status: todo
- [ ] T2 — Second · tier: execute · mode: robot · depends: none · status: todo

### Batch 2

- [ ] T3 — Third · tier: execute · mode: agent · depends: T1 · status: todo
- Integration check: redundant check on a single-task batch.
EOF
    run sh "$CHECK" plan "$TMP_DIR/bad-plan.md"
    [ "$status" -ne 0 ]
    [[ "$output" == *"not in an earlier batch"* ]]
    [[ "$output" == *"invalid execution mode 'robot'"* ]]
    [[ "$output" == *"without an Integration check"* ]]
    [[ "$output" == *"redundant Integration check"* ]]
}
