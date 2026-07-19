#!/usr/bin/env bash
set -euo pipefail

project="${BAZI_PROJECT_ROOT:-}"
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ -z "$project" ]]; then
  bundled_root="$(cd "$script_dir/../../.." && pwd)"
  if [[ -f "$bundled_root/scripts/bazi-skill-cli.ts" && -x "$bundled_root/node_modules/.bin/tsx" ]]; then
    project="$bundled_root"
  fi
fi

if [[ -z "$project" ]]; then
  cursor="$PWD"
  while [[ "$cursor" != "/" ]]; do
    if [[ -f "$cursor/scripts/bazi-skill-cli.ts" && -x "$cursor/node_modules/.bin/tsx" ]]; then
      project="$cursor"
      break
    fi
    cursor="$(dirname "$cursor")"
  done
fi

if [[ -z "$project" ]]; then
  echo "Bazi project not found. Run from the repository or set BAZI_PROJECT_ROOT." >&2
  exit 1
fi

exec "$project/node_modules/.bin/tsx" "$project/scripts/bazi-skill-cli.ts" "$@"
