<?php
// Las cabeceras CORS se envían en public/index.php (antes de cargar nada),
// así funcionan incluso cuando hay errores. Aquí solo respondemos rutas OPTIONS.
return function ($app) {
    $app->options('/{routes:.+}', fn($req, $res) => $res);
};
