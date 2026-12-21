param(
  [switch]$NoInject
)

$ErrorActionPreference = 'Stop'
$PluginId = 'starlight-gemini-theme'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$TargetDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\$PluginId"

Write-Host ''
Write-Host '============================================================' -ForegroundColor Cyan
Write-Host '  Starlight Gemini Light (星穹晨雾) - Antigravity Plugin Installer' -ForegroundColor Cyan
Write-Host '============================================================' -ForegroundColor Cyan
Write-Host "Source : $RepoRoot"
Write-Host "Target : $TargetDir"
Write-Host ''

New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

# Copy required plugin files & directories cleanly (skipping .git, docs, scratch, etc.)
$FilesToCopy = @('plugin.json', 'mcp_config.json', 'README.md', 'LICENSE')
foreach ($f in $FilesToCopy) {
  $src = Join-Path $RepoRoot $f
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination (Join-Path $TargetDir $f) -Force
  }
}

$DirsToCopy = @('themes', 'runtime', 'assets\wallpapers', 'assets\mascot-rig')
foreach ($d in $DirsToCopy) {
  $srcDir = Join-Path $RepoRoot $d
  $dstDir = Join-Path $TargetDir $d
  if (Test-Path $srcDir) {
    if (Test-Path $dstDir) { Remove-Item -Recurse -Force $dstDir }
    New-Item -ItemType Directory -Force -Path (Split-Path $dstDir -Parent) | Out-Null
    Copy-Item -Path $srcDir -Destination $dstDir -Recurse -Force
  }
}

$logoSrc = Join-Path $RepoRoot 'assets\logo.svg'
if (Test-Path $logoSrc) {
  New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'assets') | Out-Null
  Copy-Item -Path $logoSrc -Destination (Join-Path $TargetDir 'assets\logo.svg') -Force
}

Write-Host '[OK] Plugin files installed successfully!' -ForegroundColor Green

# Optional live hot-inject if Node.js and Antigravity CDP are currently active
if (-not $NoInject) {
  $portFile = Join-Path $env:APPDATA 'Antigravity\DevToolsActivePort'
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if ($nodeCmd -and (Test-Path $portFile)) {
    Write-Host '[..] Detected active Antigravity CDP session; hot-loading mascot & ripple runtime...' -ForegroundColor Yellow
    try {
      & $nodeCmd.Source (Join-Path $TargetDir 'runtime\inject.js') --force | Out-Host
      Start-Process -FilePath $nodeCmd.Source -ArgumentList @((Join-Path $TargetDir 'runtime\watcher.js'), '--replace') -WindowStyle Hidden
      Write-Host '[OK] Interactive runtime live-injected and background watcher started!' -ForegroundColor Green
    } catch {
      Write-Host "[WARN] Live hot-inject skipped: $($_.Exception.Message)" -ForegroundColor Yellow
    }
  } else {
    Write-Host '[INFO] Antigravity CDP not detected right now (this is normal if Antigravity is closed or started without --remote-debugging-port=0).' -ForegroundColor Gray
  }
}

Write-Host ''
Write-Host 'Next steps in Antigravity:' -ForegroundColor Cyan
Write-Host '  1. Open Customizations / Plugins -> enable "星穹晨雾 · Starlight Gemini Light" (restart Antigravity if newly added).'
Write-Host '  2. Open Settings -> Appearance -> Preset -> select "星穹晨雾 · Starlight Gemini" (or click Apply on the plugin page).'
Write-Host '  3. For the animated Gemini-chan mascot, click ripples & meteors, launch Antigravity with "--remote-debugging-port=0" (Claude Studio users already have this enabled; set Claude Studio palette to "Follow Host / 跟随宿主").'
Write-Host ''
