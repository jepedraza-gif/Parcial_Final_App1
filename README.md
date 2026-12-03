# Parcial_Final_App1

## Uso en un computador con PHP 8.0 y sin permisos de instalación

Extrae `Restaurante-PHP80-USB.zip` en una carpeta de tu usuario. La copia
para USB incluye las dependencias en la carpeta `vendor` de cada
microservicio. Puedes usarla sin instalar Composer y sin descargar paquetes.
Abre PowerShell en la carpeta extraída que contiene `BackEnd` y `FrontEnd`.
Comprueba la versión de PHP y el controlador de MySQL:

```powershell
php -v
php --ri pdo_mysql
```

Si PowerShell no reconoce `php` y el equipo tiene XAMPP en `C:\xampp`,
usa `C:\xampp\php\php.exe` en su lugar.

El proyecto usa un servidor MySQL o MariaDB. La configuración actual conecta
a `127.0.0.1` como `root` con contraseña vacía. Si el aula proporciona otra
conexión, usa sus datos en `App/global/database_config.php` de cada servicio.
Si las bases ya contienen las tablas del proyecto, puedes arrancar directamente.
En una instalación nueva, crea estas bases e importa el SQL correspondiente
con una cuenta que tenga permiso. Si usas phpMyAdmin, selecciona la base
antes de pulsar **Importar**.

| Base | Archivo que debes importar |
| --- | --- |
| `ms-auth.db` | `BackEnd/ms-auth/database.sql` |
| `ms-reservas.db` | `BackEnd/ms-reservas/database.sql` |
| `ms-productos.db` | `BackEnd/ms-productos/database.sql` |
| `ms-pedidos.db` | `BackEnd/ms-pedidos/database.sql` |

Abre cinco terminales en la raíz del proyecto y ejecuta una línea en cada una:

```powershell
php -S 127.0.0.1:8001 -t BackEnd/ms-auth/public
php -S 127.0.0.1:8002 -t BackEnd/ms-reservas/public
php -S 127.0.0.1:8003 -t BackEnd/ms-productos/public
php -S 127.0.0.1:8004 -t BackEnd/ms-pedidos/public
php -S 127.0.0.1:5500 -t FrontEnd
```

Abre [el login del restaurante](http://127.0.0.1:5500/index.html).
