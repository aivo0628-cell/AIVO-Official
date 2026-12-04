$ErrorActionPreference = "Stop"
$project = "platforms\windows\AIVO.Windows\AIVO.Windows.csproj"
$output = "platforms\windows\AIVO.Windows\bin\Release\net10.0\win-x64\publish"

dotnet restore $project
dotnet publish $project --configuration Release --runtime win-x64 --self-contained false --output $output

$exe = Join-Path $output "AIVO.exe"
if (!(Test-Path $exe)) { throw "Windows executable was not produced: $exe" }
$hash = Get-FileHash $exe -Algorithm SHA256
Write-Output "AIVO Windows executable: $exe"
Write-Output "SHA256=$($hash.Hash)"
