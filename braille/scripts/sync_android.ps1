# Copia la app web dentro del APK de Android.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\sync_android.ps1

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "android\app\src\main\assets\www"

# Limpia los assets anteriores para no empaquetar archivos obsoletos.
if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null

Copy-Item (Join-Path $root "index.html") -Destination $dest -Force
Copy-Item (Join-Path $root "styles.css") -Destination $dest -Force
Copy-Item (Join-Path $root "app.js") -Destination $dest -Force
Copy-Item (Join-Path $root "data") -Destination $dest -Recurse -Force

$files = Get-ChildItem $dest -Recurse -File
$size = ($files | Measure-Object Length -Sum).Sum / 1KB
Write-Host ("Assets sincronizados en android\app\src\main\assets\www: {0} archivos, {1:N1} KB" -f $files.Count, $size)
