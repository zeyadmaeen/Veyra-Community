Unicode true
RequestExecutionLevel user
Name "Veyra 1.4 Beta"
OutFile "Veyra-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Veyra Desktop"
SetCompressor zlib
SetCompress off
ShowInstDetails nevershow
AutoCloseWindow true
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File /r "dist\Veyra\*.*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortCut "$SMPROGRAMS\Veyra.lnk" "$INSTDIR\Veyra.exe"
 CreateShortCut "$DESKTOP\Veyra.lnk" "$INSTDIR\Veyra.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeyraDesktop" "DisplayName" "Veyra Desktop"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeyraDesktop" "DisplayVersion" "1.4.0-beta.1"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeyraDesktop" "DisplayIcon" "$INSTDIR\Veyra.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeyraDesktop" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 Exec '"$INSTDIR\Veyra.exe"'
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 Delete "$SMPROGRAMS\Veyra.lnk"
 Delete "$DESKTOP\Veyra.lnk"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeyraDesktop"
 !include "dist\remove.nsh"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd
