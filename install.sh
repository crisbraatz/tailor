#!/bin/sh
# tailor installer for Linux and macOS.
# Usage: curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh
#
# What it does, in order:
#   1. Checks git and Node.js LTS (asks before installing or updating them; stops if you say no).
#   2. Downloads the latest tailor release into ~/.tailor/app.
#   3. Runs `tailor install`, which adds tailor to your PATH and links it into your AI tools.
# It sends nothing anywhere and never touches your projects.

set -eu

TAILOR_HOME="${TAILOR_HOME:-$HOME/.tailor}"
TAILOR_REPO="${TAILOR_REPO:-https://github.com/crisbraatz/tailor.git}"

say() { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

confirm() {
    question="$1"
    if [ "${TAILOR_ASSUME_YES:-}" = "1" ]; then
        return 0
    fi
    if [ "${TAILOR_ASSUME_NO:-}" = "1" ]; then
        return 1
    fi
    if ! { : < /dev/tty; } 2> /dev/null; then
        warn "no terminal available to ask: $question"
        return 1
    fi
    printf '%s [y/N] ' "$question" > /dev/tty
    read -r answer < /dev/tty || answer=""
    case "$answer" in
        y | Y | yes | YES | Yes) return 0 ;;
        *) return 1 ;;
    esac
}

# Succeeds when version $1 >= version $2 (numeric dotted versions).
version_ge() {
    awk -v a="$1" -v b="$2" 'BEGIN {
        na = split(a, x, "."); nb = split(b, y, ".");
        n = (na > nb) ? na : nb;
        for (i = 1; i <= n; i++) {
            xi = (i <= na) ? x[i] + 0 : 0; yi = (i <= nb) ? y[i] + 0 : 0;
            if (xi > yi) exit 0;
            if (xi < yi) exit 1;
        }
        exit 0;
    }'
}

retry_twice() {
    if "$@"; then
        return 0
    fi
    warn "first attempt failed, retrying once: $*"
    "$@"
}

latest_semver() {
    sed -e 's#^.*refs/tags/##' \
        | grep -E '^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$' \
        | sed -e 's/^v//' \
        | sort -t. -k1,1n -k2,2n -k3,3n \
        | tail -n 1
}

# BEGIN git-check (keep identical in install.sh)
git_installed_version() {
    git --version 2> /dev/null | awk '{print $3}' | sed -e 's/[^0-9.].*$//' -e 's/\.$//'
}

git_official_version() {
    git ls-remote --tags --refs https://github.com/git/git 'v*' 2> /dev/null | latest_semver
}

git_packaged_version() {
    case "$(uname -s)" in
        Darwin)
            if command -v brew > /dev/null 2>&1; then
                brew info git 2> /dev/null | sed -n 's/^==> git: stable \([0-9.]*\).*/\1/p' | head -n 1
            fi
            ;;
        Linux)
            if command -v apt-cache > /dev/null 2>&1; then
                apt-cache policy git 2> /dev/null | sed -n 's/^ *Candidate: *\([0-9]*:\)\{0,1\}\([0-9.]*\).*/\2/p' | head -n 1
            elif command -v dnf > /dev/null 2>&1; then
                dnf repoquery --latest-limit 1 --qf '%{version}' git 2> /dev/null | tail -n 1
            elif command -v pacman > /dev/null 2>&1; then
                pacman -Si git 2> /dev/null | sed -n 's/^Version *: *\([0-9.]*\).*/\1/p' | head -n 1
            elif command -v zypper > /dev/null 2>&1; then
                zypper --non-interactive info git 2> /dev/null | sed -n 's/^Version *: *\([0-9.]*\).*/\1/p' | head -n 1
            fi
            ;;
    esac
}

git_install_command() {
    case "$(uname -s)" in
        Darwin)
            if command -v brew > /dev/null 2>&1; then
                echo "brew install git"
            else
                echo "xcode-select --install"
            fi
            ;;
        Linux)
            if command -v apt-get > /dev/null 2>&1; then
                echo "sudo apt-get update && sudo apt-get install -y git"
            elif command -v dnf > /dev/null 2>&1; then
                echo "sudo dnf install -y git"
            elif command -v pacman > /dev/null 2>&1; then
                echo "sudo pacman -S --noconfirm git"
            elif command -v zypper > /dev/null 2>&1; then
                echo "sudo zypper --non-interactive install git"
            fi
            ;;
    esac
}

# macOS: a current Homebrew git hidden behind an older git earlier in PATH (usually Apple's).
git_shadowed_homebrew() {
    [ "$(uname -s)" = Darwin ] || return 1
    command -v brew > /dev/null 2>&1 || return 1
    candidate="$(brew --prefix 2> /dev/null)/bin/git"
    [ -x "$candidate" ] || return 1
    [ "$(command -v git)" != "$candidate" ] || return 1
    echo "$candidate"
}

ensure_git() {
    install_cmd="$(git_install_command)"
    if ! command -v git > /dev/null 2>&1; then
        say "git is required and is not installed."
        [ -n "$install_cmd" ] || die "no supported package manager found; install git manually and run again."
        say "tailor would run: $install_cmd"
        case "$install_cmd" in
            sudo*) say "This needs administrator rights: your system will ask for your password." ;;
        esac
        confirm "Install git now?" || die "git was not installed; nothing was changed."
        sh -c "$install_cmd" || die "git installation failed."
        command -v git > /dev/null 2>&1 || die "git is still not available; open a new terminal and run again."
        return 0
    fi
    installed="$(git_installed_version)"
    packaged="$(git_packaged_version || true)"
    if [ -n "$packaged" ] && ! version_ge "$installed" "$packaged" && homebrew_git="$(git_shadowed_homebrew)" \
        && version_ge "$("$homebrew_git" --version | awk '{print $3}')" "$packaged"; then
        warn "git $packaged is installed by Homebrew, but this terminal finds an older git ($installed) first."
        say "To use the newer git, add this line to ~/.zprofile and open a new terminal:"
        say "    eval \"\$($(brew --prefix)/bin/brew shellenv)\""
        installed="$packaged"
    elif [ -n "$packaged" ] && ! version_ge "$installed" "$packaged"; then
        say "git $installed is installed; $packaged is available."
        say "tailor would run: $install_cmd"
        case "$install_cmd" in
            sudo*) say "This needs administrator rights: your system will ask for your password." ;;
        esac
        confirm "Update git now?" || die "git was not updated; nothing was changed."
        sh -c "$install_cmd" || die "git update failed."
        installed="$(git_installed_version)"
    fi
    official="$(git_official_version || true)"
    if [ -n "$official" ] && ! version_ge "$installed" "$official"; then
        warn "git $installed is the newest your system offers, but the official latest is $official."
    fi
}
# END git-check

# BEGIN node-check (keep identical in install.sh)
node_installed_version() {
    node -v 2> /dev/null | sed -e 's/^v//' -e 's/[^0-9.].*$//' -e 's/\.$//'
}

node_install_command() {
    case "$(uname -s)" in
        Darwin)
            if command -v brew > /dev/null 2>&1; then
                echo "brew install node@26"
            fi
            ;;
        Linux)
            if command -v apt-get > /dev/null 2>&1; then
                echo "sudo apt-get update && sudo apt-get install -y nodejs npm"
            elif command -v dnf > /dev/null 2>&1; then
                echo "sudo dnf install -y nodejs npm"
            elif command -v pacman > /dev/null 2>&1; then
                echo "sudo pacman -S --noconfirm nodejs npm"
            elif command -v zypper > /dev/null 2>&1; then
                echo "sudo zypper --non-interactive install nodejs npm"
            fi
            ;;
    esac
}

node_runtime_ok() {
    runtime="$(node -p 'process.release.lts && process.versions.node' 2>/dev/null)" || return 1
    printf '%s\n' "$runtime" | grep -Eq '^26\.[0-9]+\.[0-9]+$' && version_ge "$runtime" 26.15.1 || return 1
    for tool in npm npx; do
        actual="$("$tool" --version 2>/dev/null)" || return 1
        printf '%s\n' "$actual" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' && version_ge "$actual" 11.21.3 || return 1
    done
}

assert_runtime() {
    if [ "${TAILOR_SKIP_GIT_CHECK:-}" != 1 ]; then
        version_ge "$(git_installed_version)" 2.56.1 || die "Git 2.56.1 or newer must be first on PATH."
    fi
    if [ "${TAILOR_SKIP_NODE_CHECK:-}" != 1 ]; then
        node_runtime_ok || die "Use Node.js 26 LTS (26.15.1 or newer in 26.x) with npm and npx 11.21.3 or newer."
    fi
}

ensure_node_lts() {
    [ "${TAILOR_SKIP_NODE_CHECK:-}" = 1 ] && return 0
    node_runtime_ok && return 0
    node_ver="$(node_installed_version || true)"
    say "Node.js $node_ver is installed or unavailable. Node.js 26 LTS (26.15.1 or newer in 26.x) with npm and npx 11.21.3 or newer is required."
    install_cmd="$(node_install_command)"
    [ -n "$install_cmd" ] || die "Install Node.js 26 LTS manually and run again."
    say "tailor would run: $install_cmd"
    confirm "Install or update Node.js LTS now?" || die "Node.js LTS was not installed; nothing was changed."
    sh -c "$install_cmd" || die "Node.js installation failed."
    node_runtime_ok || die "Activate Node.js 26 LTS (26.15.1+) with npm and npx 11.21.3+ on PATH and retry."
}
# END node-check

# Download one release tag without a full clone (a shallow clone of an annotated tag prints a warning).
fetch_release() {
    rm -rf "$1"
    git init --quiet "$1" \
        && git -C "$1" fetch --quiet --depth 1 "$TAILOR_REPO" tag "$2" \
        && git -C "$1" -c advice.detachedHead=false checkout --quiet "$2"
}

main() {
    say "Installing tailor into $TAILOR_HOME"
    ensure_git
    ensure_node_lts
    assert_runtime
    cli="$TAILOR_HOME/app/bin/tailor"
    if [ ! -x "$cli" ] && [ -x "$TAILOR_HOME/app.old/bin/tailor" ]; then
        cli="$TAILOR_HOME/app.old/bin/tailor"
    fi
    if [ -x "$cli" ] && [ -f "$(dirname "$cli")/../core/start.md" ] && [ -z "${TAILOR_SOURCE:-}" ]; then
        exec "$cli" install
    fi
    mkdir -p "$TAILOR_HOME"
    staging="$TAILOR_HOME/app.new"
    backup="$TAILOR_HOME/app.old"
    rm -rf "$staging"
    if [ -n "${TAILOR_SOURCE:-}" ]; then
        warn "TAILOR_SOURCE is set: installing an UNVERIFIED development copy from $TAILOR_SOURCE."
        git clone --quiet --depth 1 "$TAILOR_SOURCE" "$staging" || die "could not copy $TAILOR_SOURCE."
        touch "$staging/.tailor-development"
    else
        refs="$(retry_twice git ls-remote --tags --refs "$TAILOR_REPO" 'published-v*')" \
            || die "could not reach $TAILOR_REPO; check your connection or proxy (HTTPS_PROXY)."
        version="$(printf '%s\n' "$refs" | sed 's|refs/tags/published-v|refs/tags/v|' | latest_semver)"
        [ -n "$version" ] || die "no tailor release is published yet."
        tag="v$version"
        retry_twice fetch_release "$staging" "$tag" \
            || die "download failed; nothing was installed."
        head="$(git -C "$staging" rev-parse HEAD)"
        printf '%s\n' "$refs" | grep -Fxq "$(printf '%s\trefs/tags/published-%s' "$head" "$tag")" || die "publication mismatch for $tag"
        if [ ! -x "$staging/bin/tailor" ] || [ ! -f "$staging/core/start.md" ]; then
            rm -rf "$staging"
            die "release $tag is incomplete; nothing was installed."
        fi
    fi
    if [ -e "$TAILOR_HOME/app" ]; then
        rm -rf "$backup"
        mv "$TAILOR_HOME/app" "$backup" || die "could not back up the existing installation."
        if ! mv "$staging" "$TAILOR_HOME/app" || ! TAILOR_PREFLIGHT_DONE=1 "$TAILOR_HOME/app/bin/tailor" install; then
            rm -rf "$TAILOR_HOME/app"
            mv "$backup" "$TAILOR_HOME/app" 2>/dev/null || true
            die "upgrade failed; restored the previous installation."
        fi
        rm -rf "$backup"
        return 0
    fi
    mv "$staging" "$TAILOR_HOME/app"
    TAILOR_PREFLIGHT_DONE=1 exec "$TAILOR_HOME/app/bin/tailor" install
}

main "$@"
