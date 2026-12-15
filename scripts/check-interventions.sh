#!/bin/sh
# Validates Tailor's human-intervention contract, machine-level preferences schema,
# Top-10 recent feature index rules, and protected explicit gates.
# Usage:
#   scripts/check-interventions.sh repo [repo-root]
#   scripts/check-interventions.sh preferences <preferences.json>
#   scripts/check-interventions.sh features-order <project.md>

set -eu

failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

check_repo() {
    root="$1"
    [ -f "$root/core/interventions.md" ] || { fail "missing core/interventions.md"; return; }

    # Protected explicit gates must remain documented
    for token in 'Protected explicit gates' 'brand approval' 'destructive data changes' 'machine permissions' 'Standardized recovery format' 'preferences.json'; do
        grep -Fq "$token" "$root/core/interventions.md" || fail "core/interventions.md: missing '$token'"
    done

    # Machine preferences (profile, skillCatalog, optional MCP) wired across interview, skills, catalog, preferences, and new/adopt
    grep -Fq 'preferences.json' "$root/core/interview.md" || fail "core/interview.md: missing preferences.json profile rule"
    grep -Fq 'skillCatalog' "$root/core/skills.md" || fail "core/skills.md: missing skillCatalog opt-in rule"
    grep -Fq 'skillCatalog' "$root/core/skill-catalog.md" || fail "core/skill-catalog.md: missing skillCatalog opt-in rule"
    grep -Fq 'preferences.json' "$root/commands/tailor-new-project/SKILL.md" || fail "tailor-new-project: missing machine preferences check"
    grep -Fq 'mcp-state.json' "$root/commands/tailor-new-project/SKILL.md" || fail "tailor-new-project: missing one-time optional MCP check"
    grep -Fq 'preferences.json' "$root/commands/tailor-adopt-project/SKILL.md" || fail "tailor-adopt-project: missing machine preferences check"
    grep -Fq 'mcp-state.json' "$root/commands/tailor-adopt-project/SKILL.md" || fail "tailor-adopt-project: missing one-time optional MCP check"
    for cmd in tailor-add-feature tailor-update-skills tailor-update-stack; do
        grep -Fq 'skillCatalog' "$root/commands/$cmd/SKILL.md" || fail "$cmd: must check skillCatalog opt-in before using local catalog"
    done

    # Unified tailor-preferences command replaces retired tailor-save-mode
    [ -f "$root/commands/tailor-preferences/SKILL.md" ] || fail "missing commands/tailor-preferences/SKILL.md"
    [ ! -e "$root/commands/tailor-save-mode" ] || fail "commands/tailor-save-mode must be retired in favor of tailor-preferences"
    for token in 'preferences.json' '__mcp' 'saveMode' 'readmeAudience'; do
        grep -Fq "$token" "$root/commands/tailor-preferences/SKILL.md" || fail "tailor-preferences: missing '$token'"
    done

    # Condensed vs one-by-one rule for 2+ items (never persisted across projects)
    grep -Fq 'Never save this review-style choice across projects' "$root/core/interventions.md" \
        || fail "core/interventions.md: must forbid persisting review-style choice across projects"
    grep -Fq 'condensed' "$root/commands/tailor-add-feature/SKILL.md" \
        || fail "tailor-add-feature: missing condensed vs one-by-one choice"

    # Index-only feature loading and Top 10 recent rule
    grep -Fq 'never load every file under' "$root/commands/tailor-add-feature/SKILL.md" \
        || fail "tailor-add-feature: must read project.md index instead of loading all features/"
    grep -Fq 'Top 10 most recent' "$root/commands/tailor-change-feature/SKILL.md" \
        || fail "tailor-change-feature: missing Top 10 most recent features rule"
    grep -Fq 'Top 10 most recent' "$root/commands/tailor-remove-feature/SKILL.md" \
        || fail "tailor-remove-feature: missing Top 10 most recent features rule"

    # Standardized recovery referenced across pipeline, resume, safety
    for doc in core/pipeline.md core/resume.md core/safety.md; do
        grep -Fq 'standardized-recovery-format' "$root/$doc" || fail "$doc: missing link to standardized recovery format"
    done
}

check_preferences() {
    file="$1"
    [ -f "$file" ] || { fail "preferences file not found: $file"; return; }
    if ! jq empty "$file" 2>/dev/null; then
        fail "$file: invalid JSON"
        return
    fi
    jq -e '.schemaVersion == 1 and (.profile == "layperson" or .profile == "professional") and (.skillCatalog | type == "boolean")' "$file" >/dev/null \
        || fail "$file: must have schemaVersion 1, profile (layperson|professional), and boolean skillCatalog"
    if jq -e 'has("language") or has("reviewStyle")' "$file" >/dev/null 2>&1; then
        fail "$file: language and reviewStyle must never be persisted in machine preferences"
    fi
}

check_features_order() {
    file="$1"
    [ -f "$file" ] || { fail "project file not found: $file"; return; }
    awk -v fname="$file" '
        /^## Features$/ { in_feat = 1; next }
        /^## /          { in_feat = 0; next }
        in_feat && /^- \[/ {
            if (match($0, /\([0-9]{4}-[0-9]{2}-[0-9]{2}\)/)) {
                dt = substr($0, RSTART + 1, 10)
                if (prev != "" && dt > prev) {
                    printf "FAIL: %s: ## Features must be ordered most-recent first (%s appears after %s)\n", fname, dt, prev > "/dev/stderr"
                    errs++
                }
                prev = dt
                count++
            } else {
                printf "FAIL: %s: feature index line missing (YYYY-MM-DD) date: %s\n", fname, $0 > "/dev/stderr"
                errs++
            }
        }
        END {
            if (count == 0) {
                printf "FAIL: %s: no dated feature entries found under ## Features\n", fname > "/dev/stderr"
                errs++
            }
            if (errs > 0) exit 1
        }
    ' "$file" || echo x >> "$failures_file"
}

[ $# -ge 1 ] || { printf 'usage: %s <repo|preferences|features-order> [path]\n' "$0" >&2; exit 2; }
mode="$1"
shift

case "$mode" in
    repo) check_repo "${1:-$(CDPATH='' cd -- "$(dirname "$0")/.." && pwd -P)}" ;;
    preferences)
        [ $# -ge 1 ] || { printf 'usage: %s preferences <file>\n' "$0" >&2; exit 2; }
        check_preferences "$1"
        ;;
    features-order)
        [ $# -ge 1 ] || { printf 'usage: %s features-order <project.md>\n' "$0" >&2; exit 2; }
        check_features_order "$1"
        ;;
    *) printf 'unknown mode: %s\n' "$mode" >&2; exit 2 ;;
esac

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    exit 1
fi
echo "interventions check passed ($mode)"
