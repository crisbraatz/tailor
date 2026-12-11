#!/bin/sh
# Validate a Tailor scaffold project's generated CI configuration against core/ci.md rules.
# Usage: scripts/check-ci-scaffold.sh <project-dir>   (requires jq)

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
default_branch="$(jq -r '.repository.defaultBranch // "main"' "$state_file")"

check_github_workflows() {
    ci_file="$project_dir/.github/workflows/ci.yml"
    deploy_file="$project_dir/.github/workflows/deploy.yml"

    if [ ! -f "$ci_file" ]; then
        fail "github project is missing .github/workflows/ci.yml"
        return
    fi

    if ! grep -qE '^[[:space:]]*contents:[[:space:]]*read([[:space:]]|$)' "$ci_file"; then
        fail "ci.yml must declare minimal 'contents: read' permissions"
    fi

    if grep -qE 'write-all|contents:[[:space:]]*write' "$ci_file"; then
        fail "ci.yml validation workflow must not request write permissions"
    fi

    if grep -qE '\$\{\{[[:space:]]*secrets\.' "$ci_file"; then
        fail "ci.yml validation workflow must remain credential-free (no secrets.*)"
    fi

    if ! grep -qF "$default_branch" "$ci_file"; then
        fail "ci.yml does not reference recorded defaultBranch '$default_branch'"
    fi

    if ! grep -qE '^[[:space:]]*pull_request:' "$ci_file"; then
        fail "ci.yml must model pull_request validation events"
    fi

    for workflow in "$project_dir"/.github/workflows/*.yml "$project_dir"/.github/workflows/*.yaml; do
        [ -f "$workflow" ] || continue
        workflow_name="$(basename "$workflow")"
        # Check every external action uses: line is pinned to a 40-char SHA + version comment (or explicit exception).
        grep -nE '^[[:space:]]*-?[[:space:]]*uses:[[:space:]]*' "$workflow" | while IFS= read -r uses_line; do
            case "$uses_line" in
                *"uses: ./"* | *"uses: docker://"*) continue ;;
            esac
            if printf '%s\n' "$uses_line" | grep -qE '#[[:space:]]*exception:'; then
                continue
            fi
            if ! printf '%s\n' "$uses_line" | grep -qE '@[0-9a-f]{40}[[:space:]]+#[[:space:]]*v?[0-9]'; then
                fail "$workflow_name: unpinned GitHub Action ($uses_line)"
            fi
        done

        # Check any container image: line is pinned by immutable sha256 digest (or explicit exception).
        grep -nE '^[[:space:]]*image:[[:space:]]*' "$workflow" | while IFS= read -r img_line; do
            if printf '%s\n' "$img_line" | grep -qE '#[[:space:]]*exception:'; then
                continue
            fi
            if ! printf '%s\n' "$img_line" | grep -qE '@sha256:[0-9a-f]{64}'; then
                fail "$workflow_name: unpinned container image ($img_line)"
            fi
        done
    done

    if [ -f "$deploy_file" ]; then
        if grep -qE '^[[:space:]]*pull_request:' "$deploy_file"; then
            fail "deploy.yml must not run on pull_request validation events"
        fi
    fi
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
    if [ -f "$project_dir/.github/workflows/ci.yml" ] || [ -f "$project_dir/.gitlab-ci.yml" ]; then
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
