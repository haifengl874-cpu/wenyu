param(
  [switch]$Force
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$source = Join-Path $repoRoot "skills\bazi-analysis"
$skillsRoot = Join-Path $HOME ".codex\skills"
$target = Join-Path $skillsRoot "bazi-analysis"

if (-not (Test-Path -LiteralPath (Join-Path $repoRoot "package.json"))) {
  throw "Repository root could not be resolved."
}

if (-not (Test-Path -LiteralPath (Join-Path $repoRoot "node_modules"))) {
  throw "Dependencies are missing. Run npm install in the repository first."
}

New-Item -ItemType Directory -Path $skillsRoot -Force | Out-Null

if (Test-Path -LiteralPath $target) {
  if (-not $Force) {
    throw "Skill already exists at $target. Back it up, or rerun with -Force to replace the link."
  }
  $item = Get-Item -LiteralPath $target -Force
  if (-not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw "Existing target is a real directory. Remove or back it up manually; the installer will not delete it."
  }
  Remove-Item -LiteralPath $target
}

New-Item -ItemType Junction -Path $target -Target $source | Out-Null
Write-Host "Installed bazi-analysis -> $source"
Write-Host "Restart Codex to refresh the skill list."
