@echo off
setlocal
title Tide watch face - install
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto nonode
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)"
if errorlevel 1 goto nonode
call node tools\build-data.mjs
if errorlevel 1 goto failed
echo.
echo Creating the QR code. The Zepp login page opens if you are not signed in yet.
call npx -y @zeppos/zeus-cli@1.10.3 preview
if errorlevel 1 goto failed
echo.
echo On the phone: Zepp app, Profile, your watch, Developer Mode, Scan.
pause
exit /b 0
:nonode
echo Node.js 22 or newer is required: winget install OpenJS.NodeJS.LTS
pause
exit /b 1
:failed
echo Something failed. Read the message above.
pause
exit /b 1
