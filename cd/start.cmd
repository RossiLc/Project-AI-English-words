@echo off
setlocal

cd /d "%~dp0"

docker compose version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set "COMPOSE_CMD=docker compose"
) else (
    docker-compose version >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        set "COMPOSE_CMD=docker-compose"
    ) else (
        echo Docker Compose is not available. Please install Docker Desktop or docker-compose.
        exit /b 1
    )
)

echo Removing existing docker compose containers...
%COMPOSE_CMD% -f docker-compose.yml down --remove-orphans
if %ERRORLEVEL% NEQ 0 (
    echo Failed to remove existing docker compose containers.
    exit /b %ERRORLEVEL%
)

docker rm -f english-words >nul 2>&1
docker rm -f ai-english-words-backend >nul 2>&1

echo Checking port 20004...
netstat -ano | findstr /R /C:":20004 .*LISTENING" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Port 20004 is already in use. Please stop the process below and run this script again:
    netstat -ano | findstr /R /C:":20004 .*LISTENING"
    exit /b 1
)

echo Starting docker compose...
%COMPOSE_CMD% -f docker-compose.yml up -d --build
if %ERRORLEVEL% NEQ 0 (
    echo Failed to start docker compose.
    exit /b %ERRORLEVEL%
)

%COMPOSE_CMD% -f docker-compose.yml ps

echo.
echo Site URLs:
echo   http://localhost:20004/vocabulary

for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /C:"IPv4"') do (
    for /f "tokens=*" %%B in ("%%A") do echo   http://%%B:20004/vocabulary
)
