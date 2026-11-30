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

@test "help lists the four commands" {
    run "$CLI" help
    [ "$status" -eq 0 ]
    for command in install update uninstall version; do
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
