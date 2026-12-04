Abre cinco terminales en la raíz del proyecto y ejecuta una línea en cada una:

```powershell
php -S 127.0.0.1:8001 -t BackEnd/ms-auth/public
php -S 127.0.0.1:8002 -t BackEnd/ms-reservas/public
php -S 127.0.0.1:8003 -t BackEnd/ms-productos/public
php -S 127.0.0.1:8004 -t BackEnd/ms-pedidos/public
php -S 127.0.0.1:5500 -t FrontEnd
```

Abre [el login del restaurante](http://127.0.0.1:5500/index.html).
