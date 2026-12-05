#!/usr/bin/env bats
# Tests for bin/tailor. Every test runs in a throwaway HOME; the real machine is never touched.

setup() {
    REPO="$(cd "$BATS_TEST_DIRNAME/.." && pwd -P)"
    SANDBOX="$(mktemp -d)"
    export HOME="$SANDBOX"
    export TAILOR_HOME="$SANDBOX/.tailor"
    export TAILOR_SKIP_GIT_CHECK=1
    export TAILOR_ASSUME_YES=1
    export SHELL=/bin/bash
    mkdir -p "$TAILOR_HOME"
    ln -s "$REPO" "$TAILOR_HOME/app"
    CLI="$TAILOR_HOME/app/bin/tailor"
}

teardown() {
    rm -rf "$SANDBOX"
}

@test "help lists the commands" {
    run "$CLI" help
    [ "$status" -eq 0 ]
    for command in install update auto-update uninstall version; do
        [[ "$output" == *"$command"* ]]
    done
}

@test "unknown command exits with status 2" {
    run "$CLI" nonsense
    [ "$status" -eq 2 ]
}

@test "version --short prints dev for a copy that is not a release" {
    cp -R "$REPO" "$SANDBOX/app"
    rm -rf "$SANDBOX/app/.git"
    run "$SANDBOX/app/bin/tailor" version --short
    [ "$status" -eq 0 ]
    [ "$output" = "dev" ]
}

@test "version --short prints the release tag of a tagged checkout" {
    cp -R "$REPO" "$SANDBOX/app"
    rm -rf "$SANDBOX/app/.git"
    git -C "$SANDBOX/app" init --quiet
    git -C "$SANDBOX/app" add -A
    git -C "$SANDBOX/app" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit --quiet -m release
    git -C "$SANDBOX/app" -c tag.gpgsign=false tag v9.9.9
    run "$SANDBOX/app/bin/tailor" version --short
    [ "$status" -eq 0 ]
    [ "$output" = "v9.9.9" ]
}

@test "install without AI tools warns and writes an empty state" {
    run "$CLI" install
    [ "$status" -eq 0 ]
    [[ "$output" == *"no supported AI tool found"* ]]
    grep -q '"schemaVersion": 1' "$TAILOR_HOME/state.json"
}

@test "install links every command and the tier agents into Claude Code" {
    mkdir -p "$HOME/.claude"
    run "$CLI" install
    [ "$status" -eq 0 ]
    for command in "$REPO"/commands/*/; do
        [ -L "$HOME/.claude/skills/$(basename "$command")" ]
    done
    for agent in planner worker scout; do
        [ -L "$HOME/.claude/agents/tailor-$agent.md" ]
    done
    grep -q '"claude-code"' "$TAILOR_HOME/state.json"
}

@test "copilot agents are generated without the internal tier field" {
    mkdir -p "$HOME/.copilot"
    mkdir -p "$HOME/.copilot/session-state"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -f "$HOME/.copilot/agents/tailor-worker.agent.md" ]
    ! grep -q '^tier:' "$HOME/.copilot/agents/tailor-worker.agent.md"
}

@test "antigravity cli is linked into its global skills folder" {
    mkdir -p "$HOME/.gemini/antigravity-cli"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -L "$HOME/.gemini/config/skills/tailor" ]
}

@test "existing folders not created by tailor are never replaced" {
    mkdir -p "$HOME/.claude/skills/tailor"
    echo "mine" > "$HOME/.claude/skills/tailor/notes.txt"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [[ "$output" == *"skipping"* ]]
    [ -f "$HOME/.claude/skills/tailor/notes.txt" ]
}

@test "relink is idempotent" {
    mkdir -p "$HOME/.claude"
    "$CLI" install
    first="$(grep -c '"/' "$TAILOR_HOME/state.json")"
    "$CLI" relink
    second="$(grep -c '"/' "$TAILOR_HOME/state.json")"
    [ "$first" -eq "$second" ]
}

@test "links of a tool that disappeared are removed on relink" {
    mkdir -p "$HOME/.gemini/antigravity-cli"
    "$CLI" install
    [ -L "$HOME/.gemini/config/skills/tailor" ]
    rmdir "$HOME/.gemini/antigravity-cli"
    run "$CLI" relink
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.gemini/config/skills/tailor" ]
    ! grep -q '"antigravity"' "$TAILOR_HOME/state.json"
}

@test "folders created by tailor do not count as a detected tool" {
    mkdir -p "$HOME/.vscode"
    "$CLI" install
    [ -L "$HOME/.copilot/skills/tailor" ]
    ! grep -q '"copilot-cli"' "$TAILOR_HOME/state.json"
    rmdir "$HOME/.vscode"
    run "$CLI" relink
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.copilot/skills/tailor" ]
}

@test "install adds a single PATH block" {
    "$CLI" install
    "$CLI" install
    [ "$(grep -c '>>> tailor >>>' "$HOME/.bashrc")" -eq 1 ]
}

@test "uninstall removes links, PATH block and the home folder, keeping user files" {
    mkdir -p "$HOME/.claude/skills/my-skill"
    "$CLI" install
    run "$CLI" uninstall
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.claude/skills/tailor" ]
    [ -d "$HOME/.claude/skills/my-skill" ]
    ! grep -q 'tailor' "$HOME/.bashrc"
    [ ! -e "$TAILOR_HOME" ]
}

@test "uninstall stops when the user declines" {
    "$CLI" install
    TAILOR_ASSUME_YES='' TAILOR_ASSUME_NO=1 run "$CLI" uninstall
    [ "$status" -eq 1 ]
    [ -d "$TAILOR_HOME" ]
}

@test "update refuses releases when no trusted key is configured" {
    remote="$SANDBOX/remote"
    git init --quiet "$remote"
    git -C "$remote" -c user.name=t -c user.email=t@t commit --quiet --allow-empty -m init
    git -C "$remote" tag v9.9.9
    TAILOR_REPO="$remote" run "$CLI" update
    [ "$status" -eq 1 ]
    [[ "$output" == *"trusted"* ]]
    [ -L "$TAILOR_HOME/app" ]
}

prepare_signed_update() {
    remote="$SANDBOX/remote"
    key="$SANDBOX/signing-key"
    git init --quiet "$remote"
    ssh-keygen -q -t ed25519 -N '' -f "$key"
    mkdir -p "$remote/bin" "$remote/trust"
    cp "$REPO/bin/tailor" "$remote/bin/tailor"
    printf 'test-release %s\n' "$(cat "$key.pub")" > "$remote/trust/allowed_signers"
    mkdir -p "$remote/adapters/claude-code" "$remote/commands/tailor"
    cp "$REPO/adapters/claude-code/adapter.json" "$remote/adapters/claude-code"
    mkdir -p "$remote/templates/agents/claude-code"
    cp "$REPO"/templates/agents/claude-code/*.md "$remote/templates/agents/claude-code/"
    printf 'first version\n' > "$remote/commands/tailor/SKILL.md"
    git -C "$remote" add .
    git -C "$remote" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm initial
    git -C "$remote" -c user.name=t -c user.email=t@t -c gpg.format=ssh -c user.signingkey="$key" tag -sm release v1.0.0
    rm "$TAILOR_HOME/app"
    git clone --quiet --branch v1.0.0 "$remote" "$TAILOR_HOME/app"
    mkdir -p "$HOME/.claude"
    "$CLI" relink
    export TAILOR_REPO="$remote"
}

publish_test_update() {
    git -C "$remote" add .
    git -C "$remote" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm update
    git -C "$remote" -c user.name=t -c user.email=t@t -c gpg.format=ssh -c user.signingkey="$key" tag -sm release v1.1.0
}

@test "automatic update requires opt-in, skips interrupted work, and checks once per day" {
    prepare_signed_update
    run "$CLI" auto-update status
    [[ "$output" == *"disabled"* ]]
    "$CLI" auto-update check
    [ ! -e "$TAILOR_HOME/auto-update.last" ]
    "$CLI" auto-update on

    cd "$SANDBOX"
    mkdir -p .tailor/session
    touch .tailor/session/lock.json
    "$CLI" auto-update check
    [ ! -e "$TAILOR_HOME/auto-update.last" ]
    rm .tailor/session/lock.json
    "$CLI" auto-update check

    printf 'second version\n' > "$remote/commands/tailor/SKILL.md"
    publish_test_update
    "$CLI" auto-update check
    [ "$("$CLI" version --short)" = v1.0.0 ]
    printf '1\n' > "$TAILOR_HOME/auto-update.last"

    run "$CLI" auto-update check
    [ "$status" -eq 0 ]
    [[ "$output" == *"TAILOR_UPDATE_APPLIED"* ]]
    [ "$("$CLI" version --short)" = v1.1.0 ]
    [ "$(cat "$HOME/.claude/skills/tailor/SKILL.md")" = 'second version' ]
    [ ! -e "$TAILOR_HOME/app.old" ]
    "$CLI" auto-update off
    [ ! -e "$TAILOR_HOME/auto-update" ]
}

@test "automatic update rolls back when the signed release cannot refresh its links" {
    prepare_signed_update
    printf '#!/bin/sh\nexit 1\n' > "$remote/bin/tailor"
    publish_test_update
    "$CLI" auto-update on
    run "$CLI" auto-update check
    [ "$status" -eq 0 ]
    [[ "$output" == *"restored the previous version"* ]]
    [[ "$output" != *"TAILOR_UPDATE_APPLIED"* ]]
    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ "$(cat "$HOME/.claude/skills/tailor/SKILL.md")" = 'first version' ]
    [ ! -e "$TAILOR_HOME/update.lock" ]
}

@test "automatic update leaves the installation intact when offline or offered an unsigned release" {
    prepare_signed_update
    "$CLI" auto-update on
    TAILOR_REPO="$SANDBOX/unavailable" run "$CLI" auto-update check
    [ "$status" -eq 0 ]
    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ -s "$TAILOR_HOME/auto-update.last" ]

    git -C "$remote" -c tag.gpgsign=false tag v1.1.0
    printf '1\n' > "$TAILOR_HOME/auto-update.last"
    run "$CLI" auto-update check
    [ "$status" -eq 0 ]
    [[ "$output" == *"not signed by a trusted key"* ]]
    [[ "$output" != *"TAILOR_UPDATE_APPLIED"* ]]
    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ ! -e "$TAILOR_HOME/app.old" ]
}
