# Sincroniza la app web (offline) con los assets del APK Android.
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "android\app\src\main\assets\www"

if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
New-Item -ItemType Directory -Path $dest -Force | Out-Null

$files = @("index.html", "styles.css", "data.js", "icon.svg", "manifest.webmanifest", "sw.js")
foreach ($file in $files) {
    if (Test-Path (Join-Path $root $file)) {
        Copy-Item (Join-Path $root $file) (Join-Path $dest $file) -Force
    }
}

Copy-Item (Join-Path $root "js") (Join-Path $dest "js") -Recurse -Force
if (Test-Path (Join-Path $root "icons")) {
    Copy-Item (Join-Path $root "icons") (Join-Path $dest "icons") -Recurse -Force
}

Write-Host "Assets sincronizados en $dest"
Get-ChildItem $dest -Recurse -File | ForEach-Object {
    Write-Host ("  " + $_.FullName.Substring($dest.Length + 1) + "  (" + $_.Length + " bytes)")
}
