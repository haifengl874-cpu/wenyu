#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_dir="$repo_root/skills/bazi-analysis"
skills_root="${CODEX_HOME:-$HOME/.codex}/skills"
target="$skills_root/bazi-analysis"

if [[ ! -d "$repo_root/node_modules" ]]; then
  echo "Dependencies are missing. Run npm install in the repository first." >&2
  exit 1
fi

mkdir -p "$skills_root"

if [[ -e "$target" || -L "$target" ]]; then
  echo "Skill already exists at $target. Back it up or remove it before installing." >&2
  exit 1
fi

ln -s "$source_dir" "$target"
echo "Installed bazi-analysis -> $source_dir"
echo "Restart Codex to refresh the skill list."
