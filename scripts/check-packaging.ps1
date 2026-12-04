$ErrorActionPreference = "Continue"

$checks = [ordered]@{
  Java = (Get-Command java -ErrorAction SilentlyContinue) -ne $null
  Javac = (Get-Command javac -ErrorAction SilentlyContinue) -ne $null
  DotNet = (Get-Command dotnet -ErrorAction SilentlyContinue) -ne $null
  AndroidSDK = -not [string]::IsNullOrEmpty($env:ANDROID_HOME)
  AndroidADB = (Get-Command adb -ErrorAction SilentlyContinue) -ne $null
  Gradle = ((Get-Command gradle -ErrorAction SilentlyContinue) -ne $null) -or
    (Test-Path (Join-Path $PSScriptRoot "..\platforms\android\gradlew.bat"))
  Flutter = (Get-Command flutter -ErrorAction SilentlyContinue) -ne $null
  Electron = (Get-Command electron -ErrorAction SilentlyContinue) -ne $null
  Xcode = $false
  MSIX = (Get-Command makeappx -ErrorAction SilentlyContinue) -ne $null
  DpkgDeb = (Get-Command dpkg-deb -ErrorAction SilentlyContinue) -ne $null
  AppImage = (Get-Command appimagetool -ErrorAction SilentlyContinue) -ne $null
}

$report = @{
  checkedAt = (Get-Date).ToUniversalTime().ToString("o")
  checks = $checks
}

New-Item -ItemType Directory -Force -Path "dist" | Out-Null
$report | ConvertTo-Json -Depth 5 | Set-Content -Path "dist\packaging-check.json" -Encoding UTF8
$report | ConvertTo-Json -Depth 5
