#!/bin/sh
# Validates Tailor's global skill routing, offline readability, provenance, and removal of overlapping skills.
# Usage: scripts/check-skill-routing.sh [repo-root]

set -eu

root="${1:-$(CDPATH='' cd -- "$(dirname "$0")/.." && pwd -P)}"
failures_file="$(mktemp)"
trap 'rm -f "$failures_file"' EXIT

fail() {
    printf 'FAIL: %s\n' "$*" >&2
    echo x >> "$failures_file"
}

require_file() {
    if [ ! -f "$root/$1" ]; then
        fail "missing required local skill file: $1"
    fi
}

require_routed() {
    skill_token="$1"
    if ! grep -Fq "\`$skill_token\`" "$root/core/skills.md" "$root/core/design.md"; then
        fail "skill not routed in core/skills.md or core/design.md: $skill_token"
    fi
}

require_absent() {
    removed_name="$1"
    if [ -e "$root/skills/vendor/addyosmani-agent-skills/$removed_name" ]; then
        fail "removed skill still exists in vendor tree: $removed_name"
    fi
    if grep -Fq "$removed_name" "$root/core/skills.md" "$root/core/pipeline.md"; then
        fail "removed skill still referenced in protocol: $removed_name"
    fi
}

# 1. Removed overlapping/stack-locked/token-heavy skills must be absent
for retired in \
    test-driven-development \
    accessibility-engineering \
    frontend-ui-engineering \
    security-and-hardening \
    using-agent-skills \
    context-engineering \
    doubt-driven-development; do
    require_absent "$retired"
done

# 2. Every own skill is pure Markdown, routed, and records backing references + verification date
for own_dir in "$root"/skills/own/*; do
    [ -d "$own_dir" ] || continue
    own_name="$(basename "$own_dir")"
    own_md="$own_dir/SKILL.md"
    require_file "skills/own/$own_name/SKILL.md"
    require_routed "$own_name"
    grep -q '^## References$' "$own_md" || fail "skills/own/$own_name/SKILL.md: missing '## References'"
    grep -qE 'Verified: [0-9]{4}-[0-9]{2}-[0-9]{2}' "$own_md" || fail "skills/own/$own_name/SKILL.md: missing 'Verified: YYYY-MM-DD'"
    non_md="$(find "$own_dir" -type f ! -name '*.md')"
    [ -z "$non_md" ] || fail "skills/own/$own_name: non-Markdown file found: $non_md"
done

# 3. Every vendored skill folder is routed (no unintended orphans)
for vendor_group in "$root"/skills/vendor/*; do
    [ -d "$vendor_group" ] || continue
    group_name="$(basename "$vendor_group")"
    for entry in "$vendor_group"/*; do
        [ -d "$entry" ] || continue
        entry_name="$(basename "$entry")"
        if [ "$group_name" = "chrome-modern-web-guidance" ] && [ "$entry_name" = "guides" ]; then
            continue
        fi
        require_routed "$entry_name"
    done
done

# 4. Scenario 1: Web UI task (offline, one primary skill per topic, zero npx)
for web_file in \
    skills/own/modern-web-guidance/SKILL.md \
    skills/vendor/chrome-modern-web-guidance/LICENSE \
    skills/vendor/chrome-modern-web-guidance/SOURCE.md \
    skills/vendor/chrome-modern-web-guidance/guides/html.md \
    skills/vendor/chrome-modern-web-guidance/guides/css.md \
    skills/vendor/chrome-modern-web-guidance/guides/css-layout.md \
    skills/vendor/chrome-modern-web-guidance/guides/responsive-design.md \
    skills/vendor/chrome-modern-web-guidance/guides/forms.md \
    skills/vendor/chrome-modern-web-guidance/guides/js.md \
    skills/vendor/chrome-modern-web-guidance/guides/dialog.md \
    skills/vendor/addyosmani-web-quality/accessibility/SKILL.md \
    skills/vendor/addyosmani-web-quality/core-web-vitals/SKILL.md \
    skills/vendor/anthropics-skills/frontend-design/SKILL.md \
    skills/vendor/vercel-web-design/web-design-guidelines/SKILL.md \
    skills/vendor/emilkowalski-skills/emil-design-eng/SKILL.md \
    skills/own/testing-strategy/SKILL.md; do
    require_file "$web_file"
done
grep -Fq 'Strictly offline' "$root/skills/own/modern-web-guidance/SKILL.md" \
    || fail "modern-web-guidance: must state strictly offline policy (no npx)"
grep -qE 'Baseline.*20[0-9]{2}-[0-9]{2}-[0-9]{2}' "$root/skills/own/modern-web-guidance/SKILL.md" \
    || fail "modern-web-guidance: missing dated browser baseline"

# 5. Scenario 2: Dependency / CVE finding (pure Markdown triage, zero new runtime deps)
for sec_file in \
    skills/vendor/trailofbits/vulnerability-triage-brocards/SKILL.md \
    skills/vendor/trailofbits/vulnerability-triage-brocards/references/brocards-detail.md \
    skills/vendor/trailofbits/supply-chain-risk-auditor/SKILL.md \
    skills/own/owasp-secure-coding/SKILL.md \
    skills/own/owasp-secure-coding/references/core.md \
    skills/own/owasp-secure-coding/references/runtime-boundaries.md; do
    require_file "$sec_file"
done
triage_non_md="$(find "$root/skills/vendor/trailofbits/vulnerability-triage-brocards" -type f ! -name '*.md')"
[ -z "$triage_non_md" ] || fail "vulnerability-triage-brocards must be pure Markdown, found: $triage_non_md"

# 6. Scenario 3: Code review (offline, ASVS 5.0 + separate runtime-boundaries + testing-strategy)
for rev_file in \
    skills/vendor/addyosmani-agent-skills/code-review-and-quality/SKILL.md \
    skills/vendor/addyosmani-agent-skills/code-simplification/SKILL.md \
    skills/vendor/trailofbits/differential-review/SKILL.md \
    skills/vendor/trailofbits/sharp-edges/SKILL.md \
    skills/vendor/trailofbits/insecure-defaults/fail-open-security.md \
    skills/own/testing-strategy/SKILL.md \
    skills/own/cli-and-scripts/SKILL.md \
    skills/own/data-modeling-and-migrations/SKILL.md \
    skills/own/resilience-and-integrations/SKILL.md; do
    require_file "$rev_file"
done
grep -Fq 'ASVS) 5.0' "$root/skills/own/owasp-secure-coding/references/core.md" \
    || fail "owasp-secure-coding/references/core.md must reflect ASVS 5.0"
grep -Fq 'WCAG2ICT' "$root/skills/own/platform-accessibility/SKILL.md" \
    || fail "platform-accessibility must reference W3C WCAG2ICT"

# 7. Scenario 4: Release workflow
for rel_file in \
    skills/vendor/addyosmani-agent-skills/git-workflow-and-versioning/SKILL.md \
    skills/vendor/addyosmani-agent-skills/ci-cd-and-automation/SKILL.md \
    skills/vendor/addyosmani-agent-skills/shipping-and-launch/SKILL.md \
    skills/vendor/addyosmani-agent-skills/deprecation-and-migration/SKILL.md \
    skills/vendor/trailofbits/open-sourcing/SKILL.md; do
    require_file "$rel_file"
done

# 8. Optional MCP-gated skill retained cleanly
require_file "skills/vendor/addyosmani-agent-skills/browser-testing-with-devtools/SKILL.md"
grep -Fq 'browser-testing-with-devtools' "$root/core/skills.md" \
    || fail "core/skills.md must document optional MCP-gated browser-testing-with-devtools"

failures="$(wc -l < "$failures_file" | tr -d ' ')"
if [ "$failures" -gt 0 ]; then
    printf '%s routing check(s) failed.\n' "$failures" >&2
    exit 1
fi
echo "skill routing passed"
