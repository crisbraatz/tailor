#!/usr/bin/env bats
# Representative brand approval and asset verification fixtures (core/design.md).

setup() {
    REPO="$(CDPATH='' cd -- "$BATS_TEST_DIRNAME/.." && pwd -P)"
    WORK="$(mktemp -d)"
}

teardown() {
    rm -rf "$WORK"
}

@test "Tailor-created brand with mixed variants (two-theme logo + single icon + Open Graph) passes" {
    proj="$WORK/mixed-brand"
    mkdir -p "$proj/.tailor" "$proj/brand"

    printf '<svg viewBox="0 0 120 32"></svg>\n' > "$proj/brand/acme-logo-light.svg"
    printf '<svg viewBox="0 0 120 32"></svg>\n' > "$proj/brand/acme-logo-dark.svg"
    printf '<svg viewBox="0 0 32 32"></svg>\n' > "$proj/brand/acme-icon.svg"
    printf 'PNG' > "$proj/brand/acme.png"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "brand": {
    "slug": "acme",
    "source": "tailor",
    "themeModes": "light-dark",
    "logo": { "single": null, "light": "brand/acme-logo-light.svg", "dark": "brand/acme-logo-dark.svg" },
    "icon": { "single": "brand/acme-icon.svg", "light": null, "dark": null },
    "openGraph": "brand/acme.png"
  }
}
EOF

    cat > "$proj/README.md" << 'EOF'
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/acme-logo-dark.svg">
  <img src="brand/acme-logo-light.svg" alt="Acme" width="320">
</picture>
EOF

    run sh "$REPO/scripts/check-brand.sh" "$proj"
    [ "$status" -eq 0 ]
}

@test "single-theme corporate existing brand without variants passes and records single theme mode" {
    proj="$WORK/single-brand"
    mkdir -p "$proj/.tailor" "$proj/brand"

    printf 'PNG' > "$proj/brand/nova-logo.png"
    printf 'PNG' > "$proj/brand/nova-icon.png"
    printf 'PNG' > "$proj/brand/nova.png"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "brand": {
    "slug": "nova",
    "source": "existing",
    "themeModes": "single",
    "logo": { "single": "brand/nova-logo.png", "light": null, "dark": null },
    "icon": { "single": "brand/nova-icon.png", "light": null, "dark": null },
    "openGraph": "brand/nova.png"
  }
}
EOF

    cat > "$proj/README.md" << 'EOF'
<img src="brand/nova-logo.png" alt="Nova" width="320">
EOF

    run sh "$REPO/scripts/check-brand.sh" "$proj"
    [ "$status" -eq 0 ]
}

@test "adopted brownfield project preserves existing non-standard asset paths until feature migration" {
    proj="$WORK/brownfield"
    mkdir -p "$proj/.tailor" "$proj/public/images"

    printf 'PNG' > "$proj/public/images/company-logo.png"
    printf 'PNG' > "$proj/public/images/app-icon.png"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "initializedBy": "tailor-adopt-project",
  "brand": {
    "slug": "legacy-app",
    "source": "existing",
    "themeModes": "single",
    "logo": { "single": "public/images/company-logo.png", "light": null, "dark": null },
    "icon": { "single": "public/images/app-icon.png", "light": null, "dark": null },
    "openGraph": null
  }
}
EOF

    run sh "$REPO/scripts/check-brand.sh" --allow-unmigrated "$proj"
    [ "$status" -eq 0 ]
}

@test "interrupted brand approval checkpoint resumes with 3 simple logo images and zero HTML" {
    proj="$WORK/interrupted"
    mkdir -p "$proj/.tailor/session/brand-options"

    printf '<svg viewBox="0 0 120 32"></svg>\n' > "$proj/.tailor/session/brand-options/option-1.svg"
    printf '<svg viewBox="0 0 120 32"></svg>\n' > "$proj/.tailor/session/brand-options/option-2.svg"
    printf '<svg viewBox="0 0 120 32"></svg>\n' > "$proj/.tailor/session/brand-options/option-3.svg"

    cat > "$proj/.tailor/session/checkpoint.json" << 'EOF'
{
  "command": "tailor-new-project",
  "step": "interview",
  "detail": "awaiting brand logo concept approval",
  "next": "confirm one of the 3 logo options",
  "brandApproval": {
    "phase": "concept",
    "approved": false,
    "assets": [
      ".tailor/session/brand-options/option-1.svg",
      ".tailor/session/brand-options/option-2.svg",
      ".tailor/session/brand-options/option-3.svg"
    ]
  }
}
EOF

    run sh "$REPO/scripts/check-brand.sh" "$proj"
    [ "$status" -eq 0 ]
}

@test "check-brand rejects HTML previews, missing Open Graph image, clutter/subfolders in brand/, and missing logo" {
    proj="$WORK/bad-brand"
    mkdir -p "$proj/.tailor/session" "$proj/brand/raw"

    printf '<html>preview</html>\n' > "$proj/.tailor/session/brand-preview.html"
    printf 'notes\n' > "$proj/brand/raw/notes.txt"
    printf '<svg></svg>\n' > "$proj/brand/acme-icon.svg"

    cat > "$proj/.tailor/state.json" << 'EOF'
{
  "schemaVersion": 1,
  "initialized": true,
  "brand": {
    "slug": "acme",
    "source": "tailor",
    "themeModes": "light-dark",
    "logo": { "single": null, "light": null, "dark": null },
    "icon": { "single": "brand/acme-icon.svg", "light": null, "dark": null },
    "openGraph": null
  }
}
EOF

    run sh "$REPO/scripts/check-brand.sh" "$proj"
    [ "$status" -eq 1 ]
    [[ "$output" == *"forbidden HTML brand preview"* ]]
    [[ "$output" == *"logo.single"* ]]
    [[ "$output" == *"openGraph 'brand/acme.png'"* ]]
    [[ "$output" == *"subdirectories"* ]]
}
