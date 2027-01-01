$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$target=Join-Path $PSScriptRoot 'dist\Veyra'
$runtime=Join-Path $target 'resources\app\runtime'
function Get-VerifiedArchive($path,$url,$sha){
 if(!(Test-Path -LiteralPath $path)){Invoke-WebRequest $url -OutFile $path}
 if((Get-FileHash -LiteralPath $path).Hash -ne $sha){throw "Invalid archive $path"}
}
Get-VerifiedArchive 'dist\ollama.zip' 'https://github.com/ollama/ollama/releases/download/v0.40.22/ollama-windows-amd64.zip' '8c07d3b7cdc20d8d5a5e129b44f2001e1bd55a06623c448ddcfa91673103f0a8'
Get-VerifiedArchive 'dist\nsis.7z' 'https://github.com/electron-userland/electron-builder-binaries/releases/download/nsis-3.0.4.1/nsis-3.0.4.1.7z' '9877DF902530F96357D13A7A31AE2B9DF67F48B11FFC9A1700A7C961574EC5FA'
New-Item -ItemType Directory -Force $runtime,dist\nsis | Out-Null
tar.exe -xf dist\nsis.7z -C dist\nsis
if($LASTEXITCODE){throw 'NSIS extraction failed'}
tar.exe -xf dist\ollama.zip -C $runtime --exclude 'lib/ollama/cuda*' --exclude 'lib/ollama/vulkan*'
if($LASTEXITCODE -or !(Test-Path "$runtime\ollama.exe")){throw 'Ollama extraction failed'}
Invoke-WebRequest 'https://raw.githubusercontent.com/ollama/ollama/v0.40.22/LICENSE' -OutFile "$runtime\LICENSE"
Set-Content "$runtime\auto-setup" '1'
$instructions=Get-ChildItem -LiteralPath $target -Force -Recurse | Sort-Object FullName -Descending | ForEach-Object {
 $op=if($_.PSIsContainer){'RMDir'}else{'Delete'}
 $relative=$_.FullName.Substring($target.Length).Replace('$','$$')
 $op+' "$INSTDIR'+$relative+'"'
}
$instructions | Set-Content dist\remove.nsh -Encoding utf8BOM
& .\dist\nsis\makensis.exe /V2 Installer.nsi
if($LASTEXITCODE){throw 'Installer build failed'}
Get-FileHash Veyra-Setup-x64.exe,Veyra-Windows-x64.zip | ForEach-Object {$_.Hash+'  '+(Split-Path -Leaf $_.Path)} | Set-Content SHA256.txt -Encoding ascii
