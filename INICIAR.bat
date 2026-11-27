@echo off
setlocal
cd /d "%~dp0"
where powershell.exe >nul 2>nul
if errorlevel 1 (
  echo O Windows PowerShell nao foi encontrado.
  echo Abra o PowerShell nesta pasta e execute: npm run dev
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0iniciar.ps1"
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" (
  echo.
  echo A inicializacao terminou com erro. Confira a mensagem acima.
  pause
)
exit /b %RESULT%
