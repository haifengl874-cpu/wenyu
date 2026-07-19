$ErrorActionPreference = "Stop"
$project = $env:BAZI_PROJECT_ROOT

if (-not $project) {
  $bundledRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
  $bundledRunner = Join-Path $bundledRoot "node_modules\.bin\tsx.cmd"
  $bundledScript = Join-Path $bundledRoot "scripts\bazi-skill-cli.ts"
  if ((Test-Path -LiteralPath $bundledRunner) -and (Test-Path -LiteralPath $bundledScript)) {
    $project = $bundledRoot.Path
  }
}

if (-not $project) {
  $cursor = Get-Item -LiteralPath (Get-Location).Path
  while ($cursor) {
    $candidateRunner = Join-Path $cursor.FullName "node_modules\.bin\tsx.cmd"
    $candidateScript = Join-Path $cursor.FullName "scripts\bazi-skill-cli.ts"
    if ((Test-Path -LiteralPath $candidateRunner) -and (Test-Path -LiteralPath $candidateScript)) {
      $project = $cursor.FullName
      break
    }
    $cursor = $cursor.Parent
  }
}

if (-not $project) {
  throw "Bazi project not found. Run from the project directory or set BAZI_PROJECT_ROOT."
}

$runner = Join-Path $project "node_modules\.bin\tsx.cmd"
$script = Join-Path $project "scripts\bazi-skill-cli.ts"

if (-not (Test-Path -LiteralPath $runner)) {
  throw "Bazi runtime not found in the configured project."
}

& $runner $script @args
exit $LASTEXITCODE
