#!/usr/bin/env bats

setup() {
    REPO_ROOT="$(CDPATH='' cd -- "$(dirname "$BATS_TEST_FILENAME")/.." && pwd -P)"
    CATALOG_SCRIPT="$REPO_ROOT/core/skill-catalog.mjs"
    TMP_DIR="$(mktemp -d)"
    export TAILOR_HOME="$TMP_DIR/tailor-home"
    mkdir -p "$TAILOR_HOME/app"
}

teardown() {
    rm -rf "$TMP_DIR"
}

make_astro_skill() {
    dir="$1"
    ver="$2"
    mkdir -p "$dir"
    cat > "$dir/SKILL.md" <<EOF
---
name: astro
description: Official Astro $ver guidance generated from official documentation.
license: MIT
---

# Astro $ver

Use Astro $ver content collections and static islands.

## References

- https://docs.astro.build/ — Version: $ver — Verified: 2026-12-14
EOF
    cat > "$dir/SOURCE.md" <<EOF
# Source

- Origin: https://docs.astro.build/
- Owner: withastro
- License: MIT
- Version: $ver
- Retrieved: 2026-12-14
- Generated: true
EOF
}

@test "two Astro projects reuse the same vetted catalog entry without a second generation" {
    src="$TMP_DIR/astro-5-src"
    make_astro_skill "$src" "5.1.0"

    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" run node "$CATALOG_SCRIPT" put \
        --owner withastro \
        --technology astro \
        --version-line 5.x \
        --compatible-versions ">=5.0.0 <6.0.0" \
        --source-url "https://docs.astro.build/" \
        --revision "5.1.0" \
        --license MIT \
        --generated true \
        --generated-from-url "https://docs.astro.build/" \
        --generated-from-version "5.1.0" \
        --source-dir "$src"
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.integrity.algorithm')" = "sha256" ]

    # Project A copies from fresh cache
    proj_a="$TMP_DIR/project-a/.tailor/skills/tech/astro"
    TAILOR_CATALOG_NOW="2026-12-20T12:00:00Z" run node "$CATALOG_SCRIPT" copy \
        --owner withastro --technology astro --version-line 5.x --dest "$proj_a"
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "fresh" ]
    [ -f "$proj_a/SKILL.md" ]
    [ -f "$proj_a/SOURCE.md" ]

    # Project B copies the exact same verified entry without regenerating
    proj_b="$TMP_DIR/project-b/.tailor/skills/tech/astro"
    TAILOR_CATALOG_NOW="2026-12-25T12:00:00Z" run node "$CATALOG_SCRIPT" copy \
        --owner withastro --technology astro --version-line 5.x --dest "$proj_b"
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "fresh" ]
    diff -rq "$proj_a" "$proj_b"
}

@test "newer Astro version refreshes cleanly while older pinned project keeps its older version line" {
    src4="$TMP_DIR/astro-4-src"
    src5="$TMP_DIR/astro-5-src"
    make_astro_skill "$src4" "4.16.0"
    make_astro_skill "$src5" "5.2.0"

    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 4.x \
        --compatible-versions ">=4.0.0 <5.0.0" \
        --source-url "https://docs.astro.build/" --revision "4.16.0" \
        --license MIT --generated true --source-dir "$src4" >/dev/null

    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --compatible-versions ">=5.0.0 <6.0.0" \
        --source-url "https://docs.astro.build/" --revision "5.2.0" \
        --license MIT --generated true --source-dir "$src5" >/dev/null

    # Refresh 5.x to 5.3.0
    src5_new="$TMP_DIR/astro-5-3-src"
    make_astro_skill "$src5_new" "5.3.0"
    TAILOR_CATALOG_NOW="2026-12-15T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --compatible-versions ">=5.0.0 <6.0.0" \
        --source-url "https://docs.astro.build/" --revision "5.3.0" \
        --license MIT --generated true --source-dir "$src5_new" >/dev/null

    # Newer 5.x resolves to 5.3.0
    TAILOR_CATALOG_NOW="2026-12-16T12:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.entry.revision')" = "5.3.0" ]

    # Older 4.x remains untouched at 4.16.0
    TAILOR_CATALOG_NOW="2026-12-16T12:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 4.x
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.entry.revision')" = "4.16.0" ]
}

@test "stale entry (>30 days) supports lightweight touch refresh and safe offline disclosure" {
    src="$TMP_DIR/astro-5-src"
    make_astro_skill "$src" "5.1.0"

    TAILOR_CATALOG_NOW="2026-11-01T00:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --compatible-versions ">=5.0.0 <6.0.0" \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$src" >/dev/null

    # 43 days later online -> stale
    TAILOR_CATALOG_NOW="2026-12-14T00:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "stale" ]

    # Offline -> stale-offline with explicit freshness uncertainty disclosure
    TAILOR_CATALOG_NOW="2026-12-14T00:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 5.x --offline
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "stale-offline" ]
    [[ "$(printf '%s' "$output" | jq -r '.disclosure')" == *"could not be verified offline"* ]]

    # Offline copy works when explicitly allowing stale pin
    offline_dest="$TMP_DIR/offline-project/.tailor/skills/tech/astro"
    TAILOR_CATALOG_NOW="2026-12-14T00:00:00Z" run node "$CATALOG_SCRIPT" copy \
        --owner withastro --technology astro --version-line 5.x --dest "$offline_dest" --allow-stale
    [ "$status" -eq 0 ]
    [ -f "$offline_dest/SKILL.md" ]

    # Touch bumps lastVerifiedAt without regenerating -> becomes fresh again
    TAILOR_CATALOG_NOW="2026-12-14T00:00:00Z" run node "$CATALOG_SCRIPT" touch \
        --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 0 ]

    TAILOR_CATALOG_NOW="2026-12-15T00:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "fresh" ]
}

@test "catalog rejects style skills, business skills, restricted licenses, secrets, and tampered files" {
    src="$TMP_DIR/good-src"
    make_astro_skill "$src" "5.1.0"

    # Reject style category
    run node "$CATALOG_SCRIPT" put \
        --category style --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$src"
    [ "$status" -ne 0 ]
    [[ "$output" == *"excluded"* ]]

    # Reject business category
    run node "$CATALOG_SCRIPT" put \
        --category business --owner acme --technology billing --version-line 1.x \
        --source-url "https://example.com" --revision "1.0" \
        --license MIT --generated false --source-dir "$src"
    [ "$status" -ne 0 ]

    # Reject proprietary/restricted license (e.g., Apple Xcode skill stays in references.json/local/)
    run node "$CATALOG_SCRIPT" put \
        --owner apple --technology swiftui --version-line 6.x \
        --source-url "https://developer.apple.com/" --revision "xcode-16" \
        --license Proprietary --generated false --source-dir "$src"
    [ "$status" -ne 0 ]
    [[ "$output" == *"allow-list"* ]]

    # Reject style artifact inside tech dir
    style_sneak="$TMP_DIR/style-sneak"
    make_astro_skill "$style_sneak" "5.1.0"
    printf '# idioms\n' > "$style_sneak/idioms.md"
    run node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$style_sneak"
    [ "$status" -ne 0 ]
    [[ "$output" == *"idioms.md"* ]]

    # Reject secrets inside skill files
    secret_src="$TMP_DIR/secret-src"
    make_astro_skill "$secret_src" "5.1.0"
    printf 'token=%s%s\n' ghp_ 1234567890abcdefghij1234567890 >> "$secret_src/SKILL.md"
    run node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$secret_src"
    [ "$status" -ne 0 ]
    [[ "$output" == *"secret"* ]]

    # Detect tampered file in catalog via sha256 verification
    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$src" >/dev/null
    printf '\n# tampered\n' >> "$TAILOR_HOME/skill-catalog/entries/withastro/astro/5.x/skill/SKILL.md"

    run node "$CATALOG_SCRIPT" resolve --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 2 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "corrupt" ]
}

@test "catalog lives outside app/, survives app replacement, and stays clean after concurrent writes" {
    src1="$TMP_DIR/astro-a"
    src2="$TMP_DIR/astro-b"
    make_astro_skill "$src1" "5.1.0"
    make_astro_skill "$src2" "5.1.1"

    # Concurrent atomic writes to the same entry
    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.0" \
        --license MIT --generated true --source-dir "$src1" >/dev/null &
    pid1=$!
    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" node "$CATALOG_SCRIPT" put \
        --owner withastro --technology astro --version-line 5.x \
        --source-url "https://docs.astro.build/" --revision "5.1.1" \
        --license MIT --generated true --source-dir "$src2" >/dev/null &
    pid2=$!
    wait "$pid1"
    wait "$pid2"

    # No leftover locks or staging directories
    [ -z "$(ls -A "$TAILOR_HOME/skill-catalog/.locks" 2>/dev/null || true)" ]
    [ -z "$(ls -A "$TAILOR_HOME/skill-catalog/.staging" 2>/dev/null || true)" ]

    # Simulate Tailor automatic update replacing $TAILOR_HOME/app
    rm -rf "$TAILOR_HOME/app"
    mkdir -p "$TAILOR_HOME/app"

    # Entry survives app/ replacement intact and passes sha256 integrity
    TAILOR_CATALOG_NOW="2026-12-14T12:00:00Z" run node "$CATALOG_SCRIPT" resolve \
        --owner withastro --technology astro --version-line 5.x
    [ "$status" -eq 0 ]
    [ "$(printf '%s' "$output" | jq -r '.status')" = "fresh" ]

    # Nothing from skill-catalog exists inside the Tailor repository itself
    [ ! -e "$REPO_ROOT/skill-catalog" ]
}

@test "catalog rejects links and preserves unrelated destination files" {
    src="$TMP_DIR/source"
    make_astro_skill "$src" 5
    args=(--owner demo --technology astro --version-line 5.x)
    put=(put "${args[@]}" --source-url https://example.org --revision 5 --license MIT --generated true --source-dir "$src")
    ln -s "$src/SKILL.md" "$src/link"
    run node "$CATALOG_SCRIPT" "${put[@]}"
    [ "$status" -ne 0 ]
    unlink "$src/link"
    node "$CATALOG_SCRIPT" "${put[@]}"
    mkdir "$TMP_DIR/dest"
    echo keep > "$TMP_DIR/dest/user"
    run node "$CATALOG_SCRIPT" copy "${args[@]}" --dest "$TMP_DIR/dest"
    [ "$status" -ne 0 ]
    [ "$(cat "$TMP_DIR/dest/user")" = keep ]
    node "$CATALOG_SCRIPT" list | jq -e '.[0].technology == "astro"'
}

@test "recover an interrupted directory swap and abandoned lock" {
    src="$TMP_DIR/source"
    make_astro_skill "$src" 5
    key=(--owner demo --technology astro --version-line 5.x)
    node "$CATALOG_SCRIPT" put "${key[@]}" --source-url https://example.org --revision 5 --license MIT --generated true --source-dir "$src"
    root="$TAILOR_HOME/skill-catalog"
    parent="$root/entries/demo/astro"
    mkdir "$parent/.tailor-stage-5.x" "$root/.locks/catalog.lock"
    mv "$parent/5.x" "$parent/.tailor-stage-5.x/previous"
    touch "$root/.locks/catalog.lock/2147483647-00000000-0000-0000-0000-000000000000"
    node "$CATALOG_SCRIPT" resolve "${key[@]}" | jq -e '.status=="fresh"'
    [ -f "$parent/5.x/entry.json" ]
}
