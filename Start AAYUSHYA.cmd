@echo off
title AAYUSHYA
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node serve.js
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  echo AAYUSHYA is running at http://localhost:8765/  Close this window to stop it.
  start "" "http://localhost:8765/"
  py -m http.server 8765 --bind 127.0.0.1
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  echo AAYUSHYA is running at http://localhost:8765/  Close this window to stop it.
  start "" "http://localhost:8765/"
  python -m http.server 8765 --bind 127.0.0.1
  goto :end
)
echo Node.js or Python is needed to run this. Install Node.js from https://nodejs.org and try again.
pause
:end
