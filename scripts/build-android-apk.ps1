$ErrorActionPreference = "Stop"

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$project = Join-Path $root "platforms\android"
$wrapper = Join-Path $project "gradlew.bat"

if (!(Test-Path $wrapper)) {
    throw "Gradle wrapper is missing: $wrapper"
}

Push-Location $project
try {
    & $wrapper assembleDebug
    if ($LASTEXITCODE -ne 0) { throw "Android debug APK build failed" }
}
finally {
    Pop-Location
}

$apkDirectory = Join-Path $project "app\build\outputs\apk\debug"
$apk = Get-ChildItem $apkDirectory -Filter "*.apk" -File |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1
if (!$apk) {
    throw "Android debug APK output is missing: $apkDirectory"
}

$sdk = $env:ANDROID_HOME
if ([string]::IsNullOrWhiteSpace($sdk)) { $sdk = $env:ANDROID_SDK_ROOT }
if ([string]::IsNullOrWhiteSpace($sdk)) {
    $sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
}
$signer = Get-ChildItem (Join-Path $sdk "build-tools") -Filter "apksigner.bat" -Recurse |
    Sort-Object FullName -Descending |
    Select-Object -First 1
if (!$signer) {
    throw "Android apksigner is unavailable under $sdk\build-tools"
}

& $signer.FullName verify --verbose $apk.FullName
if ($LASTEXITCODE -ne 0) { throw "Android debug APK signature verification failed" }
Write-Output "AIVO Android debug APK verified: $($apk.FullName)"
