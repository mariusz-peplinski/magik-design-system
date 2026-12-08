# Headless Edge screenshot helper.
# Usage: pwsh scripts/shot.ps1 -Url http://127.0.0.1:4319/demo/app.html -Out docs/screenshots/app-dark.png [-Width 1440] [-Height 900]
# Edge cannot make a window narrower than about 500px, so below that (or with -Cdp / -Mobile) the
# shot goes through scripts/shot.mjs, which sets the viewport over the DevTools protocol and gives a
# true 390px page. That needs Node 22+. -Mobile also emulates a phone (touch, hover: none), -Scale 2
# a sharp one.
#        pwsh scripts/shot.ps1 -Url http://127.0.0.1:4319/demo/app.html -Out docs/screenshots/app-mobile.png -Width 390 -Height 844 -Mobile
param(
  [Parameter(Mandatory)] [string] $Url,
  [Parameter(Mandatory)] [string] $Out,
  [int] $Width = 1440,
  [int] $Height = 900,
  [int] $Wait = 4000,
  [switch] $Cdp,
  [switch] $Mobile,
  [double] $Scale = 1
)
if ($Cdp -or $Mobile -or $Width -lt 500 -or $Scale -ne 1) {
  $script = Join-Path $PSScriptRoot 'shot.mjs'
  $a = @($script, '--url', $Url, '--out', $Out, '--width', $Width, '--height', $Height, '--wait', [Math]::Min($Wait, 4000), '--scale', $Scale)
  if ($Mobile) { $a += '--mobile' }
  & node @a
  if ($LASTEXITCODE -ne 0) { throw "no screenshot written for $Url" }
  return
}
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found' }
$full = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Out)) }
$profile = Join-Path $env:TEMP 'magik-shot-profile'
Start-Process $edge -Wait -ArgumentList @(
  '--headless=new', '--disable-gpu', '--hide-scrollbars',
  "--user-data-dir=$profile", "--window-size=$Width,$Height",
  "--virtual-time-budget=$Wait", "--screenshot=$full", $Url
) | Out-Null
if (Test-Path $full) { "saved $Out" } else { throw "no screenshot written for $Url" }
