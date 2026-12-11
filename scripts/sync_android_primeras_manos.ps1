# Copia la app web Primeras Manos dentro de su proyecto Android.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\sync_android_primeras_manos.ps1

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root "primeras-manos"
$dest = Join-Path $root "android-primeras-manos\app\src\main\assets\www"

if (-not (Test-Path $src)) {
    throw "No existe la carpeta primeras-manos."
}

# Limpia los assets anteriores para no dejar archivos obsoletos en el APK.
if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null

$files = @(
    "index.html",
    "styles.css",
    "app.js",
    "data.js",
    "img-list.json",
    "manifest.webmanifest",
    "sw.js"
)
foreach ($file in $files) {
    Copy-Item (Join-Path $src $file) -Destination $dest -Force
}
Copy-Item (Join-Path $src "img") -Destination $dest -Recurse -Force
Copy-Item (Join-Path $src "icons") -Destination $dest -Recurse -Force

# Dentro del APK no hace falta service worker: los archivos ya son locales.
$indexPath = Join-Path $dest "index.html"
$html = [System.IO.File]::ReadAllText($indexPath, [System.Text.Encoding]::UTF8)
$html = $html.Replace('<head>', "<head>`r`n  <meta name=`"pm-native`" content=`"android`">")
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($indexPath, $html, $utf8)

$copied = Get-ChildItem $dest -Recurse -File
$size = ($copied | Measure-Object Length -Sum).Sum / 1MB
Write-Host ("Assets sincronizados en android-primeras-manos: {0} archivos, {1:N2} MB" -f $copied.Count, $size)
