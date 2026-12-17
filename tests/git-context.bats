#!/usr/bin/env bats

setup() {
    helper="$BATS_TEST_DIRNAME/../core/git-context.mjs"
    cd "$BATS_TEST_TMPDIR"
    git init -q -b main
    git config user.name Tester
    git config user.email test@example.org
    git config commit.gpgsign false
    git config tag.gpgsign false
    echo base > tracked
}

@test "inspect handles unborn HEAD and preserves mixed changes and product target" {
    node "$helper" inspect | jq -e '.head == null'
    git add tracked
    git commit -qm base
    [ "$(node "$helper" check-save)" = '"unchanged"' ]
    mkdir .tailor
    echo '{"repository":{"defaultBranch":"main","baseBranch":"site"}}' > .tailor/state.json
    echo edit >> tracked
    touch 'other file'
    git add 'other file'
    node "$helper" inspect | jq -e '.base == "site" and .staged == ["other file"] and .changed == ["tracked"] and (.untracked | index(".tailor/state.json"))'
    run node "$helper" check-save tracked
    [ "$status" -ne 0 ]
    [ "$(node "$helper" check-save 'other file')" = '"review"' ]
    [ "$(git diff --cached --name-only)" = 'other file' ]
}

@test "detached HEAD and unfinished operations block edits" {
    git add tracked
    git commit -qm base
    git checkout -q --detach
    run node "$helper" inspect
    [ "$status" -ne 0 ]
    git switch -q main
    git rev-parse HEAD > .git/MERGE_HEAD
    run node "$helper" inspect
    [ "$status" -ne 0 ]
}

@test "remote stable tags are numeric and product scoped, conflicting refs stop advice" {
    git add tracked
    git commit -qm base
    for tag in v1.9.9 v1.10.0 v2.0.0-rc website-v9.0.0; do git tag "$tag"; done
    git clone -q --bare . remote.git
    git remote add origin remote.git
    git tag -d v1.10.0
    node "$helper" release v origin | jq -e '.tag == "v1.10.0" and .patch == "v1.10.1" and .minor == "v1.11.0" and .major == "v2.0.0"'
    git commit --allow-empty -qm next
    git tag v1.10.0
    run node "$helper" release v origin
    [ "$status" -ne 0 ]
    [[ "$output" == *"Conflicting tag"* ]]
}
