@echo off
REM Ejecutar UNA VEZ en cada computador (requiere Composer: https://getcomposer.org)
for %%S in (ms-auth ms-pedidos ms-productos ms-reservas) do (
  echo === Instalando %%S ===
  pushd "%~dp0BackEnd\%%S"
  call composer install
  popd
)
pause
