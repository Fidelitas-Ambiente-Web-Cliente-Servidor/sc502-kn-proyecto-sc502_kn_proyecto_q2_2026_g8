<?php

declare(strict_types=1);

$server = "db";
$user = "root";
$password = "root";
$database = "ECOMAP";

try {
    $conexion = new PDO(
        "mysql:host=" . $server .
        ";dbname=" . $database .
        ";charset=utf8mb4",
        $user,
        $password
    );

    $conexion->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    $conexion->setAttribute(
        PDO::ATTR_DEFAULT_FETCH_MODE,
        PDO::FETCH_ASSOC
    );

    $conexion->setAttribute(
        PDO::ATTR_EMULATE_PREPARES,
        false
    );
} catch (PDOException $error) {
    die(
        "No fue posible conectar con la base de datos: " .
        $error->getMessage()
    );
}

return $conexion;