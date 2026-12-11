#!/bin/sh
# Validate a Tailor project's README.md against core/project-readme.md rules.
# Usage: scripts/check-readme.sh [--released] <project-dir>   (requires jq)

set -eu

released=0
if [ "${1:-}" = "--released" ]; then
    released=1
    shift
fi

if [ $# -ne 1 ] || [ ! -d "$1" ]; then
    printf 'usage: %s [--released] <project-dir>\n' "$0" >&2
    exit 2
fi

project_dir="$(CDPATH='' cd -- "$1" && pwd -P)"
state_file="$project_dir/.tailor/state.json"
readme_file="$project_dir/README.md"
failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

[ -f "$state_file" ] || {
    fail "missing $state_file"
    exit 1
}
jq empty "$state_file" 2> /dev/null || {
    fail "invalid JSON in $state_file"
    exit 1
}
[ -s "$readme_file" ] || {
    fail "missing or empty $readme_file"
    exit 1
}

audience="$(jq -r '.readmeAudience // "unknown"' "$state_file")"
case "$audience" in
    end-user | developer | operator | contributor | unknown) ;;
    *) fail "invalid readmeAudience '$audience'" ;;
esac

host="$(jq -r '.repository.host // "none"' "$state_file")"
visibility="$(jq -r '.repository.visibility // "unknown"' "$state_file")"

if [ "$released" -eq 0 ] && [ -d "$project_dir/.git" ]; then
    if git -C "$project_dir" tag -l 'v*' | grep -q '^v[0-9]'; then
        released=1
    fi
fi

classify_badge() {
    lower="$(printf '%s\n' "$1" | tr '[:upper:]' '[:lower:]')"
    case "$lower" in
        *license*) echo 1 ;;
        *actions/workflows* | *pipelines* | *ci* | *build*) echo 2 ;;
        *release* | *version* | *semver*) echo 3 ;;
        *platform* | *npm* | *nuget* | *pypi* | *crates* | *coverage* | *codecov*) echo 4 ;;
        *) echo 0 ;;
    esac
}

# 1. Relative Markdown links in README.md resolve to existing files or folders.
(grep -oE '\]\([^)#]+' "$readme_file" || true) | sed 's/^](//' | while IFS= read -r link_target; do
    case "$link_target" in
        http://* | https://* | mailto:* | "" | \#*) continue ;;
    esac
    if [ ! -e "$project_dir/$link_target" ]; then
        fail "README.md: broken relative link '$link_target'"
    fi
done

# 2. Check badges order (License -> CI -> Release/Version -> Ecosystem) and availability rules.
(grep -E '\[!\[[^]]*\]\([^)]*\)\]\([^)]*\)|<img[^>]+(shields\.io|badge\.svg)' "$readme_file" || true) | {
    prev_rank=0
    while IFS= read -r badge_line; do
        [ -n "$badge_line" ] || continue
        badge_rank="$(classify_badge "$badge_line")"
        if [ "$visibility" = "private" ] && { [ "$badge_rank" -eq 1 ] || [ "$badge_rank" -eq 3 ]; }; then
            fail "README.md: private repository should not display public license/release badge ($badge_line)"
        fi
        if [ "$host" = "none" ] && [ "$badge_rank" -eq 2 ]; then
            fail "README.md: local-only repository must not display a hosted CI badge"
        fi
        if [ "$released" -eq 0 ] && [ "$badge_rank" -eq 3 ]; then
            fail "README.md: release/version badge appears before any release exists"
        fi
        if [ "$badge_rank" -gt 0 ]; then
            if [ "$badge_rank" -lt "$prev_rank" ]; then
                fail "README.md: badge out of order (expected License -> CI -> Release/Version -> Ecosystem)"
            fi
            prev_rank="$badge_rank"
        fi
    done
}

# 3. No published-release download claims before a release exists.
if [ "$released" -eq 0 ]; then
    if grep -qiE 'releases/latest/download|download the latest release' "$readme_file"; then
        fail "README.md: makes a published-release claim before any release exists"
    fi
fi

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s README check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "readme check passed ($audience)"
