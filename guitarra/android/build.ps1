$ErrorActionPreference = 'Stop'

# Compila Guitarra paso a paso como APK sin Gradle: aapt2 + javac + d8 + apksigner.
# Uso:  powershell -ExecutionPolicy Bypass -File .\build.ps1
# Resultado: .\Guitarra-paso-a-paso.apk, una copia en guitarra/ y otra en el escritorio.

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$app  = Split-Path -Parent $root      # carpeta guitarra/
Set-Location $root

# --- SDK y JDK ---
$sdk = $env:ANDROID_SDK_ROOT
if (-not $sdk) { $sdk = $env:ANDROID_HOME }
if (-not $sdk) { $sdk = "$env:LOCALAPPDATA\Android\Sdk" }
if (-not (Test-Path $sdk)) { throw "No encuentro el Android SDK. Define ANDROID_SDK_ROOT." }

$bt = Get-ChildItem "$sdk\build-tools" -Directory | Where-Object { $_.Name -eq '34.0.0' } | Select-Object -First 1
if (-not $bt) {
    $bt = Get-ChildItem "$sdk\build-tools" -Directory |
          Sort-Object { [version]([regex]::Match($_.Name, '^\d+(\.\d+){0,3}').Value) } |
          Select-Object -Last 1
}
$platform = Get-ChildItem "$sdk\platforms" -Directory | Where-Object { $_.Name -eq 'android-34' } | Select-Object -First 1
if (-not $platform) {
    $platform = Get-ChildItem "$sdk\platforms" -Directory |
                Sort-Object { [version]($_.Name -replace '[^\d.]', '') } | Select-Object -Last 1
}
$jar = Join-Path $platform.FullName "android.jar"

$jdk = $env:JAVA_HOME
if (-not $jdk) {
    $javaCmd = Get-Command javac -ErrorAction SilentlyContinue
    if ($javaCmd) { $jdk = Split-Path -Parent (Split-Path -Parent $javaCmd.Source) }
}
if (-not $jdk -and (Test-Path "$env:USERPROFILE\.jdks")) {
    $jdk = Get-ChildItem "$env:USERPROFILE\.jdks" -Directory |
           Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $jdk) { throw "No encuentro un JDK. Define JAVA_HOME." }
$env:JAVA_HOME = $jdk
$env:Path = "$jdk\bin;$env:Path"

Write-Host "SDK: $sdk"
Write-Host "build-tools: $($bt.Name) · platform: $($platform.Name)"
Write-Host "JDK: $jdk"

# --- assets: copia la app web a una carpeta temporal ---
# Los assets se añaden después al APK con separadores "/", porque aapt2 en
# Windows escribe los nombres con "\" y Android no los encuentra.
$work = Join-Path $env:TEMP "guitarra-apk-build"
Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path "$work\assets\www" -Force | Out-Null
$www = "$work\assets\www"
robocopy $app $www /E /XD android scripts /XF README.md *.apk *.keystore /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "No se pudieron copiar los archivos de la app" }

$step = { param($n, $t) Write-Host "$n $t" }

# --- 1. recursos y manifiesto ---
& $step "1/5" "recursos"
& python "$root\make_icons.py"
if ($LASTEXITCODE -ne 0) { throw "make_icons.py falló" }
& "$($bt.FullName)\aapt2.exe" compile --dir res -o "$work\compiled.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile falló" }
& "$($bt.FullName)\aapt2.exe" link -o "$work\unsigned.apk" -I $jar `
    --manifest AndroidManifest.xml `
    --min-sdk-version 26 --target-sdk-version 34 "$work\compiled.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link falló" }

# --- 2. java ---
& $step "2/5" "java"
New-Item -ItemType Directory "$work\classes", "$work\dexout" | Out-Null
& "$jdk\bin\javac.exe" --release 8 -cp $jar -d "$work\classes" src\cl\guitarra\pasoapaso\MainActivity.java
if ($LASTEXITCODE -ne 0) { throw "javac falló" }

# --- 3. dex ---
& $step "3/5" "dex"
$classes = Get-ChildItem "$work\classes" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& "$($bt.FullName)\d8.bat" --release --min-api 26 --lib $jar --output "$work\dexout" $classes
if ($LASTEXITCODE -ne 0) { throw "d8 falló" }

# --- 4. empaquetar y alinear ---
& $step "4/5" "empaquetar"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$apk = [IO.Compression.ZipFile]::Open("$work\unsigned.apk", 'Update')
$files = Get-ChildItem $www -Recurse -File
foreach ($f in $files) {
    $rel = $f.FullName.Substring($www.Length + 1) -replace '\\', '/'
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $apk, $f.FullName, "assets/www/$rel",
        [IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
[IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
    $apk, "$work\dexout\classes.dex", "classes.dex",
    [IO.Compression.CompressionLevel]::Optimal) | Out-Null
$apk.Dispose()
Write-Host "   $($files.Count) archivos de la app"

& "$($bt.FullName)\zipalign.exe" -p -f 4 "$work\unsigned.apk" "$work\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign falló" }

# --- 5. firmar ---
& $step "5/5" "firmar"
if (-not (Test-Path "$root\guitarra.keystore")) {
    & "$jdk\bin\keytool.exe" -genkeypair -keystore "$root\guitarra.keystore" -alias guitarra `
        -keyalg RSA -keysize 2048 -validity 10000 `
        -storepass guitarra2026 -keypass guitarra2026 `
        -dname "CN=Francisco Videla Mardones, O=Guitarra paso a paso, C=CL"
}
& "$($bt.FullName)\apksigner.bat" sign --ks "$root\guitarra.keystore" --ks-key-alias guitarra `
    --ks-pass pass:guitarra2026 --key-pass pass:guitarra2026 `
    --out "$root\Guitarra-paso-a-paso.apk" "$work\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner falló" }

Copy-Item "$root\Guitarra-paso-a-paso.apk" "$app\Guitarra-paso-a-paso.apk" -Force

$desktop = [Environment]::GetFolderPath('Desktop')
if ($desktop -and (Test-Path $desktop)) {
    Copy-Item "$root\Guitarra-paso-a-paso.apk" (Join-Path $desktop "Guitarra-paso-a-paso.apk") -Force
    Write-Host "Escritorio: $(Join-Path $desktop 'Guitarra-paso-a-paso.apk')"
}

& "$($bt.FullName)\apksigner.bat" verify "$root\Guitarra-paso-a-paso.apk"
& "$($bt.FullName)\aapt2.exe" dump badging "$root\Guitarra-paso-a-paso.apk" |
    Select-String "package:|application-label:|targetSdkVersion"
"{0:N2} MB" -f ((Get-Item "$root\Guitarra-paso-a-paso.apk").Length / 1MB)
