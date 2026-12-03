@echo off
setlocal
set "PHP=C:\xampp\php\php.exe"

if not exist "%PHP%" (
    echo No se encontro PHP en "%PHP%".
    pause
    exit /b 1
)

call :iniciar BackEnd\ms-auth 8001 -t public
call :iniciar BackEnd\ms-reservas 8002 -t public
call :iniciar BackEnd\ms-productos 8003 -t public
call :iniciar BackEnd\ms-pedidos 8004 -t public
call :iniciar FrontEnd 5500
if defined REVISAR pause
exit /b

:iniciar
if not exist "%~dp0%~1\." (
    echo No se encontro la carpeta "%~dp0%~1".
    set "REVISAR=1"
    exit /b
)
"%PHP%" -r "exit(@fsockopen('127.0.0.1', %2) ? 0 : 1);"
if not errorlevel 1 (
    echo Puerto %2 ocupado. Se omite %1.
    set "REVISAR=1"
    exit /b
)
start "%~1 - puerto %2" /D "%~dp0%~1" "%PHP%" -S 127.0.0.1:%2 %3 %4
exit /b
