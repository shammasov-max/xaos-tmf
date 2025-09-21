@echo off
setlocal

echo ================================================
echo        Stopping XAOS Development Environment
echo ================================================

REM Change to project root directory
cd /d "%~dp0\.."

REM Stop Docker Compose services
echo Stopping Docker services...
cd docker
docker-compose down

REM Go back to project root
cd ..

REM Kill any running Node.js processes for the project
echo Stopping Node.js development servers...
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq node.exe" /fo table /nh') do (
    taskkill /pid %%i /f >nul 2>&1
)

for /f "tokens=2" %%i in ('tasklist /fi "imagename eq cmd.exe" /fo table /nh') do (
    for /f "tokens=*" %%j in ('wmic process where "processid=%%i" get commandline /value 2^>nul ^| find "npm run dev"') do (
        taskkill /pid %%i /f >nul 2>&1
    )
)

echo.
echo All services stopped successfully!
echo.
pause