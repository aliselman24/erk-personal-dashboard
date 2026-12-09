Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Dosya artik dogrudan projenin icinde oldugu icin bulundugu yeri proje klasoru kabul et
projectDir = fso.GetParentFolderName(WScript.ScriptFullName)

' 1. Python Backend sunucusunu tamamen GIZLI baslat
WshShell.Run "cmd /c cd /d """ & projectDir & "\backend"" && .\.venv\Scripts\python.exe -m uvicorn main:app", 0, False

' 2. Frontend (Vite) sunucusunu tamamen GIZLI baslat
WshShell.Run "cmd /c cd /d """ & projectDir & """ && npm run dev", 0, False

' Her seyin hazir olmasi icin 3 saniye bekle
WScript.Sleep 3000

' 3. Electron uygulamasini baslat
WshShell.Run "cmd /c cd /d """ & projectDir & """ && npm run electron:dev", 0, False