$ErrorActionPreference = "Stop"
$project = $env:BAZI_PROJECT_ROOT

if (-not $project) {
  $bundledRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
  $bundledRunner = Join-Path $bundledRoot "node_modules\tsx\dist\cli.mjs"
  $bundledScript = Join-Path $bundledRoot "scripts\bazi-skill-cli.ts"
  if ((Test-Path -LiteralPath $bundledRunner) -and (Test-Path -LiteralPath $bundledScript)) {
    $project = $bundledRoot.Path
  }
}

if (-not $project) {
  $cursor = Get-Item -LiteralPath (Get-Location).Path
  while ($cursor) {
    $candidateRunner = Join-Path $cursor.FullName "node_modules\tsx\dist\cli.mjs"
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

$runner = Join-Path $project "node_modules\tsx\dist\cli.mjs"
$script = Join-Path $project "scripts\bazi-skill-cli.ts"

if (-not (Test-Path -LiteralPath $runner)) {
  throw "Bazi runtime not found in the configured project."
}

$node = (Get-Command node -ErrorAction Stop).Source
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$pipelineInput = @($input)
if ($pipelineInput.Count -gt 0) {
  ($pipelineInput -join [Environment]::NewLine) | & $node $runner $script @args
} else {
  & $node $runner $script @args
}
exit $LASTEXITCODE
