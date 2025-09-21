@echo off
setlocal EnableDelayedExpansion

echo ================================================
echo           XAOS Development Environment
echo ================================================

REM Change to project root directory
cd /d "%~dp0\.."

REM Check if Docker is running
echo Checking Docker status...
docker info >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ERROR: Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)

REM Check if .env file exists, if not copy from .env.example
if not exist ".env" (
    if exist ".env.example" (
        echo Creating .env file from .env.example...
        copy ".env.example" ".env"
        echo NOTICE: Please review and update the .env file with your configuration.
    ) else (
        echo ERROR: .env.example file not found. Please create environment configuration.
        pause
        exit /b 1
    )
)

REM Start Docker Compose services
echo Starting Docker services (PostgreSQL & Redis)...
cd docker
docker-compose up -d
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to start Docker services.
    pause
    exit /b 1
)

REM Wait for services to be ready
echo Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check service health
echo Checking service health...
docker-compose ps

REM Go back to project root
cd ..

REM Check if node_modules exist in core and web
echo Checking dependencies...
if not exist "core\node_modules" (
    echo Installing core dependencies...
    cd core
    npm install
    cd ..
)

if not exist "web\node_modules" (
    echo Installing web dependencies...
    cd web
    npm install
    cd ..
)

REM Start the applications
echo ================================================
echo Starting development servers...
echo ================================================
echo Core API will be available at: http://localhost:3001
echo Web application will be available at: http://localhost:3000
echo PostgreSQL available at: localhost:5432
echo Redis available at: localhost:6379
echo ================================================

REM Start core application in background
echo Starting Core API server...
start "XAOS Core API" cmd /c "cd core && npm run dev"

REM Wait a moment for core to start
timeout /t 3 /nobreak >nul

REM Start web application in background
echo Starting Web application...
start "XAOS Web App" cmd /c "cd web && npm run dev"

echo.
echo All services started successfully!
echo.
echo To stop all services, run: scripts\stop.cmd
echo To view logs: docker-compose -f docker\docker-compose.yml logs -f
echo.
echo Press any key to exit this script (services will continue running)...
pause >nul