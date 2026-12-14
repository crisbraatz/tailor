#!/usr/bin/env bats

setup() {
    REPO_ROOT="$(CDPATH='' cd -- "$(dirname "$BATS_TEST_FILENAME")/.." && pwd -P)"
    TMP_DIR="$(mktemp -d)"
}

teardown() {
    rm -rf "$TMP_DIR"
}

@test "skill routing check passes for the repository offline scenarios" {
    run sh "$REPO_ROOT/scripts/check-skill-routing.sh" "$REPO_ROOT"
    [ "$status" -eq 0 ]
    [[ "$output" == *"skill routing passed"* ]]
}

@test "skill routing check fails if a removed overlapping skill returns" {
    cp -R "$REPO_ROOT/core" "$TMP_DIR/core"
    cp -R "$REPO_ROOT/skills" "$TMP_DIR/skills"
    mkdir -p "$TMP_DIR/skills/vendor/addyosmani-agent-skills/test-driven-development"
    printf -- '---\nname: test-driven-development\ndescription: stub\n---\n' \
        > "$TMP_DIR/skills/vendor/addyosmani-agent-skills/test-driven-development/SKILL.md"

    run sh "$REPO_ROOT/scripts/check-skill-routing.sh" "$TMP_DIR"
    [ "$status" -ne 0 ]
    [[ "$output" == *"removed skill still exists"* ]]
}

@test "skill routing check fails if an own skill omits backing references or verification date" {
    cp -R "$REPO_ROOT/core" "$TMP_DIR/core"
    cp -R "$REPO_ROOT/skills" "$TMP_DIR/skills"
    sed '/^## References$/,$d' "$REPO_ROOT/skills/own/cli-and-scripts/SKILL.md" \
        > "$TMP_DIR/skills/own/cli-and-scripts/SKILL.md"

    run sh "$REPO_ROOT/scripts/check-skill-routing.sh" "$TMP_DIR"
    [ "$status" -ne 0 ]
    [[ "$output" == *"missing '## References'"* ]]
}

@test "skill routing check fails if a new vendored skill is left unrouted (orphan)" {
    cp -R "$REPO_ROOT/core" "$TMP_DIR/core"
    cp -R "$REPO_ROOT/skills" "$TMP_DIR/skills"
    mkdir -p "$TMP_DIR/skills/vendor/trailofbits/unrouted-orphan"
    printf -- '---\nname: unrouted-orphan\ndescription: orphan\n---\n' \
        > "$TMP_DIR/skills/vendor/trailofbits/unrouted-orphan/SKILL.md"

    run sh "$REPO_ROOT/scripts/check-skill-routing.sh" "$TMP_DIR"
    [ "$status" -ne 0 ]
    [[ "$output" == *"skill not routed"* ]]
}

@test "skill routing check fails if vulnerability-triage-brocards adds executable scripts" {
    cp -R "$REPO_ROOT/core" "$TMP_DIR/core"
    cp -R "$REPO_ROOT/skills" "$TMP_DIR/skills"
    printf '#!/bin/sh\necho bad\n' \
        > "$TMP_DIR/skills/vendor/trailofbits/vulnerability-triage-brocards/helper.sh"

    run sh "$REPO_ROOT/scripts/check-skill-routing.sh" "$TMP_DIR"
    [ "$status" -ne 0 ]
    [[ "$output" == *"must be pure Markdown"* ]]
}
