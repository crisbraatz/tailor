#!/bin/sh
# Validate a Tailor scaffold project's generated CI configuration against core/ci.md rules.
# Usage: scripts/check-ci-scaffold.sh <project-dir>   (requires jq and Node.js with yaml for GitHub fixtures)

set -eu

if [ $# -ne 1 ] || [ ! -d "$1" ]; then
    printf 'usage: %s <project-dir>\n' "$0" >&2
    exit 2
fi

project_dir="$(CDPATH='' cd -- "$1" && pwd -P)"
state_file="$project_dir/.tailor/state.json"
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

host="$(jq -r '.repository.host // "none"' "$state_file")"
default_branch="$(jq -r '.repository.baseBranch // .repository.defaultBranch // "main"' "$state_file")"

check_github_workflows() {
    node "$(dirname "$0")/check-github-scaffold.mjs" "$project_dir" "$default_branch" || {
        result=$?
        if [ "$result" -eq 2 ]; then
            printf '%s\n' "Manual review required for custom verification logic" >&2
        fi
        fail "GitHub scaffold validation failed"
    }
}

check_gitlab_ci() {
    gl_file="$project_dir/.gitlab-ci.yml"
    if [ ! -f "$gl_file" ]; then
        fail "gitlab project is missing .gitlab-ci.yml"
        return
    fi

    grep -nE '^[[:space:]]*image:[[:space:]]*' "$gl_file" | while IFS= read -r gl_img_line; do
        if printf '%s\n' "$gl_img_line" | grep -qE '#[[:space:]]*exception:'; then
            continue
        fi
        if ! printf '%s\n' "$gl_img_line" | grep -qE '@sha256:[0-9a-f]{64}'; then
            fail ".gitlab-ci.yml: unpinned container image ($gl_img_line)"
        fi
    done

    if ! grep -qF "$default_branch" "$gl_file"; then
        fail ".gitlab-ci.yml does not reference recorded defaultBranch '$default_branch'"
    fi

    if grep -qE '^deploy:' "$gl_file"; then
        if ! grep -qE 'when:[[:space:]]*manual|[$]CI_COMMIT_TAG' "$gl_file"; then
            fail ".gitlab-ci.yml: deploy job must be gated (manual or tag) so validation passes without deploy credentials"
        fi
    fi
}

check_local_only() {
    if find "$project_dir/.github/workflows" -type f \( -name "*.yaml" -o -name "*.yml" \) 2>/dev/null | grep -q . || [ -f "$project_dir/.gitlab-ci.yml" ]; then
        fail "local-only project must not generate hosted CI workflow files"
    fi
}

case "$host" in
    github) check_github_workflows ;;
    gitlab) check_gitlab_ci ;;
    none) check_local_only ;;
    other) ;;
    *) fail "unknown repository.host '$host'" ;;
esac

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s CI scaffold check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "ci scaffold check passed ($host)"
