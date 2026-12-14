#!/bin/sh
# Deterministic local catalog manager for vetted, open-license level 2 technology skills.
# Stores reusable entries outside $TAILOR_HOME/app so they survive Tailor updates.
# Pure local filesystem operations (zero network calls); requires jq and sha256sum or shasum.
#
# Usage:
#   scripts/skill-catalog.sh put     --owner O --technology T --version-line V --compatible-versions R \
#                                    --source-url U --revision REV --license LIC --generated true|false \
#                                    --source-dir DIR [options]
#   scripts/skill-catalog.sh resolve --owner O --technology T --version-line V [--offline]
#   scripts/skill-catalog.sh copy    --owner O --technology T --version-line V --dest DIR [--allow-stale]
#   scripts/skill-catalog.sh touch   --owner O --technology T --version-line V [--verified-at ISO8601]
#   scripts/skill-catalog.sh list

set -eu

TAILOR_HOME="${TAILOR_HOME:-$HOME/.tailor}"
CATALOG_DIR="${TAILOR_SKILL_CATALOG:-$TAILOR_HOME/skill-catalog}"
DEFAULT_FRESHNESS_DAYS=30
LOCK_DIR=""
STAGING_DIR=""

cleanup() {
    if [ -n "$STAGING_DIR" ] && [ -d "$STAGING_DIR" ]; then
        rm -rf "$STAGING_DIR"
    fi
    if [ -n "$LOCK_DIR" ] && [ -d "$LOCK_DIR" ]; then
        rm -rf "$LOCK_DIR"
    fi
}
trap cleanup EXIT INT TERM

die() {
    printf 'skill-catalog: %s\n' "$*" >&2
    exit 1
}

now_iso() {
    if [ -n "${TAILOR_CATALOG_NOW:-}" ]; then
        printf '%s' "$TAILOR_CATALOG_NOW"
    else
        date -u +"%Y-%m-%dT%H:%M:%SZ"
    fi
}

iso_to_epoch() {
    jq -rn --arg ts "$1" '$ts | fromdateiso8601' 2>/dev/null || die "invalid ISO-8601 UTC timestamp: $1"
}

sha256_file() {
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$1" | awk '{print $1}'
    elif command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$1" | awk '{print $1}'
    else
        die "neither sha256sum nor shasum is available"
    fi
}

validate_slug() {
    label="$1"
    val="$2"
    [ -n "$val" ] || die "missing --$label"
    case "$val" in
        *..* | */* | *\\* | .* )
            die "invalid $label '$val': must not contain path separators or leading dots"
            ;;
    esac
    if ! printf '%s' "$val" | grep -qE '^[a-zA-Z0-9._-]+$'; then
        die "invalid $label '$val': allowed characters are a-z, A-Z, 0-9, ., _, -"
    fi
}

validate_open_license() {
    case "$1" in
        MIT | Apache-2.0 | BSD-2-Clause | BSD-3-Clause | ISC | CC-BY-4.0 | CC-BY-SA-4.0 | MPL-2.0 | Unlicense | 0BSD)
            return 0
            ;;
        *)
            die "license '$1' is not on the open-license allow-list; restricted skills stay in project references.json/local/"
            ;;
    esac
}

entry_dir_for() {
    printf '%s/entries/%s/%s/%s' "$CATALOG_DIR" "$1" "$2" "$3"
}

acquire_lock() {
    lock_key="$1"
    mkdir -p "$CATALOG_DIR/.locks"
    target_lock="$CATALOG_DIR/.locks/$lock_key.lock"
    attempts=0
    while ! mkdir "$target_lock" 2>/dev/null; do
        attempts=$((attempts + 1))
        if [ -f "$target_lock/pid" ]; then
            holder_pid="$(cat "$target_lock/pid" 2>/dev/null || true)"
            if [ -n "$holder_pid" ] && ! kill -0 "$holder_pid" 2>/dev/null; then
                rm -rf "$target_lock"
                continue
            fi
        fi
        [ "$attempts" -lt 100 ] || die "timed out waiting for catalog lock $lock_key"
        sleep 0.05 2>/dev/null || sleep 1
    done
    printf '%s\n' "$$" > "$target_lock/pid"
    LOCK_DIR="$target_lock"
}

release_lock() {
    if [ -n "$LOCK_DIR" ] && [ -d "$LOCK_DIR" ]; then
        rm -rf "$LOCK_DIR"
    fi
    LOCK_DIR=""
}

build_integrity_json() {
    skill_root="$1"
    manifest_tmp="$(mktemp)"
    (
        cd "$skill_root"
        find . -type f | sed 's|^\./||' | LC_ALL=C sort | while IFS= read -r relpath; do
            hash_val="$(sha256_file "$relpath")"
            jq -n --arg k "$relpath" --arg v "$hash_val" '{($k): $v}'
        done
    ) | jq -s 'add // {}' > "$manifest_tmp"
    cat "$manifest_tmp"
    rm -f "$manifest_tmp"
}

verify_entry_integrity() {
    edir="$1"
    ejson="$edir/entry.json"
    sdir="$edir/skill"

    [ -f "$ejson" ] || { printf 'missing entry.json'; return 1; }
    [ -d "$sdir" ] || { printf 'missing skill directory'; return 1; }
    jq empty "$ejson" 2>/dev/null || { printf 'invalid entry.json'; return 1; }

    expected_files="$(jq -r '.integrity.files | keys[]' "$ejson" 2>/dev/null | LC_ALL=C sort)" || {
        printf 'missing integrity.files in entry.json'
        return 1
    }
    [ -n "$expected_files" ] || { printf 'empty integrity manifest'; return 1; }

    actual_files="$(cd "$sdir" && find . -type f | sed 's|^\./||' | LC_ALL=C sort)"
    if [ "$expected_files" != "$actual_files" ]; then
        printf 'file list mismatch between entry.json and skill/'
        return 1
    fi

    bad_file=""
    mismatch_tmp="$(mktemp)"
    printf '%s\n' "$expected_files" | while IFS= read -r relpath; do
        expected_hash="$(jq -r --arg k "$relpath" '.integrity.files[$k]' "$ejson")"
        actual_hash="$(sha256_file "$sdir/$relpath")"
        if [ "$expected_hash" != "$actual_hash" ]; then
            printf '%s\n' "$relpath" > "$mismatch_tmp"
            break
        fi
    done
    bad_file="$(cat "$mismatch_tmp")"
    rm -f "$mismatch_tmp"
    if [ -n "$bad_file" ]; then
        printf 'sha256 mismatch for %s' "$bad_file"
        return 1
    fi
    return 0
}

check_exclusions() {
    src="$1"
    generated_flag="$2"

    [ -d "$src" ] || die "source directory does not exist: $src"
    [ -f "$src/SKILL.md" ] || die "source directory missing SKILL.md"
    [ -f "$src/SOURCE.md" ] || die "source directory missing SOURCE.md"

    # Reject hidden files (dotfiles)
    hidden_found="$(find "$src" -mindepth 1 -name '.*' | head -n 1)"
    [ -z "$hidden_found" ] || die "excluded hidden file found in skill directory: $hidden_found"

    # Reject project-specific style skill artifacts
    for style_artifact in idioms.md formatter analyzers; do
        if [ -e "$src/$style_artifact" ]; then
            die "project style artifact '$style_artifact' is excluded from the reusable skill catalog"
        fi
    done

    # Reject likely secret files or credential patterns
    secret_file="$(find "$src" -type f \( -name '*.pem' -o -name '*.key' -o -name '*credentials*' -o -name '*.env' \) | head -n 1)"
    [ -z "$secret_file" ] || die "potential secret file excluded from catalog: $secret_file"

    if grep -rnE '(BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,})' "$src" >/dev/null 2>&1; then
        die "potential secret or token detected in skill files; refusing to store in catalog"
    fi

    # Doc-generated skills must record backing references in SKILL.md
    if [ "$generated_flag" = "true" ]; then
        grep -q '^## References$' "$src/SKILL.md" \
            || die "generated level 2 skill must include a '## References' section in SKILL.md"
    fi
}

cmd_put() {
    owner=""
    technology=""
    version_line=""
    compatible_versions=""
    source_url=""
    revision=""
    license=""
    generated=""
    generated_from_url=""
    generated_from_version=""
    skill_format="agent-skill-v1"
    category="tech"
    freshness_days="$DEFAULT_FRESHNESS_DAYS"
    verified_at=""
    source_dir=""

    while [ $# -gt 0 ]; do
        case "$1" in
            --catalog) CATALOG_DIR="$2"; shift 2 ;;
            --owner) owner="$2"; shift 2 ;;
            --technology) technology="$2"; shift 2 ;;
            --version-line) version_line="$2"; shift 2 ;;
            --compatible-versions) compatible_versions="$2"; shift 2 ;;
            --source-url) source_url="$2"; shift 2 ;;
            --revision) revision="$2"; shift 2 ;;
            --license) license="$2"; shift 2 ;;
            --generated) generated="$2"; shift 2 ;;
            --generated-from-url) generated_from_url="$2"; shift 2 ;;
            --generated-from-version) generated_from_version="$2"; shift 2 ;;
            --skill-format) skill_format="$2"; shift 2 ;;
            --category) category="$2"; shift 2 ;;
            --freshness-days) freshness_days="$2"; shift 2 ;;
            --verified-at) verified_at="$2"; shift 2 ;;
            --source-dir) source_dir="$2"; shift 2 ;;
            *) die "unknown option for put: $1" ;;
        esac
    done

    [ "$category" = "tech" ] || die "category '$category' is excluded from the reusable catalog (only 'tech' is allowed)"
    validate_slug owner "$owner"
    validate_slug technology "$technology"
    validate_slug version-line "$version_line"
    [ -n "$compatible_versions" ] || compatible_versions="$version_line"
    [ -n "$source_url" ] || die "missing --source-url"
    [ -n "$revision" ] || die "missing --revision"
    validate_open_license "$license"
    case "$generated" in
        true | false) ;;
        *) die "--generated must be 'true' or 'false'" ;;
    esac
    if [ "$generated" = "true" ]; then
        [ -n "$generated_from_url" ] || generated_from_url="$source_url"
        [ -n "$generated_from_version" ] || generated_from_version="$revision"
    fi
    [ -n "$verified_at" ] || verified_at="$(now_iso)"
    iso_to_epoch "$verified_at" >/dev/null
    check_exclusions "$source_dir" "$generated"

    lock_key="${owner}__${technology}__${version_line}"
    acquire_lock "$lock_key"

    mkdir -p "$CATALOG_DIR/.staging"
    STAGING_DIR="$(mktemp -d "$CATALOG_DIR/.staging/$lock_key.XXXXXX")"
    mkdir -p "$STAGING_DIR/skill"
    cp -R "$source_dir"/. "$STAGING_DIR/skill/"

    files_json="$(build_integrity_json "$STAGING_DIR/skill")"
    if [ "$generated" = "true" ]; then
        gen_from_json="$(jq -n --arg url "$generated_from_url" --arg ver "$generated_from_version" '{url: $url, docVersion: $ver}')"
    else
        gen_from_json="null"
    fi

    jq -n \
        --arg owner "$owner" \
        --arg technology "$technology" \
        --arg versionLine "$version_line" \
        --arg compatibleVersions "$compatible_versions" \
        --arg sourceUrl "$source_url" \
        --arg revision "$revision" \
        --arg skillFormat "$skill_format" \
        --arg license "$license" \
        --argjson generated "$generated" \
        --argjson generatedFrom "$gen_from_json" \
        --arg lastVerifiedAt "$verified_at" \
        --argjson freshnessDays "$freshness_days" \
        --argjson files "$files_json" \
        '{
            schemaVersion: 1,
            owner: $owner,
            technology: $technology,
            versionLine: $versionLine,
            compatibleVersions: $compatibleVersions,
            sourceUrl: $sourceUrl,
            revision: $revision,
            skillFormat: $skillFormat,
            license: $license,
            generated: $generated,
            generatedFrom: $generatedFrom,
            lastVerifiedAt: $lastVerifiedAt,
            freshnessDays: $freshnessDays,
            integrity: {
                algorithm: "sha256",
                files: $files
            }
        }' > "$STAGING_DIR/entry.json"

    target_dir="$(entry_dir_for "$owner" "$technology" "$version_line")"
    mkdir -p "$(dirname "$target_dir")"
    backup_dir=""
    if [ -d "$target_dir" ]; then
        backup_dir="$CATALOG_DIR/.staging/$lock_key.old.$$"
        rm -rf "$backup_dir"
        mv "$target_dir" "$backup_dir"
    fi
    if ! mv "$STAGING_DIR" "$target_dir"; then
        if [ -n "$backup_dir" ] && [ -d "$backup_dir" ]; then
            mv "$backup_dir" "$target_dir"
        fi
        die "failed to move staged entry into $target_dir"
    fi
    STAGING_DIR=""
    if [ -n "$backup_dir" ] && [ -d "$backup_dir" ]; then
        rm -rf "$backup_dir"
    fi
    release_lock

    cat "$target_dir/entry.json"
}

cmd_resolve() {
    owner=""
    technology=""
    version_line=""
    offline="false"
    freshness_override=""

    while [ $# -gt 0 ]; do
        case "$1" in
            --catalog) CATALOG_DIR="$2"; shift 2 ;;
            --owner) owner="$2"; shift 2 ;;
            --technology) technology="$2"; shift 2 ;;
            --version-line) version_line="$2"; shift 2 ;;
            --freshness-days) freshness_override="$2"; shift 2 ;;
            --offline) offline="true"; shift ;;
            *) die "unknown option for resolve: $1" ;;
        esac
    done

    validate_slug owner "$owner"
    validate_slug technology "$technology"
    validate_slug version-line "$version_line"

    target_dir="$(entry_dir_for "$owner" "$technology" "$version_line")"
    if [ ! -d "$target_dir" ]; then
        jq -n '{status: "miss", entryPath: null, skillDir: null}'
        exit 1
    fi

    err_msg="$(verify_entry_integrity "$target_dir" || true)"
    if [ -n "$err_msg" ]; then
        jq -n --arg reason "$err_msg" --arg path "$target_dir" \
            '{status: "corrupt", reason: $reason, entryPath: $path, skillDir: null}'
        exit 2
    fi

    ejson="$target_dir/entry.json"
    verified_at="$(jq -r '.lastVerifiedAt' "$ejson")"
    freshness_days="${freshness_override:-$(jq -r '.freshnessDays // 30' "$ejson")}"
    now_epoch="$(iso_to_epoch "$(now_iso)")"
    verified_epoch="$(iso_to_epoch "$verified_at")"
    age_seconds=$((now_epoch - verified_epoch))
    if [ "$age_seconds" -lt 0 ]; then
        age_seconds=0
    fi
    age_days=$((age_seconds / 86400))
    max_seconds=$((freshness_days * 86400))

    if [ "$age_seconds" -le "$max_seconds" ]; then
        status_label="fresh"
        disclosure=""
    elif [ "$offline" = "true" ]; then
        status_label="stale-offline"
        disclosure="Using verified local catalog pin last checked on $verified_at; upstream freshness could not be verified offline."
    else
        status_label="stale"
        disclosure=""
    fi

    jq -n \
        --arg status "$status_label" \
        --arg entryPath "$ejson" \
        --arg skillDir "$target_dir/skill" \
        --arg disclosure "$disclosure" \
        --argjson ageDays "$age_days" \
        --slurpfile entry "$ejson" \
        '{
            status: $status,
            ageDays: $ageDays,
            entryPath: $entryPath,
            skillDir: $skillDir,
            disclosure: (if $disclosure == "" then null else $disclosure end),
            entry: $entry[0]
        }'
}

cmd_copy() {
    owner=""
    technology=""
    version_line=""
    dest=""
    allow_stale="false"

    while [ $# -gt 0 ]; do
        case "$1" in
            --catalog) CATALOG_DIR="$2"; shift 2 ;;
            --owner) owner="$2"; shift 2 ;;
            --technology) technology="$2"; shift 2 ;;
            --version-line) version_line="$2"; shift 2 ;;
            --dest) dest="$2"; shift 2 ;;
            --allow-stale) allow_stale="true"; shift ;;
            *) die "unknown option for copy: $1" ;;
        esac
    done

    [ -n "$dest" ] || die "missing --dest"
    validate_slug owner "$owner"
    validate_slug technology "$technology"
    validate_slug version-line "$version_line"

    resolved="$(cmd_resolve --catalog "$CATALOG_DIR" --owner "$owner" --technology "$technology" --version-line "$version_line")" \
        || die "cannot copy: catalog entry missing or corrupt"

    res_status="$(printf '%s' "$resolved" | jq -r '.status')"
    if [ "$res_status" = "stale" ] && [ "$allow_stale" != "true" ]; then
        die "catalog entry is stale; check upstream or pass --allow-stale when continuing offline"
    fi

    skill_src="$(printf '%s' "$resolved" | jq -r '.skillDir')"
    mkdir -p "$(dirname "$dest")"
    copy_tmp="$(mktemp -d "$(dirname "$dest")/.tailor-skill-copy.XXXXXX")"
    cp -R "$skill_src"/. "$copy_tmp/"
    rm -rf "$dest"
    mv "$copy_tmp" "$dest"
    printf '%s\n' "$resolved"
}

cmd_touch() {
    owner=""
    technology=""
    version_line=""
    verified_at=""

    while [ $# -gt 0 ]; do
        case "$1" in
            --catalog) CATALOG_DIR="$2"; shift 2 ;;
            --owner) owner="$2"; shift 2 ;;
            --technology) technology="$2"; shift 2 ;;
            --version-line) version_line="$2"; shift 2 ;;
            --verified-at) verified_at="$2"; shift 2 ;;
            *) die "unknown option for touch: $1" ;;
        esac
    done

    validate_slug owner "$owner"
    validate_slug technology "$technology"
    validate_slug version-line "$version_line"
    [ -n "$verified_at" ] || verified_at="$(now_iso)"
    iso_to_epoch "$verified_at" >/dev/null

    target_dir="$(entry_dir_for "$owner" "$technology" "$version_line")"
    [ -d "$target_dir" ] || die "entry not found: $owner/$technology/$version_line"

    lock_key="${owner}__${technology}__${version_line}"
    acquire_lock "$lock_key"

    err_msg="$(verify_entry_integrity "$target_dir" || true)"
    [ -z "$err_msg" ] || die "refusing to touch corrupt entry: $err_msg"

    tmp_json="$target_dir/entry.json.tmp.$$"
    jq --arg ts "$verified_at" '.lastVerifiedAt = $ts' "$target_dir/entry.json" > "$tmp_json"
    mv "$tmp_json" "$target_dir/entry.json"
    release_lock

    cat "$target_dir/entry.json"
}

cmd_list() {
    while [ $# -gt 0 ]; do
        case "$1" in
            --catalog) CATALOG_DIR="$2"; shift 2 ;;
            *) die "unknown option for list: $1" ;;
        esac
    done

    if [ ! -d "$CATALOG_DIR/entries" ]; then
        printf '[]\n'
        return 0
    fi

    find "$CATALOG_DIR/entries" -name entry.json -type f | LC_ALL=C sort | while IFS= read -r efile; do
        jq '{owner, technology, versionLine, revision, license, generated, lastVerifiedAt}' "$efile"
    done | jq -s '.'
}

[ $# -gt 0 ] || die "usage: skill-catalog.sh <put|resolve|copy|touch|list> [options]"
subcommand="$1"
shift

case "$subcommand" in
    put) cmd_put "$@" ;;
    resolve) cmd_resolve "$@" ;;
    copy) cmd_copy "$@" ;;
    touch) cmd_touch "$@" ;;
    list) cmd_list "$@" ;;
    *) die "unknown subcommand: $subcommand" ;;
esac
