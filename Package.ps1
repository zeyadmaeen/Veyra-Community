$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$target=Join-Path $PSScriptRoot 'dist\Veyra'
if(Test-Path $target){throw 'Use a clean build directory.'}
$dest=Join-Path $target 'resources\app'
New-Item -ItemType Directory -Force $target | Out-Null
Copy-Item node_modules\electron\dist\* $target -Recurse
New-Item -ItemType Directory -Force $dest | Out-Null
Rename-Item "$target\electron.exe" Veyra.exe
Copy-Item (Get-Command node.exe).Source "$target\node.exe"
Copy-Item web $dest -Recurse
Copy-Item *.cjs,controls.ps1,office.ps1,brief.ps1,interrupt.ps1,package.json $dest
Copy-Item DOWNLOAD.md,NOTICE.md $target
robocopy node_modules "$dest\node_modules" /E /XJ /R:1 /W:1 /NFL /NDL /NJH /NJS /NP /XD electron .bin | Out-Null
if($LASTEXITCODE -ge 8){throw 'Dependency copy failed'}
Invoke-WebRequest "https://raw.githubusercontent.com/nodejs/node/$(node -v)/LICENSE" -OutFile "$target\NODE-LICENSE.txt"
if(Get-Command 7z.exe -ErrorAction SilentlyContinue){
 Push-Location dist
 try{7z.exe a -tzip -mx=1 ..\Veyra-Windows-x64.zip Veyra | Out-Null}finally{Pop-Location}
}else{tar.exe -a -cf Veyra-Windows-x64.zip -C dist Veyra}
if($LASTEXITCODE){throw 'Zip failed'}
(Get-FileHash Veyra-Windows-x64.zip).Hash+'  Veyra-Windows-x64.zip' | Set-Content SHA256.txt -Encoding ascii

