@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut($d+'\AAYUSHYA.lnk'); $s.TargetPath='%~dp0Start AAYUSHYA.cmd'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0icon.ico'; $s.WindowStyle=7; $s.Save()"
echo A shortcut called AAYUSHYA with the moon icon is now on your Desktop.
pause
