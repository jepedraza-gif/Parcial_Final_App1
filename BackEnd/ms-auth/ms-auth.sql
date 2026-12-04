CREATE DATABASE IF NOT EXISTS `ms-auth.db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ms-auth.db`;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    rol ENUM('administrador', 'empleado') NOT NULL,
    token VARCHAR(255) NULL,
    sesion_activa BOOLEAN DEFAULT FALSE,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP NULL DEFAULT NULL,
    updated_at TIMESTAMP NULL DEFAULT NULL
);

INSERT INTO
    usuarios (
        nombre,
        correo,
        usuario,
        contrasena,
        rol,
        token,
        sesion_activa,
        estado,
        created_at,
        updated_at
    )
VALUES (
        'Administrador General',
        'admin@restaurante.com',
        'admin',
        'admin123',
        'administrador',
        NULL,
        FALSE,
        'activo',
        NOW(),
        NOW()
    ),
    (
        'Empleado Restaurante',
        'empleado@restaurante.com',
        'empleado',
        'empleado123',
        'empleado',
        NULL,
        FALSE,
        'activo',
        NOW(),
        NOW()
    );
SET FOREIGN_KEY_CHECKS = 1;
