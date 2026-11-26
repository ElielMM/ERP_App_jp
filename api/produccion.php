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
                SELECT prod.id_produccion,
                       COALESCE(prod.estado_avance, 'Pendiente') AS estado_avance,
                       COALESCE(prod.fecha_actualizacion, ot.fecha_emision) AS fecha_actualizacion,
                       ot.id_orden, ot.fecha_emision, ot.instrucciones,
                       p.id_pedido, c.nombre AS cliente_nombre
                FROM Ordenes_Trabajo ot
                JOIN Pedidos p ON ot.id_pedido = p.id_pedido
                JOIN Clientes c ON p.id_cliente = c.id_cliente
                LEFT JOIN Produccion prod ON ot.id_orden = prod.id_orden
                ORDER BY COALESCE(prod.fecha_actualizacion, ot.fecha_emision) DESC, ot.id_orden DESC
            ");
            jsonResponse(true, $stmt->fetchAll());
            break;

        case 'POST':
        case 'PUT':
            $input = getJsonInput();
            $idOrden = (int)($input['id_orden'] ?? 0);
            $estadoAvance = $input['estado_avance'] ?? 'Pendiente';

            if (!$idOrden) responderErrorFuncional('USR-VAL-001', 'ID de orden requerido');

            $check = $pdo->prepare("SELECT id_produccion FROM Produccion WHERE id_orden = ? LIMIT 1");
            $check->execute([$idOrden]);
            if ($check->fetch()) {
                $stmt = $pdo->prepare("UPDATE Produccion SET estado_avance = ?, fecha_actualizacion = NOW() WHERE id_orden = ?");
                $stmt->execute([$estadoAvance, $idOrden]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO Produccion (id_orden, estado_avance, fecha_actualizacion) VALUES (?, ?, NOW())");
                $stmt->execute([$idOrden, $estadoAvance]);
            }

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
