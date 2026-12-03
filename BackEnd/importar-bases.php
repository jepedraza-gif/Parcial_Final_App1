<?php

// Instalador local para XAMPP. Se ejecuta desde importar-bases.bat.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$bases = [
    'auth' => ['usuarios'],
    'reservas' => ['mesas', 'reservas'],
    'productos' => ['categorias', 'productos'],
    'pedidos' => ['pedidos', 'detalles_pedidos'],
];

try {
    $conexion = new PDO('mysql:host=127.0.0.1;charset=utf8mb4', 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 5,
    ]);
} catch (PDOException $error) {
    fwrite(STDERR, "No se pudo conectar a MySQL. Inicia MySQL en XAMPP y comprueba el acceso de root.\n");
    exit(1);
}

try {
    // Dos ventanas de inicio pueden abrirse al mismo tiempo.
    if ((int)$conexion->query("SELECT GET_LOCK('parcial_final_app1_importar', 15)")->fetchColumn() !== 1) {
        throw new RuntimeException('Hay otra importacion en curso. Intenta de nuevo.');
    }

    foreach ($bases as $servicio => $esperadas) {
        $base = $servicio . '_db';
        $archivo = __DIR__ . "/ms-$servicio/database.sql";
        if (!is_readable($archivo)) {
            throw new RuntimeException("No se puede leer $archivo");
        }

        $conexion->exec("CREATE DATABASE IF NOT EXISTS `$base` CHARACTER SET utf8mb4");
        $conexion->exec("USE `$base`");
        $tablas = $conexion->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        if (!array_diff($esperadas, $tablas)) {
            echo "$base ya tiene las tablas del ejercicio. Se conservan sus datos.\n";
            continue;
        }
        if ($tablas) {
            throw new RuntimeException("$base ya contiene tablas y faltan tablas del ejercicio. Revisa esa base antes de importar.");
        }

        $sql = file_get_contents($archivo);
        if ($sql === false || trim($sql) === '') {
            throw new RuntimeException("El archivo SQL de $base esta vacio o no se pudo leer.");
        }
        // Leer todos los resultados permite detectar errores posteriores al primer CREATE TABLE.
        $resultado = $conexion->query($sql);
        while ($resultado->nextRowset()) {
            // El SQL contiene varias sentencias CREATE e INSERT.
        }
        echo "$base importada.\n";
    }
} catch (Throwable $error) {
    fwrite(STDERR, "Error de importacion: " . $error->getMessage() . "\n");
    exit(1);
}
