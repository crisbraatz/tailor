#!/bin/sh
# Validate commit messages and release tags against core/git.md conventions.
# Usage:
#   scripts/check-git-conventions.sh commit <repo-dir> [rev]
#   scripts/check-git-conventions.sh tag <repo-dir> <tag-name>

set -eu

if [ $# -lt 2 ]; then
    printf 'usage: %s <commit|tag> <repo-dir> [ref]\n' "$0" >&2
    exit 2
fi

mode="$1"
repo_dir="$2"
ref="${3:-HEAD}"

[ -d "$repo_dir" ] || {
    printf 'FAIL: repository directory not found: %s\n' "$repo_dir" >&2
    exit 1
}

failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

check_commit() {
    subject="$(git -C "$repo_dir" log -1 --format=%s "$ref")"
    body="$(git -C "$repo_dir" log -1 --format=%b "$ref")"

    # Conventional Commit subject in en-US.
    if ! printf '%s\n' "$subject" | grep -qE '^(feat|fix|refactor|chore|docs|build|ci|test|perf)(\([a-z0-9._/-]+\))?!?: .+'; then
        fail "commit subject does not follow Conventional Commits: '$subject'"
        return
    fi

    commit_type="$(printf '%s\n' "$subject" | sed -E 's/^([a-z]+).*/\1/')"
    is_breaking=0
    if printf '%s\n' "$subject" | grep -qE '^[a-z]+(\([a-z0-9._/-]+\))?!:'; then
        is_breaking=1
    fi

    # Non-trailer explanation lines in body.
    non_trailer_body="$(printf '%s\n' "$body" | grep -vE '^[[:space:]]*$|^(Co-authored-by|Signed-off-by|Reviewed-by|Acked-by|BREAKING CHANGE):' || true)"

    case "$commit_type" in
        feat | fix)
            if [ -z "$non_trailer_body" ]; then
                fail "substantive '$commit_type' commit must include a concise body explaining why (not subject-only or trailers-only)"
            fi
            ;;
    esac

    if [ "$is_breaking" -eq 1 ]; then
        if ! printf '%s\n' "$body" | grep -qE '^BREAKING CHANGE: .+'; then
            fail "breaking commit ('!') must include a 'BREAKING CHANGE: <impact>' trailer"
        fi
    fi
}

check_tag() {
    tag_name="$ref"
    if ! printf '%s\n' "$tag_name" | grep -qE '^([a-z0-9-]+-)?v[0-9]+\.[0-9]+\.[0-9]+$'; then
        fail "release tag '$tag_name' must follow vX.Y.Z or <deliverable>-vX.Y.Z SemVer naming"
    fi

    obj_type="$(git -C "$repo_dir" cat-file -t "refs/tags/$tag_name" 2>/dev/null || true)"
    if [ "$obj_type" != "tag" ]; then
        fail "release tag '$tag_name' must be an annotated tag (found '$obj_type')"
        return
    fi

    annotation="$(git -C "$repo_dir" for-each-ref "refs/tags/$tag_name" --format='%(contents:subject)')"
    if [ -z "$annotation" ]; then
        fail "annotated release tag '$tag_name' must have a meaningful summary message"
    fi
}

case "$mode" in
    commit) check_commit ;;
    tag) check_tag ;;
    *)
        printf 'usage: %s <commit|tag> <repo-dir> [ref]\n' "$0" >&2
        exit 2
        ;;
esac

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s git convention check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "git convention check passed ($mode)"
