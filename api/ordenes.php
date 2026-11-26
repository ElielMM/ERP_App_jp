<?php
/**
 * API: Órdenes de Trabajo (OT)
 * Endpoint: /api/ordenes.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if ($id) {
                $stmt = $pdo->prepare("
                    SELECT ot.*, p.estado AS pedido_estado, c.nombre AS cliente_nombre,
                           prod.id_produccion, prod.estado_avance, prod.fecha_actualizacion
                    FROM Ordenes_Trabajo ot
                    JOIN Pedidos p ON ot.id_pedido = p.id_pedido
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    LEFT JOIN Produccion prod ON ot.id_orden = prod.id_orden
                    WHERE ot.id_orden = ?
                ");
                $stmt->execute([$id]);
                $ot = $stmt->fetch();
                if (!$ot) responderErrorFuncional('USR-VAL-002', 'Orden no encontrada', 404);

                // Fetch supplies for this work order
                $stmtCl = $pdo->prepare("SELECT * FROM Compras_Logistica WHERE id_orden = ?");
                $stmtCl->execute([$id]);
                $ot['suministros'] = $stmtCl->fetchAll();

                jsonResponse(true, $ot);
            } else {
                $stmt = $pdo->query("
                    SELECT ot.*, p.estado AS pedido_estado, c.nombre AS cliente_nombre,
                           prod.id_produccion, COALESCE(prod.estado_avance, 'Pendiente') AS estado_avance, prod.fecha_actualizacion,
                           (SELECT COUNT(*) FROM Compras_Logistica cl WHERE cl.id_orden = ot.id_orden) AS total_suministros
                    FROM Ordenes_Trabajo ot
                    JOIN Pedidos p ON ot.id_pedido = p.id_pedido
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    LEFT JOIN Produccion prod ON ot.id_orden = prod.id_orden
                    ORDER BY ot.id_orden DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            $pedidoId = (int)($input['id_pedido'] ?? 0);
            if (!$pedidoId) responderErrorFuncional('USR-VAL-001', 'ID de pedido requerido');

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                INSERT INTO Ordenes_Trabajo (id_pedido, fecha_emision, instrucciones)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([
                $pedidoId,
                $input['fecha_emision'] ?? date('Y-m-d'),
                $input['instrucciones'] ?? 'Instrucciones técnicas de fabricación'
            ]);
            $ordenId = (int)$pdo->lastInsertId();

            // Initialize Produccion state record
            $estadoAvance = $input['estado_avance'] ?? 'Pendiente';
            $stmtProd = $pdo->prepare("
                INSERT INTO Produccion (id_orden, estado_avance, fecha_actualizacion)
                VALUES (?, ?, NOW())
            ");
            $stmtProd->execute([$ordenId, $estadoAvance]);

            // Update pedido state
            $pdo->prepare("UPDATE Pedidos SET estado = 'En Producción' WHERE id_pedido = ?")->execute([$pedidoId]);

            $pdo->commit();
            jsonResponse(true, ['id_orden' => $ordenId], "Orden de Trabajo OT-{$ordenId} emitida con éxito", 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = isset($input['id_orden']) ? (int)$input['id_orden'] : (isset($_GET['id']) ? (int)$_GET['id'] : null);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de orden requerido');

            $pdo->beginTransaction();

            $stmtActual = $pdo->prepare("SELECT id_pedido, fecha_emision, instrucciones FROM Ordenes_Trabajo WHERE id_orden = ?");
            $stmtActual->execute([$id]);
            $actual = $stmtActual->fetch();
            if (!$actual) {
                $pdo->rollBack();
                responderErrorFuncional('USR-VAL-002', 'Orden de trabajo no encontrada', 404);
            }

            $idPedido = !empty($input['id_pedido']) ? (int)$input['id_pedido'] : (int)$actual['id_pedido'];
            $fechaEmision = !empty($input['fecha_emision']) ? $input['fecha_emision'] : $actual['fecha_emision'];
            $instrucciones = array_key_exists('instrucciones', $input) ? $input['instrucciones'] : $actual['instrucciones'];

            $stmt = $pdo->prepare("UPDATE Ordenes_Trabajo SET id_pedido = ?, fecha_emision = ?, instrucciones = ? WHERE id_orden = ?");
            $stmt->execute([$idPedido, $fechaEmision, $instrucciones, $id]);

            if (isset($input['estado_avance'])) {
                $check = $pdo->prepare("SELECT id_produccion FROM Produccion WHERE id_orden = ? LIMIT 1");
                $check->execute([$id]);
                if ($check->fetch()) {
                    $pdo->prepare("UPDATE Produccion SET estado_avance = ?, fecha_actualizacion = NOW() WHERE id_orden = ?")
                        ->execute([$input['estado_avance'], $id]);
                } else {
                    $pdo->prepare("INSERT INTO Produccion (id_orden, estado_avance, fecha_actualizacion) VALUES (?, ?, NOW())")
                        ->execute([$id, $input['estado_avance']]);
                }
            }

            $pdo->commit();
            jsonResponse(true, ['id_orden' => $id], 'Orden actualizada');
            break;

        case 'DELETE':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID requerido para eliminar');

            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM Compras_Logistica WHERE id_orden = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM Produccion WHERE id_orden = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM Ordenes_Trabajo WHERE id_orden = ?")->execute([$id]);
            $pdo->commit();

            jsonResponse(true, null, 'Orden eliminada');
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
