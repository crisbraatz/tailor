#!/bin/sh
# Sessions pinned before the Node catalog migration still call this path.
set -eu
root="$(CDPATH='' cd -- "$(dirname "$0")/.." && pwd -P)"
exec node "$root/core/skill-catalog.mjs" "$@"
