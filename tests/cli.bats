#!/usr/bin/env bats
# Tests for bin/tailor. Every test runs in a throwaway HOME; the real machine is never touched.

setup() {
    REPO="$(cd "$BATS_TEST_DIRNAME/.." && pwd -P)"
    SANDBOX="$(mktemp -d)"
    SANDBOX="$(cd "$SANDBOX" && pwd -P)"
    export HOME="$SANDBOX"
    export TAILOR_HOME="$SANDBOX/.tailor"
    export TAILOR_SKIP_GIT_CHECK=1
    export TAILOR_SKIP_NODE_CHECK=1
    export TAILOR_ASSUME_YES=1
    export SHELL=/bin/bash
    mkdir -p "$TAILOR_HOME"
    ln -s "$REPO" "$TAILOR_HOME/app"
    CLI="$TAILOR_HOME/app/bin/tailor"
}

teardown() {
    rm -rf "$SANDBOX"
}

@test "help lists only install, uninstall, and version and rejects retired public mcp command" {
    run "$CLI" help
    [ "$status" -eq 0 ]
    for command in install uninstall version; do
        [[ "$output" == *"$command"* ]]
    done
    [[ "$output" != *"  mcp "* ]]
    run "$CLI" mcp
    [ "$status" -eq 2 ]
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

@test "install without AI tools warns and links universal skills into ~/.agents/skills" {
    run "$CLI" install
    [ "$status" -eq 0 ]
    [[ "$output" == *"no supported AI tool found"* ]]
    [ -L "$HOME/.agents/skills/tailor" ]
    grep -q '"schemaVersion": 1' "$TAILOR_HOME/state.json"
}

@test "install links every command and the two-tier agents into Claude Code with model: opus on heavy skills" {
    mkdir -p "$HOME/.claude"
    run "$CLI" install
    [ "$status" -eq 0 ]
    for command in "$REPO"/commands/*/; do
        name="$(basename "$command")"
        [ -f "$HOME/.claude/skills/$name/SKILL.md" ]
        case "$name" in
            tailor | tailor-preferences)
                [ -L "$HOME/.claude/skills/$name" ]
                ! grep -q '^model: ' "$HOME/.claude/skills/$name/SKILL.md"
                ;;
            *)
                grep -q '^model: opus$' "$HOME/.claude/skills/$name/SKILL.md"
                ;;
        esac
    done
    for agent in planner worker; do
        [ -L "$HOME/.claude/agents/tailor-$agent.md" ]
        grep -q '^effort: max$' "$HOME/.claude/agents/tailor-$agent.md"
    done
    [ ! -e "$HOME/.claude/agents/tailor-scout.md" ]
    grep -q '"claude-code"' "$TAILOR_HOME/state.json"
}

@test "copilot agents are generated without the internal tier field and without tailor-scout" {
    mkdir -p "$HOME/.copilot"
    mkdir -p "$HOME/.copilot/session-state"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -f "$HOME/.copilot/agents/tailor-planner.agent.md" ]
    [ -f "$HOME/.copilot/agents/tailor-worker.agent.md" ]
    [ ! -e "$HOME/.copilot/agents/tailor-scout.agent.md" ]
    ! grep -q '^tier:' "$HOME/.copilot/agents/tailor-worker.agent.md"
    grep -q '<!-- tailor-managed' "$HOME/.copilot/agents/tailor-worker.agent.md"
}

@test "relink retires Tailor-owned scout definitions while preserving user-customized agent files" {
    mkdir -p "$HOME/.claude/agents" "$HOME/.copilot/session-state" "$HOME/.copilot/agents"

    # Tailor-owned legacy scout definitions (Claude symlink + unmodified legacy Copilot agent).
    ln -s "$TAILOR_HOME/app/templates/agents/claude-code/tailor-worker.md" "$HOME/.claude/agents/tailor-scout.md"
    cat > "$HOME/.copilot/agents/tailor-scout.agent.md" << 'EOF'
---
name: tailor-scout
description: Tailor low-tier agent.
---

You are a low-tier scout of Tailor.
EOF

    # User-customized agent files (no tailor-managed marker / custom body) must be preserved.
    cat > "$HOME/.claude/agents/tailor-planner.md" << 'EOF'
---
name: tailor-planner
description: My custom planner.
model: opus
---

Custom planner instructions.
EOF
    cat > "$HOME/.copilot/agents/tailor-worker.agent.md" << 'EOF'
---
name: tailor-worker
description: My custom worker.
---

Custom worker instructions.
EOF

    run "$CLI" install
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.claude/agents/tailor-scout.md" ]
    [ ! -L "$HOME/.claude/agents/tailor-scout.md" ]
    [ ! -e "$HOME/.copilot/agents/tailor-scout.agent.md" ]
    grep -q 'Custom planner instructions.' "$HOME/.claude/agents/tailor-planner.md"
    grep -q 'Custom worker instructions.' "$HOME/.copilot/agents/tailor-worker.agent.md"
}

@test "antigravity cli is linked into its global skills folder without false-triggering gemini-cli" {
    mkdir -p "$HOME/.gemini/antigravity-cli"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -L "$HOME/.gemini/config/skills/tailor" ]
    [ ! -e "$HOME/.gemini/skills/tailor" ]
    grep -q '"antigravity"' "$TAILOR_HOME/state.json"
    ! grep -q '"gemini-cli"' "$TAILOR_HOME/state.json"
}

@test "opencode is detected and linked with skills and two-tier subagents" {
    mkdir -p "$HOME/.config/opencode"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -L "$HOME/.config/opencode/skills/tailor" ]
    [ -L "$HOME/.config/opencode/agents/tailor-planner.md" ]
    [ -L "$HOME/.config/opencode/agents/tailor-worker.md" ]
    grep -q '^mode: subagent$' "$HOME/.config/opencode/agents/tailor-planner.md"
    grep -q '"opencode"' "$TAILOR_HOME/state.json"
}

@test "experimental cursor and gemini-cli adapters link cleanly and codex deduplicates ~/.agents/skills" {
    mkdir -p "$HOME/.cursor" "$HOME/.gemini" "$HOME/.codex"
    printf '{}\n' > "$HOME/.gemini/settings.json"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ -L "$HOME/.cursor/skills/tailor" ]
    [ -L "$HOME/.cursor/agents/tailor-planner.md" ]
    [ -L "$HOME/.cursor/agents/tailor-worker.md" ]
    [ -L "$HOME/.gemini/skills/tailor" ]
    [ -L "$HOME/.agents/skills/tailor" ]
    [ "$(grep -c '"[^"]*/.agents/skills/tailor"' "$TAILOR_HOME/state.json")" -eq 1 ]
    grep -q '"cursor"' "$TAILOR_HOME/state.json"
    grep -q '"gemini-cli"' "$TAILOR_HOME/state.json"
    grep -q '"codex"' "$TAILOR_HOME/state.json"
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

@test "manual self-update commands are absent from help and dispatch" {
    run "$CLI" help
    [[ "$output" != *"auto-update"* ]]
    [[ "$output" != *"Update to"* ]]
    run "$CLI" update
    [ "$status" -eq 2 ]
    run "$CLI" auto-update
    [ "$status" -eq 2 ]
}

prepare_release_update() {
    remote="$SANDBOX/remote"
    git init --quiet "$remote"
    mkdir -p "$remote/bin"
    cp -R "$REPO/core" "$REPO/skills" "$REPO/templates" "$REPO/models.json" "$remote/"
    cp "$REPO/bin/tailor" "$remote/bin/tailor"
    mkdir -p "$remote/adapters/claude-code" "$remote/commands/tailor"
    cp "$REPO/adapters/claude-code/adapter.json" "$remote/adapters/claude-code"
    mkdir -p "$remote/templates/agents/claude-code"
    cp "$REPO"/templates/agents/claude-code/*.md "$remote/templates/agents/claude-code/"
    printf 'first version\n' > "$remote/commands/tailor/SKILL.md"
    git -C "$remote" add .
    git -C "$remote" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm initial
    git -C "$remote" -c user.name=t -c user.email=t@t -c tag.gpgsign=false tag -a -m "Tailor v1.0.0" v1.0.0
    rm "$TAILOR_HOME/app"
    git clone --quiet --branch v1.0.0 "$remote" "$TAILOR_HOME/app"
    mkdir -p "$HOME/.claude"
    "$CLI" relink
    export TAILOR_REPO="$remote"
}

publish_test_update() {
    git -C "$remote" add .
    git -C "$remote" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm update
    git -C "$remote" -c user.name=t -c user.email=t@t -c tag.gpgsign=false tag -a -m "Tailor v1.1.0" v1.1.0
    git -C "$remote" update-ref refs/tags/published-v1.1.0 HEAD
}

@test "CLI and agent share the daily check without opt-in and installed snapshots stay readable" {
    prepare_release_update
    cd "$SANDBOX"
    mkdir -p .tailor/session
    touch .tailor/session/lock.json
    first="$TAILOR_HOME/snapshots/v1.0.0"
    [ "$("$CLI" __agent-start)" = "$first" ]
    [ ! -e "$TAILOR_HOME/auto-update.last" ]
    rm .tailor/session/lock.json

    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ -s "$TAILOR_HOME/auto-update.last" ]
    printf 'second version\n' > "$remote/commands/tailor/SKILL.md"
    publish_test_update
    [ "$("$CLI" __agent-start)" = "$first" ]
    printf '1\n' > "$TAILOR_HOME/auto-update.last"

    run "$CLI" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.1.0 ]
    second="$TAILOR_HOME/snapshots/v1.1.0"
    [ "$("$CLI" __agent-start)" = "$second" ]
    [ "$(cat "$HOME/.claude/skills/tailor/SKILL.md")" = 'second version' ]
    [ "$(cat "$first/commands/tailor/SKILL.md")" = 'first version' ]
    [ ! -e "$TAILOR_HOME/app.old" ]
    [ ! -e "$TAILOR_HOME/auto-update" ]
    touch .tailor/session/lock.json
    printf 'v1.0.0\n' > .tailor/session/app-version
    [ "$("$CLI" __agent-start)" = "$first" ]
}

@test "agent schema recovery bypasses the throttle and returns the new protocol in one invocation" {
    prepare_release_update
    cd "$SANDBOX"
    [ "$("$CLI" version --short)" = v1.0.0 ]
    mkdir -p .tailor/session
    printf 'checkpoint\n' > .tailor/session/lock.json
    printf 'second version\n' > "$remote/commands/tailor/SKILL.md"
    publish_test_update
    run "$CLI" __agent-start --schema
    [ "$status" -eq 0 ]
    [ "$output" = "$TAILOR_HOME/snapshots/v1.1.0" ]
    [ "$(cat "$output/commands/tailor/SKILL.md")" = 'second version' ]
    [ "$(cat .tailor/session/lock.json)" = checkpoint ]
}

@test "automatic update rolls back when the release cannot refresh its links" {
    prepare_release_update
    printf '#!/bin/sh\nexit 1\n' > "$remote/bin/tailor"
    publish_test_update
    run "$CLI" __agent-start
    [ "$status" -eq 0 ]
    [[ "$output" == *"restored the previous version"* ]]
    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ "$(cat "$HOME/.claude/skills/tailor/SKILL.md")" = 'first version' ]
    [ ! -L "$TAILOR_HOME/release.lock" ]
}

@test "automatic update leaves the installation intact when offline or offered an incomplete release" {
    prepare_release_update
    TAILOR_REPO="$SANDBOX/unavailable" run "$CLI" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.0.0 ]
    [ -s "$TAILOR_HOME/auto-update.last" ]

    rm "$remote/core/start.md"
    publish_test_update
    printf '1\n' > "$TAILOR_HOME/auto-update.last"
    run "$CLI" __agent-start
    [ "$status" -eq 0 ]
    [[ "$output" == *"incomplete"* ]]
    [ "$("$CLI" version --short)" = v1.0.0 ]
    [ ! -e "$TAILOR_HOME/app.old" ]
}

@test "a recovered installation launch restores the backup and releases an abandoned lock" {
    prepare_release_update
    "$CLI" install
    printf '%s\n' "$(date +%s)" > "$TAILOR_HOME/auto-update.last"
    mv "$TAILOR_HOME/app" "$TAILOR_HOME/app.old"
    sleep 0 &
    dead_owner=$!
    wait "$dead_owner"
    ln -s "$dead_owner" "$TAILOR_HOME/release.lock"
    run "$TAILOR_HOME/bin/tailor" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.0.0 ]
    [ -d "$TAILOR_HOME/app" ]
    [ ! -e "$TAILOR_HOME/app.old" ]
    [ ! -L "$TAILOR_HOME/release.lock" ]
}

@test "development installations skip checking even when the working copy has a stable tag" {
    prepare_release_update
    touch "$TAILOR_HOME/app/.tailor-development"
    run "$CLI" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.0.0 ]
    [ ! -e "$TAILOR_HOME/auto-update.last" ]
}

@test "a live updater does not block another command or consume its check interval" {
    prepare_release_update
    ln -s "$$" "$TAILOR_HOME/release.lock"
    run "$CLI" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.0.0 ]
    [ ! -e "$TAILOR_HOME/auto-update.last" ]
    [ "$(readlink "$TAILOR_HOME/release.lock")" = "$$" ]
}

@test "the linked commands for every adapter can select the same updated agent snapshot" {
    prepare_release_update
    cp -R "$REPO/adapters/." "$remote/adapters/"
    mkdir -p "$HOME/.codex" "$HOME/.gemini/antigravity-cli" "$HOME/.copilot/session-state" "$HOME/.vscode"
    printf 'second version\n' > "$remote/commands/tailor/SKILL.md"
    publish_test_update
    run "$CLI" __agent-start
    [ "$status" -eq 0 ]
    [ "$output" = "$TAILOR_HOME/snapshots/v1.1.0" ]
    for skills in .claude/skills .agents/skills .gemini/config/skills .copilot/skills; do
        [ "$(cat "$HOME/$skills/tailor/SKILL.md")" = 'second version' ]
    done
    for adapter in claude-code codex antigravity copilot-cli copilot-vscode; do
        [ -f "$output/adapters/$adapter/adapter.json" ]
    done
    [ "$(cat "$output/commands/tailor/SKILL.md")" = 'second version' ]
    [ -f "$output/core/start.md" ]
    [ -f "$output/skills/own/tailor-policies/SKILL.md" ]
    [ -f "$output/templates/agents/claude-code/tailor-planner.md" ]
    [ -f "$output/templates/agents/copilot/tailor-planner.agent.md" ]
}

@test "an unreachable Git transport cannot hold up a command indefinitely" {
    prepare_release_update
    export TAILOR_TEST_GIT="$(command -v git)"
    mkdir -p "$SANDBOX/bin"
    cat > "$SANDBOX/bin/git" <<'STUB'
#!/bin/sh
if [ "${3:-}" = ls-remote ]; then
    exec sleep 30
fi
exec "$TAILOR_TEST_GIT" "$@"
STUB
    chmod +x "$SANDBOX/bin/git"
    started=$SECONDS
    PATH="$SANDBOX/bin:$PATH" run "$CLI" version --short
    [ "$status" -eq 0 ]
    [ "$output" = v1.0.0 ]
    [ "$((SECONDS - started))" -lt 25 ]
    [ -s "$TAILOR_HOME/auto-update.last" ]
}

@test "the installer migrates the Tailor 1.1.0 CLI to the latest release with automatic startup" {
    prepare_release_update
    git -C "$REPO" show v1.1.0:bin/tailor > "$CLI"
    rm "$TAILOR_HOME/app/core/start.md"
    printf 'second version\n' > "$remote/commands/tailor/SKILL.md"
    publish_test_update

    export TAILOR_TEST_GIT="$(command -v git)"
    mkdir -p "$SANDBOX/bin"
    cat > "$SANDBOX/bin/git" <<'STUB'
#!/bin/sh
if [ "$1" = --version ]; then
    echo 'git version 99.0.0'
    exit 0
fi
for arg do
    if [ "$arg" = https://github.com/git/git ]; then exit 0; fi
done
exec "$TAILOR_TEST_GIT" "$@"
STUB
    cat > "$SANDBOX/bin/brew" <<'STUB'
#!/bin/sh
echo '==> git: stable 99.0.0'
STUB
    cat > "$SANDBOX/bin/node" <<'STUB'
#!/bin/sh
echo '26.15.1'
STUB
    cat > "$SANDBOX/bin/npx" <<'STUB'
#!/bin/sh
echo 11.21.3
STUB
    cp "$SANDBOX/bin/npx" "$SANDBOX/bin/npm"
    chmod +x "$SANDBOX/bin/npm"
    chmod +x "$SANDBOX/bin/git" "$SANDBOX/bin/brew" "$SANDBOX/bin/node" "$SANDBOX/bin/npx"
    TAILOR_SKIP_NODE_CHECK='' PATH="$SANDBOX/bin:$PATH" run "$REPO/install.sh"
    [ "$status" -eq 0 ]
    [ "$("$TAILOR_HOME/bin/tailor" version --short)" = v1.1.0 ]
    [ "$("$TAILOR_HOME/bin/tailor" __agent-start)" = "$TAILOR_HOME/snapshots/v1.1.0" ]
    [ "$(cat "$HOME/.claude/skills/tailor/SKILL.md")" = 'second version' ]
}

@test "install enforces Node.js LTS upfront and stops cleanly when declined" {
    mkdir -p "$SANDBOX/bin"
    cat > "$SANDBOX/bin/node" <<'STUB'
#!/bin/sh
echo 'v18.19.0'
STUB
    cat > "$SANDBOX/bin/npx" <<'STUB'
#!/bin/sh
echo 11.21.3
STUB
    cp "$SANDBOX/bin/npx" "$SANDBOX/bin/npm"
    chmod +x "$SANDBOX/bin/npm"
    chmod +x "$SANDBOX/bin/node" "$SANDBOX/bin/npx"

    TAILOR_SKIP_NODE_CHECK='' TAILOR_ASSUME_YES='' TAILOR_ASSUME_NO=1 PATH="$SANDBOX/bin:$PATH" run "$CLI" install
    [ "$status" -eq 1 ]
    [[ "$output" == *"Node.js 18.19.0 is installed"* ]]

    cat > "$SANDBOX/bin/node" <<'STUB'
#!/bin/sh
echo '26.15.1'
STUB
    chmod +x "$SANDBOX/bin/node"
    TAILOR_SKIP_NODE_CHECK='' PATH="$SANDBOX/bin:$PATH" run "$CLI" install
    [ "$status" -eq 0 ]
}

@test "relink prunes retired tailor-save-mode links automatically" {
    mkdir -p "$HOME/.claude"
    run "$CLI" install
    [ "$status" -eq 0 ]
    ln -s "$TAILOR_HOME/app/commands/tailor-preferences" "$HOME/.claude/skills/tailor-save-mode"
    # Simulate an older state.json that tracked the retired tailor-save-mode link
    tmp_state="$TAILOR_HOME/state.json.tmp"
    jq --arg p "$HOME/.claude/skills/tailor-save-mode" '.links += [$p]' "$TAILOR_HOME/state.json" > "$tmp_state"
    mv "$tmp_state" "$TAILOR_HOME/state.json"

    run "$CLI" relink
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.claude/skills/tailor-save-mode" ]
    [ ! -L "$HOME/.claude/skills/tailor-save-mode" ]
    [ -L "$HOME/.claude/skills/tailor-preferences" ]
}

@test "default install stays MCP-free and internal __mcp list reports disabled chrome-devtools" {
    mkdir -p "$HOME/.claude" "$HOME/.codex" "$HOME/.config/opencode"
    run "$CLI" install
    [ "$status" -eq 0 ]
    [ ! -e "$HOME/.claude.json" ]
    [ ! -e "$HOME/.codex/config.toml" ]
    [ ! -e "$HOME/.config/opencode/opencode.json" ]
    run "$CLI" __mcp list
    [ "$status" -eq 0 ]
    [[ "$output" == *"chrome-devtools"* ]]
    [[ "$output" == *"[disabled]"* ]]

    run "$CLI" __mcp mark-prompted
    [ "$status" -eq 0 ]
    jq -e '.prompted == true and (.enabled | length == 0)' "$TAILOR_HOME/mcp-state.json"
}

@test "internal __mcp writes valid idempotent configs without clobbering user entries and uninstall removes only Tailor-managed ones" {
    mkdir -p "$HOME/.claude" "$HOME/.codex" "$HOME/.gemini/antigravity-cli" "$HOME/.gemini/config" \
        "$HOME/.copilot/session-state" "$HOME/.config/opencode"

    # Pre-existing unrelated user servers across tools
    printf '{"mcpServers":{"my-server":{"command":"echo","args":["hi"]}}}\n' > "$HOME/.claude.json"
    printf '[mcp_servers.my-codex]\ncommand = "echo"\nargs = ["ok"]\n' > "$HOME/.codex/config.toml"
    # Pre-existing user-managed chrome-devtools in Antigravity must NEVER be overwritten or deleted
    printf '{"mcpServers":{"chrome-devtools":{"command":"custom-chrome","args":[]}}}\n' > "$HOME/.gemini/config/mcp_config.json"

    run "$CLI" install
    [ "$status" -eq 0 ]
    run "$CLI" __mcp enable chrome-devtools
    [ "$status" -eq 0 ]
    [[ "$output" == *"skipping MCP 'chrome-devtools'"* ]]

    # Claude Code JSON preserves my-server and adds pinned chrome-devtools with --no-usage-statistics
    jq -e '.mcpServers["my-server"].command == "echo"' "$HOME/.claude.json"
    jq -e '.mcpServers["chrome-devtools"].type == "stdio" and (.mcpServers["chrome-devtools"].args | index("--no-usage-statistics") != null)' "$HOME/.claude.json"

    # Codex TOML preserves my-codex and appends fenced Tailor block
    grep -q '^\[mcp_servers\.my-codex\]' "$HOME/.codex/config.toml"
    grep -q '^\[mcp_servers\.chrome-devtools\]' "$HOME/.codex/config.toml"
    grep -q 'chrome-devtools-mcp@1.17.0' "$HOME/.codex/config.toml"

    # OpenCode JSON uses verified mcp.servers.<name> format
    jq -e '.mcp.servers["chrome-devtools"].type == "local" and (.mcp.servers["chrome-devtools"].command[0] == "npx")' "$HOME/.config/opencode/opencode.json"

    # Copilot JSON uses mcpServers with type stdio
    jq -e '.mcpServers["chrome-devtools"].type == "stdio"' "$HOME/.copilot/mcp-config.json"

    # User-managed Antigravity chrome-devtools entry untouched
    jq -e '.mcpServers["chrome-devtools"].command == "custom-chrome"' "$HOME/.gemini/config/mcp_config.json"

    # Idempotent second enable leaves single TOML block and valid JSON
    run "$CLI" __mcp enable chrome-devtools
    [ "$status" -eq 0 ]
    [ "$(grep -c '^\[mcp_servers\.chrome-devtools\]' "$HOME/.codex/config.toml")" -eq 1 ]

    # Disable removes only Tailor-managed entries, preserving user servers and user chrome-devtools
    run "$CLI" __mcp disable chrome-devtools
    [ "$status" -eq 0 ]
    jq -e '.mcpServers["my-server"].command == "echo" and (.mcpServers | has("chrome-devtools") | not)' "$HOME/.claude.json"
    grep -q '^\[mcp_servers\.my-codex\]' "$HOME/.codex/config.toml"
    ! grep -q '^\[mcp_servers\.chrome-devtools\]' "$HOME/.codex/config.toml"
    jq -e '.mcp.servers | has("chrome-devtools") | not' "$HOME/.config/opencode/opencode.json"
    jq -e '.mcpServers["chrome-devtools"].command == "custom-chrome"' "$HOME/.gemini/config/mcp_config.json"

    # Re-enable then uninstall removes Tailor-managed entries cleanly too
    run "$CLI" __mcp enable chrome-devtools
    [ "$status" -eq 0 ]
    run "$CLI" uninstall
    [ "$status" -eq 0 ]
    jq -e '.mcpServers["my-server"].command == "echo" and (.mcpServers | has("chrome-devtools") | not)' "$HOME/.claude.json"
    ! grep -q '^\[mcp_servers\.chrome-devtools\]' "$HOME/.codex/config.toml"
    jq -e '.mcpServers["chrome-devtools"].command == "custom-chrome"' "$HOME/.gemini/config/mcp_config.json"
}

@test "agent startup rejects obsolete patches and non-LTS Node before project work" {
    mkdir -p "$SANDBOX/bin"
    for version in 26.15.0 24.25.0 false 27.0.0; do
        printf '#!/bin/sh\necho %s\n' "$version" > "$SANDBOX/bin/node"
        chmod +x "$SANDBOX/bin/node"
        TAILOR_SKIP_NODE_CHECK='' PATH="$SANDBOX/bin:$PATH" run "$CLI" __agent-start
        [ "$status" -ne 0 ]
        [[ "$output" == *"26.15.1"* ]]
    done
}

@test "installer and CLI agree on numeric canonical stable tags" {
    for file in "$REPO/install.sh" "$REPO/bin/tailor"; do
        sed -n '/^latest_semver() {/,/^}/p' "$file" > "$SANDBOX/selector"
        echo latest_semver >> "$SANDBOX/selector"
        run sh "$SANDBOX/selector" < "$REPO/tests/stable-tags.txt"
        [ "$status" -eq 0 ]
        [ "$output" = 1.10.0 ]
    done
}

@test "unpublished and mismatched tags leave the installed CLI intact" {
    prepare_release_update
    echo candidate > "$remote/release-marker"
    publish_test_update
    git -C "$remote" update-ref -d refs/tags/published-v1.1.0
    [ "$("$CLI" version --short)" = v1.0.0 ]
    git -C "$remote" update-ref refs/tags/published-v1.1.0 HEAD^
    rm -f "$TAILOR_HOME/auto-update.last"
    [ "$("$CLI" version --short)" = v1.0.0 ]
}
