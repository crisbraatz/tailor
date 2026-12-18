#!/bin/sh
# Static validation of the tailor repository: skills, links, adapters, installers and network allow-list.
# Usage: scripts/validate.sh   (requires jq)

set -eu

root="$(CDPATH='' cd -- "$(dirname "$0")/.." && pwd -P)"
cd "$root"
failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

frontmatter_value() {
    awk -v key="$1" 'NR == 1 && $0 != "---" { exit } NR > 1 && $0 == "---" { exit } NR > 1 && index($0, key ": ") == 1 { sub(key ": ", ""); print; exit }' "$2"
}

check_skill() {
    file="$1"
    directory="$(basename "$(dirname "$file")")"
    name="$(frontmatter_value name "$file" | tr -d '"')"
    description="$(frontmatter_value description "$file")"
    [ "$name" = "$directory" ] || fail "$file: name '$name' does not match folder '$directory'"
    [ -n "$description" ] || fail "$file: missing description"
    [ "${#description}" -le 1024 ] || fail "$file: description longer than 1024 characters"
}

# 1. Skills
for file in commands/*/SKILL.md; do
    check_skill "$file"
    case "$(basename "$(dirname "$file")")" in
        tailor | tailor-*) ;;
        *) fail "$file: command skills must be named tailor or tailor-*" ;;
    esac
done
for file in skills/own/*/SKILL.md skills/vendor/*/*/SKILL.md; do
    [ -f "$file" ] && check_skill "$file"
done
for file in skills/own/*/SKILL.md; do
    [ -f "$file" ] || continue
    grep -q '^## References$' "$file" || fail "$file: missing '## References' section"
    grep -qE 'Verified: [0-9]{4}-[0-9]{2}-[0-9]{2}' "$file" || fail "$file: references must record 'Verified: YYYY-MM-DD'"
done

# 2. Vendored groups carry license and source; local skill catalog is never committed
for group in skills/vendor/*/; do
    [ -f "$group/LICENSE" ] || fail "$group: missing LICENSE"
    [ -f "$group/SOURCE.md" ] || fail "$group: missing SOURCE.md"
done
[ ! -e skill-catalog ] || fail "skill-catalog: machine-local catalog must never be committed to Tailor"

# 3. Markdown links inside tailor's own files resolve
for file in README.md CONTRIBUTING.md SECURITY.md SUPPORT.md CODE_OF_CONDUCT.md adapters/*.md core/*.md commands/*/SKILL.md skills/own/*/SKILL.md skills/own/*/references/*.md templates/agents/*/*.md templates/project/*.md templates/community/*.md; do
    [ -f "$file" ] || continue
    base="$(dirname "$file")"
    grep -oE '\]\([^)#]+' "$file" | sed 's/^](//' | while IFS= read -r target; do
        # shellcheck disable=SC2088 # matching a literal tilde on purpose
        case "$target" in
            http://* | https://* | mailto:*) continue ;;
            "~/.tailor/app/"*) path="$root/${target#\~/.tailor/app/}" ;;
            /*) path="$target" ;;
            *) path="$base/$target" ;;
        esac
        [ -e "$path" ] || fail "$file: broken link '$target'"
    done
done

# 4. JSON files are valid; models cover every adapter; mcp registry is valid
for file in adapters/*/adapter.json models.json mcp.json templates/project/state.json; do
    jq empty "$file" 2> /dev/null || fail "$file: invalid JSON"
done
jq -e '.schemaVersion == 1 and (.servers | type == "object" and length > 0) and ([.servers[] | (.name and .source and .license and .version and .command and (.args | type == "array") and .skill)] | all)' mcp.json > /dev/null \
    || fail "mcp.json: invalid server catalog metadata"
for adapter in adapters/*/adapter.json; do
    id="$(jq -r .id "$adapter")"
    [ "$id" = "$(basename "$(dirname "$adapter")")" ] || fail "$adapter: id '$id' does not match folder"
    jq -e --arg id "$id" '.providers[$id]' models.json > /dev/null || fail "models.json: missing provider '$id'"
    jq -e '.verification == "maintainer-verified" or .verification == "documentation-verified"' "$adapter" > /dev/null \
        || fail "$adapter: verification must be 'maintainer-verified' or 'documentation-verified'"
    jq -e '.sessionModel.switchHint | type == "string" and length > 0' "$adapter" > /dev/null || fail "$adapter: missing sessionModel.switchHint"
    jq -e '(.mcpConfig | type == "string") and (.mcpFormat == "" or .mcpFormat == "json-mcpServers" or .mcpFormat == "json-mcpServers-stdio" or .mcpFormat == "json-opencode" or .mcpFormat == "toml-mcp_servers")' "$adapter" > /dev/null \
        || fail "$adapter: invalid mcpConfig or mcpFormat"
    for key in detect skillsDirs; do
        [ "$(grep -c "\"$key\":" "$adapter")" -eq 1 ] || fail "$adapter: '$key' must be on a single line"
    done
done
jq -e '.tiers.plan and .tiers.execute and (.tiers.low == null) and (.avoidFamilies | index("astra") != null and index("fable") != null and index("carbon") != null)' models.json > /dev/null \
    || fail "models.json: must define two tiers (plan, execute) and exclude astra, fable, carbon"
for retired in templates/agents/claude-code/tailor-scout.md templates/agents/copilot/tailor-scout.agent.md commands/tailor-save-mode; do
    [ ! -e "$retired" ] || fail "$retired: retired template or command should not exist"
done

# 5. Installers share git-check and node-check blocks with the CLI
extract_block() {
    marker="$1"
    file="$2"
    tr -d '\r' < "$file" | awk -v m="$marker" 'index($0, "# BEGIN " m) {on=1} on{print} index($0, "# END " m) {on=0}' | sed 's/(keep identical in [^)]*)//'
}
for marker in git-check node-check; do
    [ -n "$(extract_block "$marker" bin/tailor)" ] || fail "bin/tailor: missing $marker block"
    [ "$(extract_block "$marker" bin/tailor)" = "$(extract_block "$marker" install.sh)" ] || fail "install.sh: $marker block differs from bin/tailor"
    [ -n "$(extract_block "$marker" bin/tailor.ps1)" ] || fail "bin/tailor.ps1: missing $marker block"
    [ "$(extract_block "$marker" bin/tailor.ps1)" = "$(extract_block "$marker" install.ps1)" ] || fail "install.ps1: $marker block differs from bin/tailor.ps1"
done

# Runtime contract for the CLI, scaffold tooling and CI.
for module in core/*.mjs scripts/*.mjs .github/*.mjs; do
    node --check "$module" || fail "invalid module: $module"
done
grep -Eq '^26\.[0-9]+\.[0-9]+$' .nvmrc || fail "CI must pin Node 26"
jq -e '.engines.node == "26.x" and .engines.npm == "11.x"' scripts/package.json >/dev/null || fail "tooling engines"
for file in install.sh install.ps1; do
    for pattern in '^26\.' '^11\.' '2.28.0'; do
        grep -Fq "$pattern" "$file" || fail "$file: inconsistent runtime requirement $pattern"
    done
done

# 6. Network allow-list for the CLI and installers (no telemetry)
for file in bin/tailor bin/tailor.ps1 install.sh install.ps1; do
    grep -oE 'https?://[A-Za-z0-9./_-]+' "$file" | while IFS= read -r url; do
        case "$url" in
            https://github.com/crisbraatz/tailor* | https://raw.githubusercontent.com/crisbraatz/tailor/* | https://github.com/git/git | https://git-scm.com*) ;;
            *) fail "$file: URL outside the allow-list: $url" ;;
        esac
    done
    if grep -nE '(^|[^-])\b(curl|wget|Invoke-WebRequest|Invoke-RestMethod|irm|iwr)\b' "$file" | grep -vE '^[0-9]+:[[:space:]]*#'; then
        fail "$file: HTTP client call found; only git may reach the network"
    fi
done

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "validation passed"
