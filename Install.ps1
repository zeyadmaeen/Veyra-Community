$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$root=Join-Path $env:LOCALAPPDATA 'Programs\Veyra'
$dest=Join-Path $root 'resources\app'
if((Test-Path $root) -and !(Test-Path "$root\.veyra-install")){throw 'Folder already in use'}
if(Get-Process Veyra -ErrorAction SilentlyContinue){throw 'Quit Veyra from its tray before updating.'}
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Set-Content "$root\.veyra-install" 'Veyra'
function Copy-VeyraTree($src,$to){
 robocopy $src $to /E /XJ /R:1 /W:1 /NFL /NDL /NJH /NJS /NP /XD electron .bin | Out-Null
 if($LASTEXITCODE -ge 8){throw "Copy failed for $src"}
}
Copy-VeyraTree 'node_modules\electron\dist' $root
Copy-Item "$root\electron.exe" "$root\Veyra.exe" -Force
Copy-Item (Get-Command node.exe).Source "$root\node.exe" -Force
foreach($dir in 'web','node_modules','models','runtime','vits-piper-en_US-libritts_r-medium'){
 if(!(Test-Path $dir)){continue}
 Copy-VeyraTree $dir "$dest\$dir"
}
Copy-Item *.cjs,office.ps1,controls.ps1,interrupt.ps1,brief.ps1,package.json -Destination $dest -Force
Add-Type -AssemblyName System.Drawing
$bmp=[Drawing.Bitmap]::new(64,64)
$g=[Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode='AntiAlias'
$g.FillEllipse([Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(9,28,42)),1,1,62,62)
$pen=[Drawing.Pen]::new([Drawing.Color]::Turquoise,4)
$g.DrawEllipse($pen,4,4,56,56)
$g.DrawLines($pen,[Drawing.Point[]]@([Drawing.Point]::new(16,21),[Drawing.Point]::new(32,48),[Drawing.Point]::new(48,21)))
$g.FillEllipse([Drawing.Brushes]::White,28,20,8,8)
$f=[IO.File]::Create("$root\Veyra.ico")
[Drawing.Icon]::FromHandle($bmp.GetHicon()).Save($f)
$f.Close();$g.Dispose();$bmp.Dispose()
$shell=New-Object -ComObject WScript.Shell
foreach($location in 'Programs','DesktopDirectory'){
 $link=$shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath($location)) 'Veyra.lnk'))
 $link.TargetPath="$root\Veyra.exe"
 $link.WorkingDirectory=$root
 $link.IconLocation="$root\Veyra.ico,0"
 $link.Description='Veyra 1.0 Beta • Local voice companion'
 $link.Save()
}
Write-Output "$root\Veyra.exe"
