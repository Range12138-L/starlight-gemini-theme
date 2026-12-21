$ErrorActionPreference = 'Stop'
$PluginId = 'starlight-gemini-theme'
$TargetDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\$PluginId"
$LockFile = Join-Path $env:APPDATA 'Antigravity\.starlight-gemini-watcher.lock.json'

Write-Host ''
Write-Host 'Uninstalling Starlight Gemini Light (星穹晨雾)...' -ForegroundColor Cyan

# Cleanly remove injected DOM runtime if active
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$injectJs = Join-Path $TargetDir 'runtime\inject.js'
if ($nodeCmd -and (Test-Path $injectJs)) {
  try {
    & $nodeCmd.Source $injectJs --remove | Out-Host
  } catch {}
}

# Stop detached watcher if running
if (Test-Path $LockFile) {
  try {
    $lock = Get-Content $LockFile -Raw | ConvertFrom-Json
    if ($lock.pid) {
      Stop-Process -Id ([int]$lock.pid) -Force -ErrorAction SilentlyContinue
    }
  } catch {}
  Remove-Item -Force $LockFile -ErrorAction SilentlyContinue
}

if (Test-Path $TargetDir) {
  Remove-Item -Recurse -Force $TargetDir
  Write-Host "[OK] Removed $TargetDir" -ForegroundColor Green
} else {
  Write-Host "[INFO] Plugin directory not found: $TargetDir" -ForegroundColor Gray
}

Write-Host 'Done! Switch back to Default theme under Settings -> Appearance -> Preset if needed.' -ForegroundColor Cyan
