<?php
/**
 * API: Re-poblado de Base de Datos (Seeder Trigger)
 * Endpoint: /api/seed.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

try {
    $pdo = Database::getConnection();
    $sqlFile = __DIR__ . '/../database/seeder.sql';

    if (!file_exists($sqlFile)) {
        responderErrorFuncional('USR-VAL-002', 'Archivo seeder.sql no encontrado', 404);
    }

    $sql = file_get_contents($sqlFile);
    $pdo->exec($sql);

    jsonResponse(true, null, 'Base de datos erp_sistema restaurada con datos iniciales.');
} catch (PDOException $e) {
    GestorErrores::manejarExcepcionPdo($e);
} catch (Throwable $e) {
    GestorErrores::manejarExcepcionSistema($e);
}
