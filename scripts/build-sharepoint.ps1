param(
  [string]$ApiUrl = "https://api.heri.mg/api/v1",
  [string]$BasePath = "sites/heri/SiteAssets/heri-pulse",
  [string]$OutputZip = "sharepoint/heri-pulse-sharepoint.zip"
)

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$frontendDir = Join-Path $repoRoot "apps/frontend"
$sharepointDir = Join-Path $repoRoot "sharepoint"
$outDir = Join-Path $frontendDir "out"
$zipPath = Join-Path $repoRoot $OutputZip

New-Item -ItemType Directory -Force -Path $sharepointDir | Out-Null

Push-Location $frontendDir
try {
  $env:NEXT_PUBLIC_API_URL = $ApiUrl
  $env:NEXT_PUBLIC_BASE_PATH = $BasePath
  $env:SHAREPOINT_STATIC = "true"

  npm.cmd run build

  if (!(Test-Path $outDir)) {
    throw "Build statique introuvable: $outDir"
  }

  if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
  }

  $zipFolder = Split-Path $zipPath -Parent
  New-Item -ItemType Directory -Force -Path $zipFolder | Out-Null

  Compress-Archive -Path (Join-Path $outDir "*") -DestinationPath $zipPath -Force
}
finally {
  Pop-Location
}

Write-Host "SharePoint package generated: $zipPath"
