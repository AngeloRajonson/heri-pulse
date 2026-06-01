param(
  [Parameter(Mandatory = $true)] [string]$Tenant,
  [Parameter(Mandatory = $true)] [string]$Site,
  [Parameter(Mandatory = $true)] [string]$AppId,
  [string]$ApiUrl = "https://api.heri.mg/api/v1",
  [string]$BasePath,
  [string]$PackagePath = "C:\Users\angelo\Documents\HERi-Pulse\sharepoint\heri-pulse-sharepoint.zip"
)

$ErrorActionPreference = "Stop"

if (-not $BasePath) {
  $BasePath = "sites/$Site/SiteAssets/heri-pulse"
}

$repo = "C:\Users\angelo\Documents\HERi-Pulse"
$buildScript = Join-Path $repo "scripts\build-sharepoint.ps1"
$extractDir = Join-Path $repo "sharepoint\upload-heri-pulse"

if (-not (Test-Path $buildScript)) {
  throw "Missing build script: $buildScript"
}

# 1) Build static package
powershell -ExecutionPolicy Bypass -File $buildScript -ApiUrl $ApiUrl -BasePath $BasePath -OutputZip "sharepoint/heri-pulse-sharepoint.zip"

if (-not (Test-Path $PackagePath)) {
  throw "Package not found: $PackagePath"
}

# 2) Ensure CLI exists
if (-not (Get-Command m365 -ErrorAction SilentlyContinue)) {
  npm.cmd install -g @pnp/cli-microsoft365
}

# 3) Setup and login
m365 setup --appId $AppId --acceptEula | Out-Null
m365 login --authType browser --appId $AppId
$status = m365 status --output json | ConvertFrom-Json
if (-not $status.connectedAs) {
  throw "Microsoft 365 login failed. Please complete browser sign-in and re-run."
}

# 4) Ensure folder exists
$webUrl = "https://$Tenant.sharepoint.com/sites/$Site"
$folder = "SiteAssets/heri-pulse"
m365 spo folder add --webUrl $webUrl --parentFolderUrl "SiteAssets" --name "heri-pulse" | Out-Null

# 5) Extract zip
if (Test-Path $extractDir) { Remove-Item $extractDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $extractDir | Out-Null
Expand-Archive -Path $PackagePath -DestinationPath $extractDir -Force

# 6) Upload all files recursively
$files = Get-ChildItem -Path $extractDir -Recurse -File
foreach ($file in $files) {
  $relative = $file.FullName.Substring($extractDir.Length + 1).Replace('\\','/')
  $folderPath = Split-Path $relative -Parent
  $targetFolder = if ([string]::IsNullOrWhiteSpace($folderPath)) { $folder } else { "$folder/$folderPath" }

  if (-not [string]::IsNullOrWhiteSpace($folderPath)) {
    $segments = $folderPath.Split('/')
    $current = $folder
    foreach ($seg in $segments) {
      m365 spo folder add --webUrl $webUrl --parentFolderUrl $current --name $seg | Out-Null
      $current = "$current/$seg"
    }
  }

  m365 spo file add --webUrl $webUrl --folder "$targetFolder" --path $file.FullName --overwrite | Out-Null
}

Write-Host "Published successfully."
Write-Host "Open: https://$Tenant.sharepoint.com/sites/$Site/SiteAssets/heri-pulse/en/"
