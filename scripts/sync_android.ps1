# Copia la app web (raíz del proyecto) dentro del APK.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\sync_android.ps1

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "android\app\src\main\assets\www"
$imgDest = Join-Path $dest "img"

# Limpia los assets anteriores para no dejar fotos o archivos obsoletos.
if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $imgDest | Out-Null

Copy-Item (Join-Path $root "index.html") -Destination $dest -Force
Copy-Item (Join-Path $root "styles.css") -Destination $dest -Force
Copy-Item (Join-Path $root "app.js") -Destination $dest -Force
Copy-Item (Join-Path $root "data") -Destination $dest -Recurse -Force
# Solo se empaquetan las fotos de las fichas; las ilustraciones antiguas
# img\NNN.jpeg quedan fuera del APK porque ya no se usan.
Copy-Item (Join-Path $root "img\fotos") -Destination $imgDest -Recurse -Force

$files = Get-ChildItem $dest -Recurse -File
$size = ($files | Measure-Object Length -Sum).Sum / 1MB
Write-Host ("Assets sincronizados en android\app\src\main\assets\www: {0} archivos, {1:N1} MB" -f $files.Count, $size)
