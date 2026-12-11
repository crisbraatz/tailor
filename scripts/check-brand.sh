#!/bin/sh
# Validate Tailor brand assets and approval checkpoint against core/design.md rules.
# Usage: scripts/check-brand.sh [--allow-unmigrated] <project-dir>   (requires jq)

set -eu

allow_unmigrated=0
if [ "${1:-}" = "--allow-unmigrated" ]; then
    allow_unmigrated=1
    shift
fi

if [ $# -ne 1 ] || [ ! -d "$1" ]; then
    printf 'usage: %s [--allow-unmigrated] <project-dir>\n' "$0" >&2
    exit 2
fi

project_dir="$(CDPATH='' cd -- "$1" && pwd -P)"
state_file="$project_dir/.tailor/state.json"
checkpoint_file="$project_dir/.tailor/session/checkpoint.json"
failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

check_image_ext() {
    case "$1" in
        *.svg | *.png | *.ico | *.webp | *.jpg | *.jpeg) return 0 ;;
        *) return 1 ;;
    esac
}

# 1. Never allow HTML brand previews anywhere in brand/ or .tailor/session/.
for html_dir in "$project_dir/brand" "$project_dir/.tailor/session"; do
    [ -d "$html_dir" ] || continue
    found_html="$(find "$html_dir" -name '*.html' -o -name '*.htm' 2>/dev/null || true)"
    if [ -n "$found_html" ]; then
        fail "forbidden HTML brand preview found: $found_html"
    fi
done

# 2. Validate pending brandApproval checkpoint when present.
if [ -f "$checkpoint_file" ]; then
    jq empty "$checkpoint_file" 2>/dev/null || fail "invalid JSON in $checkpoint_file"
    if jq -e '.brandApproval != null' "$checkpoint_file" >/dev/null 2>&1; then
        phase="$(jq -r '.brandApproval.phase // ""' "$checkpoint_file")"
        case "$phase" in
            concept | assets) ;;
            *) fail "invalid brandApproval.phase '$phase'" ;;
        esac
        jq -e '.brandApproval.approved | type == "boolean"' "$checkpoint_file" >/dev/null 2>&1 \
            || fail "brandApproval.approved must be boolean"
        jq -r '.brandApproval.assets[]? // empty' "$checkpoint_file" | while IFS= read -r cp_asset; do
            [ -n "$cp_asset" ] || continue
            if [ ! -f "$project_dir/$cp_asset" ]; then
                fail "checkpoint brandApproval asset missing: $cp_asset"
            elif ! check_image_ext "$cp_asset"; then
                fail "checkpoint brandApproval asset is not an image: $cp_asset"
            fi
        done
    fi
fi

# 3. Validate state.json brand contract when present.
if [ -f "$state_file" ]; then
    jq empty "$state_file" 2>/dev/null || {
        fail "invalid JSON in $state_file"
        exit 1
    }
    if jq -e '.brand != null' "$state_file" >/dev/null 2>&1; then
        slug="$(jq -r '.brand.slug // ""' "$state_file")"
        source_kind="$(jq -r '.brand.source // "unknown"' "$state_file")"
        theme_modes="$(jq -r '.brand.themeModes // "light-dark"' "$state_file")"

        [ -n "$slug" ] || fail "brand.slug is required"
        case "$source_kind" in
            tailor | existing | unknown) ;;
            *) fail "invalid brand.source '$source_kind'" ;;
        esac
        case "$theme_modes" in
            light-dark | single) ;;
            *) fail "invalid brand.themeModes '$theme_modes'" ;;
        esac

        logo_single="$(jq -r '.brand.logo.single // ""' "$state_file")"
        logo_light="$(jq -r '.brand.logo.light // ""' "$state_file")"
        logo_dark="$(jq -r '.brand.logo.dark // ""' "$state_file")"
        icon_single="$(jq -r '.brand.icon.single // ""' "$state_file")"
        icon_light="$(jq -r '.brand.icon.light // ""' "$state_file")"
        icon_dark="$(jq -r '.brand.icon.dark // ""' "$state_file")"
        og_path="$(jq -r '.brand.openGraph // ""' "$state_file")"

        if [ -z "$logo_single" ] && { [ -z "$logo_light" ] || [ -z "$logo_dark" ]; }; then
            fail "brand must record either logo.single or both logo.light and logo.dark"
        fi
        if [ -z "$icon_single" ] && { [ -z "$icon_light" ] || [ -z "$icon_dark" ]; }; then
            fail "brand must record either icon.single or both icon.light and icon.dark"
        fi

        if [ "$source_kind" = "tailor" ]; then
            expected_og="brand/$slug.png"
            if [ "$og_path" != "$expected_og" ]; then
                fail "Tailor-created brand must record openGraph '$expected_og' (got '$og_path')"
            fi
        fi

        for recorded in "$logo_single" "$logo_light" "$logo_dark" "$icon_single" "$icon_light" "$icon_dark" "$og_path"; do
            [ -n "$recorded" ] || continue
            if [ ! -f "$project_dir/$recorded" ]; then
                fail "recorded brand asset missing: $recorded"
            elif ! check_image_ext "$recorded"; then
                fail "recorded brand asset has unsupported extension: $recorded"
            fi
        done

        # Check brand/ directory cleanliness and naming convention when normalized.
        if [ -d "$project_dir/brand" ] && [ "$allow_unmigrated" -eq 0 ]; then
            subdirs="$(find "$project_dir/brand" -mindepth 1 -type d 2>/dev/null || true)"
            if [ -n "$subdirs" ]; then
                fail "brand/ must not contain subdirectories: $subdirs"
            fi
            for entry in "$project_dir"/brand/*; do
                [ -e "$entry" ] || continue
                base="$(basename "$entry")"
                if ! printf '%s\n' "$base" | grep -qE "^${slug}(-(logo|icon)(-(light|dark))?)?\.(svg|png|ico|webp|jpg|jpeg)$"; then
                    fail "brand/$base does not match standard naming for slug '$slug'"
                fi
            done
        fi
    fi
fi

# 4. Verify any brand/ paths referenced in README.md exist.
if [ -f "$project_dir/README.md" ]; then
    (grep -oE 'brand/[A-Za-z0-9._/-]+' "$project_dir/README.md" || true) | sort -u | while IFS= read -r ref_path; do
        [ -n "$ref_path" ] || continue
        if [ ! -f "$project_dir/$ref_path" ]; then
            fail "README.md references missing brand file: $ref_path"
        fi
    done
fi

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s brand check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "brand check passed"
