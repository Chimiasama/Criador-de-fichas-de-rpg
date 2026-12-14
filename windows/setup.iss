[Setup]
AppName=Forja de Fichas
AppVersion=1.0
DefaultDirName={localappdata}\Programs\ForjaDeFichas
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=output
OutputBaseFilename=Forja-de-Fichas-Windows-x64
SetupIconFile=forja.ico
UninstallDisplayIcon={app}\Forja.exe
Compression=lzma2
SolidCompression=yes
CloseApplications=yes
[Files]
Source: "publish\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
[Icons]
Name: "{userprograms}\Forja de Fichas"; Filename: "{app}\Forja.exe"
Name: "{userdesktop}\Forja de Fichas"; Filename: "{app}\Forja.exe"
[Run]
Filename: "{app}\Forja.exe"; Description: "Abrir Forja de Fichas"; Flags: postinstall nowait skipifsilent
