<?php
/**
 * API: Pedidos Formalizados
 * Endpoint: /api/pedidos.php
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
                    SELECT p.*, c.nombre AS cliente_nombre, c.email AS cliente_email,
                           q.fecha_solicitud,
                           (SELECT COUNT(*) FROM Ordenes_Trabajo ot WHERE ot.id_pedido = p.id_pedido) AS total_ots
                    FROM Pedidos p
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    JOIN Cotizaciones q ON p.id_cotizacion = q.id_cotizacion
                    WHERE p.id_pedido = ?
                ");
                $stmt->execute([$id]);
                $order = $stmt->fetch();
                if (!$order) responderErrorFuncional('USR-VAL-002', 'Pedido no encontrado en el sistema.', 404);
                jsonResponse(true, $order);
            } else {
                $stmt = $pdo->query("
                    SELECT p.*, c.nombre AS cliente_nombre, c.email AS cliente_email,
                           q.fecha_solicitud,
                           (SELECT COUNT(*) FROM Ordenes_Trabajo ot WHERE ot.id_pedido = p.id_pedido) AS total_ots
                    FROM Pedidos p
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    JOIN Cotizaciones q ON p.id_cotizacion = q.id_cotizacion
                    ORDER BY p.id_pedido DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            $cotId = (int)($input['id_cotizacion'] ?? 0);
            if (!$cotId) responderErrorFuncional('USR-VAL-001', 'ID de cotización requerido');

            // Fetch quote details
            $qStmt = $pdo->prepare("SELECT id_cliente FROM Cotizaciones WHERE id_cotizacion = ?");
            $qStmt->execute([$cotId]);
            $clienteId = (int)$qStmt->fetchColumn();

            if (!$clienteId) responderErrorFuncional('USR-VAL-002', 'Cotización no encontrada', 404);

            // Check if already created
            $check = $pdo->prepare("SELECT id_pedido FROM Pedidos WHERE id_cotizacion = ?");
            $check->execute([$cotId]);
            $existing = $check->fetchColumn();
            if ($existing) {
                jsonResponse(true, ['id_pedido' => $existing], 'El pedido para esta cotización ya existía');
            }

            $stmt = $pdo->prepare("
                INSERT INTO Pedidos (id_cotizacion, id_cliente, fecha_aprobacion, estado)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([
                $cotId,
                $clienteId,
                $input['fecha_aprobacion'] ?? date('Y-m-d'),
                $input['estado'] ?? 'En Producción'
            ]);

            $pedidoId = (int)$pdo->lastInsertId();
            jsonResponse(true, ['id_pedido' => $pedidoId], "Pedido formalizado con éxito (PED-{$pedidoId})", 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = isset($input['id_pedido']) ? (int)$input['id_pedido'] : (isset($_GET['id']) ? (int)$_GET['id'] : null);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de pedido requerido');

            $stmt = $pdo->prepare("UPDATE Pedidos SET estado = ? WHERE id_pedido = ?");
            $stmt->execute([$input['estado'] ?? 'En Producción', $id]);
            jsonResponse(true, ['id_pedido' => $id], 'Estado de pedido actualizado');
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
