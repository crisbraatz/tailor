#!/bin/sh
# Re-creates skills/vendor/ from vendor.lock: exact pinned commits, files copied unmodified.
# Usage: scripts/vendor.sh
# After running, review every changed file (D18 vetting) before committing.

set -eu

root="$(CDPATH='' cd -- "$(dirname "$0")/.." && pwd -P)"
vendor_dir="$root/skills/vendor"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

grep -v '^[[:space:]]*\(#.*\)\{0,1\}$' "$root/vendor.lock" | while read -r group repository commit license_file paths; do
    checkout="$work/$group"
    git init --quiet "$checkout"
    git -C "$checkout" fetch --quiet --depth 1 "$repository" "$commit"
    git -C "$checkout" checkout --quiet FETCH_HEAD
    rm -rf "${vendor_dir:?}/$group"
    mkdir -p "$vendor_dir/$group"
    case "$license_file" in
        *@*:*)
            # The license lives in another repository: <repository>@<commit>:<path>
            license_checkout="$work/$group-license"
            license_spec="${license_file#*@}"
            git init --quiet "$license_checkout"
            git -C "$license_checkout" fetch --quiet --depth 1 "${license_file%%@*}" "${license_spec%%:*}"
            git -C "$license_checkout" checkout --quiet FETCH_HEAD
            cp "$license_checkout/${license_spec#*:}" "$vendor_dir/$group/LICENSE"
            ;;
        *) cp "$checkout/$license_file" "$vendor_dir/$group/LICENSE" ;;
    esac
    set -f
    for spec in $paths; do
        set +f
        source_path="${spec%%=*}"
        destination="${spec#*=}"
        if [ "$source_path" = "$spec" ]; then
            for directory in "$checkout"/$source_path; do
                [ -d "$directory" ] || continue
                cp -RL "$directory" "$vendor_dir/$group/$(basename "$directory")"
            done
        else
            mkdir -p "$(dirname "$vendor_dir/$group/$destination")"
            cp -RL "$checkout/$source_path" "$vendor_dir/$group/$destination"
        fi
        set -f
    done
    set +f
    {
        printf '# Source\n\n'
        printf -- '- **Origin**: %s\n' "${repository%.git}"
        printf -- '- **Pinned commit**: %s\n' "$commit"
        printf -- '- **License**: see LICENSE in this folder'
        case "$license_file" in
            *@*:*) printf ' (from %s)' "$license_file" ;;
        esac
        printf '\n'
        printf -- '- **Retrieved**: %s\n' "$(date -u +%Y-%m-%d)"
        printf -- '- **Modified**: no (files are copied as published)\n'
    } > "$vendor_dir/$group/SOURCE.md"
    echo "vendored $group at $commit"
done
