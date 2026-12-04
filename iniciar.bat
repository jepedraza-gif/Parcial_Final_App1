@echo off
REM Inicia los 4 microservicios (asegurate de tener MySQL encendido en XAMPP)
start "ms-auth 8001"      cmd /k "cd /d %~dp0BackEnd\ms-auth && php -S 127.0.0.1:8001 -t public"
start "ms-reservas 8002"  cmd /k "cd /d %~dp0BackEnd\ms-reservas && php -S 127.0.0.1:8002 -t public"
start "ms-productos 8003" cmd /k "cd /d %~dp0BackEnd\ms-productos && php -S 127.0.0.1:8003 -t public"
start "ms-pedidos 8004"   cmd /k "cd /d %~dp0BackEnd\ms-pedidos && php -S 127.0.0.1:8004 -t public"
start "Frontend 5500" /D "%~dp0FrontEnd" cmd /k "php -S 127.0.0.1:5500"
