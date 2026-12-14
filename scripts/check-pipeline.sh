#!/bin/sh
# Validates Tailor feature verification ledgers and session plan batch/mode/dependency structure.
# Usage:
#   scripts/check-pipeline.sh feature <feature-file.md>
#   scripts/check-pipeline.sh plan    <plan-file.md>

set -eu

failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

check_feature() {
    file="$1"
    [ -f "$file" ] || { fail "feature file not found: $file"; return; }

    awk -v fname="$file" '
        function trim(s) {
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", s)
            return s
        }
        /^## Acceptance criteria$/ { section = "ac"; next }
        /^## Verification$/        { section = "ver"; has_ver = 1; next }
        /^## /                     { section = ""; next }

        section == "ac" {
            if (match($0, /AC-[0-9]+/)) {
                ac = substr($0, RSTART, RLENGTH)
                if (!(ac in ac_seen)) {
                    ac_seen[ac] = 1
                    ac_order[++ac_count] = ac
                }
            }
        }

        section == "ver" && /^\|/ {
            # Skip header and separator rows
            if ($0 ~ /^\|[[:space:]]*Criterion[[:space:]]*\|/ || $0 ~ /^\|[[:space:]-]+\|/) next
            n = split($0, cols, "|")
            if (n < 5) {
                printf "FAIL: %s: malformed verification row: %s\n", fname, $0 > "/dev/stderr"
                errs++
                next
            }
            cid = trim(cols[2])
            method = trim(cols[3])
            evidence = trim(cols[4])
            verdict = trim(cols[5])

            ver_seen[cid] = 1
            if (method != "automated" && method != "human") {
                printf "FAIL: %s: %s has invalid verification method '\''%s'\'' (expected automated or human)\n", fname, cid, method > "/dev/stderr"
                errs++
            }
            ev_clean = evidence
            gsub(/^`|`$/, "", ev_clean)
            if (ev_clean == "" || ev_clean == "-" || ev_clean ~ /^<.*>$/ || tolower(ev_clean) == "tbd") {
                printf "FAIL: %s: %s is missing concrete verification evidence\n", fname, cid > "/dev/stderr"
                errs++
            }
            if (verdict != "passed") {
                printf "FAIL: %s: %s verdict is '\''%s'\'' (must be passed before save)\n", fname, cid, verdict > "/dev/stderr"
                errs++
            }
        }

        END {
            if (ac_count == 0) {
                printf "FAIL: %s: no numbered AC-N criteria found under ## Acceptance criteria\n", fname > "/dev/stderr"
                errs++
            }
            if (!has_ver) {
                printf "FAIL: %s: missing ## Verification section\n", fname > "/dev/stderr"
                errs++
            }
            for (i = 1; i <= ac_count; i++) {
                cid = ac_order[i]
                if (!(cid in ver_seen)) {
                    printf "FAIL: %s: acceptance criterion %s has no row in ## Verification\n", fname, cid > "/dev/stderr"
                    errs++
                }
            }
            if (errs > 0) exit 1
        }
    ' "$file" || echo x >> "$failures_file"
}

check_plan() {
    file="$1"
    [ -f "$file" ] || { fail "plan file not found: $file"; return; }

    awk -v fname="$file" '
        function trim(s) {
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", s)
            return s
        }
        function close_batch() {
            if (batch_num == 0) return
            if (batch_tasks >= 2 && !batch_has_check) {
                printf "FAIL: %s: Batch %d ran %d parallel tasks without an Integration check\n", fname, batch_num, batch_tasks > "/dev/stderr"
                errs++
            }
            if (batch_tasks == 1 && batch_has_check) {
                printf "FAIL: %s: Batch %d has a single task and should not include a redundant Integration check\n", fname, batch_num > "/dev/stderr"
                errs++
            }
            for (i = 1; i <= cur_count; i++) {
                completed_tasks[cur_tasks[i]] = batch_num
            }
            cur_count = 0
        }

        /^### Batch [0-9]+/ {
            close_batch()
            batch_num++
            batch_tasks = 0
            batch_has_check = 0
            next
        }

        /^- Integration check:/ {
            batch_has_check = 1
            next
        }

        /^- \[[ xX]\] T[0-9]+/ {
            if (batch_num == 0) {
                batch_num = 1
                batch_tasks = 0
                batch_has_check = 0
            }
            batch_tasks++
            total_tasks++

            if (match($0, /T[0-9]+/)) {
                tid = substr($0, RSTART, RLENGTH)
            } else {
                next
            }
            cur_tasks[++cur_count] = tid

            # tier
            if (match($0, /tier: [a-z]+/)) {
                tier = substr($0, RSTART + 6, RLENGTH - 6)
                if (tier != "plan" && tier != "execute") {
                    printf "FAIL: %s: %s has invalid tier '\''%s'\''\n", fname, tid, tier > "/dev/stderr"
                    errs++
                }
            } else {
                printf "FAIL: %s: %s is missing tier field\n", fname, tid > "/dev/stderr"
                errs++
            }

            # mode
            if (match($0, /mode: [a-z]+/)) {
                mode = substr($0, RSTART + 6, RLENGTH - 6)
                if (mode != "agent" && mode != "pair" && mode != "human") {
                    printf "FAIL: %s: %s has invalid execution mode '\''%s'\'' (expected agent, pair, or human)\n", fname, tid, mode > "/dev/stderr"
                    errs++
                }
            } else {
                printf "FAIL: %s: %s is missing mode field\n", fname, tid > "/dev/stderr"
                errs++
            }

            # depends (parse across ASCII-safe split to avoid mawk multibyte bracket issues)
            has_deps = 0
            n_parts = split($0, parts, "·")
            for (p = 1; p <= n_parts; p++) {
                seg = trim(parts[p])
                if (index(seg, "depends: ") == 1) {
                    has_deps = 1
                    deps = trim(substr(seg, 10))
                    if (deps != "none") {
                        nd = split(deps, dep_arr, ",")
                        for (j = 1; j <= nd; j++) {
                            d = trim(dep_arr[j])
                            if (!(d in completed_tasks)) {
                                printf "FAIL: %s: %s depends on '\''%s'\'' which is not in an earlier batch\n", fname, tid, d > "/dev/stderr"
                                errs++
                            }
                        }
                    }
                }
            }
            if (!has_deps) {
                printf "FAIL: %s: %s is missing depends field\n", fname, tid > "/dev/stderr"
                errs++
            }
        }

        END {
            close_batch()
            if (total_tasks == 0) {
                printf "FAIL: %s: no tasks found in plan\n", fname > "/dev/stderr"
                errs++
            }
            if (errs > 0) exit 1
        }
    ' "$file" || echo x >> "$failures_file"
}

[ $# -ge 2 ] || { printf 'usage: %s <feature|plan> <file>\n' "$0" >&2; exit 2; }
mode_cmd="$1"
target_file="$2"

case "$mode_cmd" in
    feature) check_feature "$target_file" ;;
    plan) check_plan "$target_file" ;;
    *) printf 'unknown mode: %s (expected feature or plan)\n' "$mode_cmd" >&2; exit 2 ;;
esac

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    exit 1
fi
echo "pipeline check passed ($mode_cmd)"
