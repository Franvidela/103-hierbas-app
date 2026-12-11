# Sincroniza la app web de poemas dentro del proyecto Android y compila el APK.
# Uso: powershell -ExecutionPolicy Bypass -File poemas\android\build-apk.ps1

$ErrorActionPreference = "Stop"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$app = Split-Path -Parent $here
$repo = Split-Path -Parent $app
$dest = Join-Path $here "app\src\main\assets\www"

if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null

foreach ($file in @("index.html", "styles.css", "icon.svg", "manifest.webmanifest", "sw.js")) {
    Copy-Item (Join-Path $app $file) -Destination $dest -Force
}
foreach ($dir in @("js", "data", "icons")) {
    Copy-Item (Join-Path $app $dir) -Destination $dest -Recurse -Force
}

$copied = Get-ChildItem $dest -Recurse -File
$mb = [math]::Round((($copied | Measure-Object Length -Sum).Sum) / 1MB, 1)
Write-Host ("Assets: {0} archivos, {1} MB" -f $copied.Count, $mb)

Push-Location $here
try {
    & ".\gradlew.bat" assembleRelease
    if ($LASTEXITCODE -ne 0) {
        throw "Gradle terminó con código $LASTEXITCODE"
    }
    $apk = Join-Path $here "app\build\outputs\apk\release\app-release.apk"
    if (!(Test-Path $apk)) {
        throw "No se generó $apk"
    }

    $name = "Poemario-1.0.apk"
    $dist = Join-Path $repo "dist"
    New-Item -ItemType Directory -Force -Path $dist | Out-Null
    $target = Join-Path $dist $name
    Copy-Item $apk $target -Force

    $desktop = [Environment]::GetFolderPath("Desktop")
    if ($desktop -and (Test-Path $desktop)) {
        $onDesktop = Join-Path $desktop $name
        Copy-Item $apk $onDesktop -Force
        Write-Host ("APK en el escritorio: {0}" -f $onDesktop)
    }

    Write-Host ("APK listo: {0} ({1:N1} MB)" -f $target, ((Get-Item $target).Length / 1MB))
} finally {
    Pop-Location
}
