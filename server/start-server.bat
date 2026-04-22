@echo off
cd /d "%~dp0"
if exist "C:\Program Files\nodejs\npm.cmd" (
    set "NPM_PATH=C:\Program Files\nodejs\npm.cmd"
) else (
    set "NPM_PATH=npm"
)
if "%1"=="install" (
    echo Installing backend dependencies...
    "%NPM_PATH%" install
)
echo Starting HealthSync backend server on port 3001...
"%NPM_PATH%" run dev
