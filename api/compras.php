<?php
/**
 * API: Compras y Logística de Suministros
 * Endpoint: /api/compras.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("
                SELECT cl.*, ot.id_pedido, c.nombre AS cliente_nombre
                FROM Compras_Logistica cl
                JOIN Ordenes_Trabajo ot ON cl.id_orden = ot.id_orden
                JOIN Pedidos p ON ot.id_pedido = p.id_pedido
                JOIN Clientes c ON p.id_cliente = c.id_cliente
                ORDER BY cl.id_suministro DESC
            ");
            jsonResponse(true, $stmt->fetchAll());
            break;

        case 'POST':
            $input = getJsonInput();
            $ordenId = (int)($input['id_orden'] ?? 0);
            if (!$ordenId) responderErrorFuncional('USR-VAL-001', 'ID de orden requerido');

            $stmt = $pdo->prepare("
                INSERT INTO Compras_Logistica (id_orden, descripcion, estado_entrega)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([
                $ordenId,
                $input['descripcion'] ?? 'Insumo para taller',
                $input['estado_entrega'] ?? 'Pendiente'
            ]);
            $id = (int)$pdo->lastInsertId();
            jsonResponse(true, ['id_suministro' => $id], 'Insumo logístico registrado', 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = (int)($input['id_suministro'] ?? (isset($_GET['id']) ? $_GET['id'] : 0));
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de suministro requerido');

            $stmt = $pdo->prepare("UPDATE Compras_Logistica SET estado_entrega = ? WHERE id_suministro = ?");
            $stmt->execute([$input['estado_entrega'] ?? 'Recibido', $id]);
            jsonResponse(true, ['id_suministro' => $id], 'Estado de entrega actualizado');
            break;

        case 'DELETE':
            $id = (int)(isset($_GET['id']) ? $_GET['id'] : 0);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID requerido para eliminar');
            $pdo->prepare("DELETE FROM Compras_Logistica WHERE id_suministro = ?")->execute([$id]);
            jsonResponse(true, null, 'Insumo eliminado');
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
