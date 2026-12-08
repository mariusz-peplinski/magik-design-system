# Headless Edge screenshot helper.
# Usage: pwsh scripts/shot.ps1 -Url http://127.0.0.1:4319/demo/app.html -Out docs/screenshots/app-dark.png [-Width 1440] [-Height 900]
param(
  [Parameter(Mandatory)] [string] $Url,
  [Parameter(Mandatory)] [string] $Out,
  [int] $Width = 1440,
  [int] $Height = 900,
  [int] $Wait = 4000
)
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found' }
$full = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Out))
$profile = Join-Path $env:TEMP 'magik-shot-profile'
Start-Process $edge -Wait -ArgumentList @(
  '--headless=new', '--disable-gpu', '--hide-scrollbars',
  "--user-data-dir=$profile", "--window-size=$Width,$Height",
  "--virtual-time-budget=$Wait", "--screenshot=$full", $Url
) | Out-Null
if (Test-Path $full) { "saved $Out" } else { throw "no screenshot written for $Url" }
