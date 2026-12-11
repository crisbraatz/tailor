#!/usr/bin/env bats
# Verification fixtures for commit, tag, and release conventions (core/git.md).

setup() {
    REPO="$(CDPATH='' cd -- "$BATS_TEST_DIRNAME/.." && pwd -P)"
    WORK="$(mktemp -d)"
    PROJ="$WORK/repo"
    git init --quiet "$PROJ"
    git -C "$PROJ" config user.name "Test User"
    git -C "$PROJ" config user.email "test@example.invalid"
    git -C "$PROJ" config commit.gpgsign false
    git -C "$PROJ" config tag.gpgsign false
}

teardown() {
    rm -rf "$WORK"
}

commit_file() {
    file="$1"
    shift
    printf '%s\n' "$file" > "$PROJ/$file"
    git -C "$PROJ" add "$file"
    git -C "$PROJ" commit --quiet "$@"
}

@test "feature, fix, breaking change, docs-only commits and annotated release tags pass conventions" {
    commit_file feature.txt \
        -m "feat: add order tracking" \
        -m "Expose customer order status endpoints so buyers can check delivery progress without contacting support."
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 0 ]

    commit_file bugfix.txt \
        -m "fix(auth): refresh expired session tokens" \
        -m "Retry token refresh once before returning 401 so active users are not signed out during long forms."
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 0 ]

    commit_file breaking.txt \
        -m "feat!: drop legacy v1 webhook payload" \
        -m "Remove the deprecated flat JSON payload to unify event schemas across providers." \
        -m "BREAKING CHANGE: Consumers must migrate to the v2 envelope format before upgrading."
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 0 ]

    # Trivial docs-only commit may be subject-only.
    commit_file docs.txt -m "docs: fix typo in installation command"
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 0 ]

    # Annotated SemVer release tag and multi-deliverable prefixed release tag.
    git -C "$PROJ" tag -a v1.0.0 -m "Release v1.0.0: order tracking and session refresh"
    run sh "$REPO/scripts/check-git-conventions.sh" tag "$PROJ" v1.0.0
    [ "$status" -eq 0 ]

    git -C "$PROJ" tag -a website-v1.0.0 -m "Website v1.0.0: initial documentation launch"
    run sh "$REPO/scripts/check-git-conventions.sh" tag "$PROJ" website-v1.0.0
    [ "$status" -eq 0 ]
}

@test "check-git-conventions rejects non-conventional subjects, trailer-only substantive bodies, missing breaking trailers, and lightweight tags" {
    commit_file a.txt -m "updated stuff"
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 1 ]
    [[ "$output" == *"Conventional Commits"* ]]

    # Substantive feat commit with only an attribution trailer and no explanation body.
    commit_file b.txt \
        -m "feat: add billing export" \
        -m "Co-authored-by: Helper <helper@example.invalid>"
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 1 ]
    [[ "$output" == *"concise body explaining why"* ]]

    # Breaking commit without BREAKING CHANGE trailer.
    commit_file c.txt \
        -m "feat!: remove old CLI flag" \
        -m "Drop unused legacy flag."
    run sh "$REPO/scripts/check-git-conventions.sh" commit "$PROJ" HEAD
    [ "$status" -eq 1 ]
    [[ "$output" == *"BREAKING CHANGE:"* ]]

    # Lightweight (non-annotated) tag rejected.
    git -C "$PROJ" tag v1.0.0
    run sh "$REPO/scripts/check-git-conventions.sh" tag "$PROJ" v1.0.0
    [ "$status" -eq 1 ]
    [[ "$output" == *"annotated tag"* ]]
}
