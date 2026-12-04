$ErrorActionPreference = "Stop"
Set-Location "platforms\android"
$gradleWrapper = ".\gradlew.bat"
& $gradleWrapper assembleDebug
if ($LASTEXITCODE -ne 0) { throw "Android debug APK build failed" }
& ".\gradlew.bat" bundleDebug
if ($LASTEXITCODE -ne 0) { throw "Android debug AAB build failed" }
& ".\gradlew.bat" assembleRelease
if ($LASTEXITCODE -ne 0) { throw "Android release APK build failed" }
& ".\gradlew.bat" bundleRelease
if ($LASTEXITCODE -ne 0) { throw "Android release AAB build failed" }

$apk = Get-ChildItem app\build\outputs\apk\debug -Filter "*.apk" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$aab = Get-ChildItem app\build\outputs\bundle\debug -Filter "*.aab" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (!$apk -or !$aab) { throw "Android debug APK/AAB output missing" }
$releaseApk = Get-ChildItem app\build\outputs\apk\release -Filter "*.apk" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$releaseAab = Get-ChildItem app\build\outputs\bundle\release -Filter "*.aab" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (!$releaseApk -or !$releaseAab) { throw "Android release APK/AAB output missing" }
Write-Output "AIVO Android debug APK=$($apk.FullName)"
Write-Output "AIVO Android debug AAB=$($aab.FullName)"
Write-Output "AIVO Android release APK=$($releaseApk.FullName)"
Write-Output "AIVO Android release AAB=$($releaseAab.FullName)"
