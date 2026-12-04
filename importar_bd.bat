@echo off
setlocal
cd /d "%~dp0"
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
set "USUARIO=root"
set "CLAVE="

if not exist "%MYSQL%" (
  echo No se encontro MySQL en %MYSQL%
  echo Edita la ruta en este archivo si XAMPP esta instalado en otro lugar.
  pause
  exit /b 1
)

if "%CLAVE%"=="" (set "PASS=") else (set "PASS=-p%CLAVE%")

echo Recuerda tener MySQL encendido en el panel de XAMPP.
echo.
for %%S in (ms-auth ms-pedidos ms-productos ms-reservas) do (
  echo Importando %%S ...
  "%MYSQL%" -u %USUARIO% %PASS% --default-character-set=utf8mb4 < "BackEnd\%%S\%%S.sql"
  if errorlevel 1 (
    echo   ERROR al importar %%S
  ) else (
    echo   OK
  )
)
echo.
echo Listo.
pause
