#!/bin/sh
# Validates Tailor project memory (.tailor/project.md) and session checkpoint (.tailor/session/checkpoint.json)
# against Tailor's context size budgets and compactness rules (core/state.md, core/resume.md).
# Usage:
#   scripts/check-context-budget.sh project    <project.md>
#   scripts/check-context-budget.sh checkpoint <checkpoint.json>

set -eu

MAX_PROJECT_BYTES=16384
MAX_HISTORY_ROWS=20
MAX_CHECKPOINT_BYTES=8192

failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

file_bytes() {
    wc -c < "$1" | tr -d ' '
}

check_project() {
    file="$1"
    [ -f "$file" ] || { fail "project file not found: $file"; return; }

    size="$(file_bytes "$file")"
    if [ "$size" -gt "$MAX_PROJECT_BYTES" ]; then
        fail "$file: size ${size} bytes exceeds ${MAX_PROJECT_BYTES}-byte hard ceiling"
    fi

    # Required core sections preserved even when history is trimmed
    for heading in '## Business' '## Stack' '## Architecture' '## Features' '## Pending' '## History'; do
        grep -q "^${heading}$" "$file" || fail "$file: missing required section '${heading}'"
    done

    # Features section must remain a compact index (no inline Given/When/Then specs or Verification tables)
    awk -v fname="$file" -v max_hist="$MAX_HISTORY_ROWS" '
        /^## Features$/ { sec = "features"; next }
        /^## History$/  { sec = "history"; next }
        /^## /          { sec = ""; next }

        sec == "features" {
            if ($0 ~ /Given .* When .* Then/ || $0 ~ /^\|[[:space:]]*Criterion[[:space:]]*\|/) {
                printf "FAIL: %s: ## Features must stay a compact link index; keep detailed criteria in features/<slug>.md\n", fname > "/dev/stderr"
                errs++
            }
        }

        sec == "history" && /^\|/ {
            if ($0 ~ /^\|[[:space:]]*Date[[:space:]]*\|/ || $0 ~ /^\|[[:space:]-]+\|/) next
            hist_rows++
        }

        END {
            if (hist_rows > max_hist) {
                printf "FAIL: %s: ## History has %d rows (maximum %d; trim older rows while keeping git log)\n", fname, hist_rows, max_hist > "/dev/stderr"
                errs++
            }
            if (errs > 0) exit 1
        }
    ' "$file" || echo x >> "$failures_file"
}

check_checkpoint() {
    file="$1"
    [ -f "$file" ] || { fail "checkpoint file not found: $file"; return; }

    size="$(file_bytes "$file")"
    if [ "$size" -gt "$MAX_CHECKPOINT_BYTES" ]; then
        fail "$file: size ${size} bytes exceeds ${MAX_CHECKPOINT_BYTES}-byte hard ceiling"
    fi

    if ! jq empty "$file" 2>/dev/null; then
        fail "$file: invalid JSON"
        return
    fi

    jq -e '(.command | type == "string" and length > 0) and (.step | type == "string" and length > 0) and (.next | type == "string" and length > 0) and (.updatedAt | type == "string" and length > 0)' "$file" >/dev/null \
        || fail "$file: missing required resume fields (command, step, next, updatedAt)"

    if jq -e 'has("transcript") or has("rawLogs") or has("fullDiff")' "$file" >/dev/null 2>&1; then
        fail "$file: checkpoint must store compact structured state, never raw transcripts, logs, or diffs"
    fi
}

[ $# -ge 2 ] || { printf 'usage: %s <project|checkpoint> <file>\n' "$0" >&2; exit 2; }
kind="$1"
target="$2"

case "$kind" in
    project) check_project "$target" ;;
    checkpoint) check_checkpoint "$target" ;;
    *) printf 'unknown target kind: %s (expected project or checkpoint)\n' "$kind" >&2; exit 2 ;;
esac

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    exit 1
fi
echo "context budget passed ($kind)"
