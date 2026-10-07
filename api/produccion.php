<?php
/**
 * API: Tablero Kanban de Producción
 * Endpoint: /api/produccion.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("
                SELECT prod.id_produccion, prod.estado_avance, prod.fecha_actualizacion,
                       ot.id_orden, ot.fecha_emision, ot.instrucciones,
                       p.id_pedido, c.nombre AS cliente_nombre
                FROM Produccion prod
                JOIN Ordenes_Trabajo ot ON prod.id_orden = ot.id_orden
                JOIN Pedidos p ON ot.id_pedido = p.id_pedido
                JOIN Clientes c ON p.id_cliente = c.id_cliente
                ORDER BY prod.fecha_actualizacion DESC
            ");
            jsonResponse(true, $stmt->fetchAll());
            break;

        case 'POST':
        case 'PUT':
            $input = getJsonInput();
            $idOrden = (int)($input['id_orden'] ?? 0);
            $estadoAvance = $input['estado_avance'] ?? 'Pendiente';

            if (!$idOrden) responderErrorFuncional('USR-VAL-001', 'ID de orden requerido');

            // Upsert in Produccion
            $stmt = $pdo->prepare("
                INSERT INTO Produccion (id_orden, estado_avance, fecha_actualizacion)
                VALUES (?, ?, NOW())
                ON DUPLICATE KEY UPDATE estado_avance = VALUES(estado_avance), fecha_actualizacion = NOW()
            ");
            $stmt->execute([$idOrden, $estadoAvance]);

            jsonResponse(true, ['id_orden' => $idOrden, 'estado_avance' => $estadoAvance], "Fase actualizada a {$estadoAvance}");
            break;

        default:
            jsonResponse(false, null, 'Método no soportado', 405);
    }
} catch (PDOException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    GestorErrores::manejarExcepcionPdo($e);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    GestorErrores::manejarExcepcionSistema($e);
}
