@echo off
chcp 65001 >nul 2>&1

echo [1/3] Installing dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ERROR: npm install failed.
    exit /b 1
)

echo [2/3] Running tests...
call npx vitest run
if %ERRORLEVEL% neq 0 (
    echo ERROR: Tests failed.
    exit /b 1
)

echo [3/3] Building extension...
call npm run build
if %ERRORLEVEL% neq 0 (
    echo ERROR: Build failed.
    exit /b 1
)

echo.
echo Build complete! Load dist/ folder in chrome://extensions
