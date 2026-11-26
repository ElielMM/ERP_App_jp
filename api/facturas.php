<?php
/**
 * API: Facturación y Comprobantes Fiscales
 * Endpoint: /api/facturas.php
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
                    SELECT fc.*, p.id_cotizacion, c.id_cliente, c.nombre AS cliente_nombre,
                           f.tipo_persona, f.rfc, f.nombre_fiscal, f.regimen_fiscal, f.uso_cfdi, f.direccion_fiscal, f.codigo_postal
                    FROM Factura_cabecero fc
                    JOIN Pedidos p ON fc.id_pedido = p.id_pedido
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    JOIN Clientes_datos_fiscales f ON fc.id_dato_fiscal = f.id_dato_fiscal
                    WHERE fc.id_factura = ?
                ");
                $stmt->execute([$id]);
                $factura = $stmt->fetch();
                if (!$factura) responderErrorFuncional('USR-VAL-002', 'Factura no encontrada', 404);

                // Fetch detail items
                $stmtDet = $pdo->prepare("
                    SELECT fd.*, prod.descripcion, prod.unidad_medida, prod.tipo
                    FROM Factura_detalle fd
                    JOIN Productos prod ON fd.id_codigo = prod.id_codigo
                    WHERE fd.id_factura = ?
                ");
                $stmtDet->execute([$id]);
                $factura['partidas'] = $stmtDet->fetchAll();

                jsonResponse(true, $factura);
            } else {
                $stmt = $pdo->query("
                    SELECT fc.*, p.id_cotizacion, c.nombre AS cliente_nombre,
                           f.tipo_persona, f.rfc, f.nombre_fiscal,
                           (SELECT COUNT(*) FROM Factura_detalle fd WHERE fd.id_factura = fc.id_factura) AS total_conceptos
                    FROM Factura_cabecero fc
                    JOIN Pedidos p ON fc.id_pedido = p.id_pedido
                    JOIN Clientes c ON p.id_cliente = c.id_cliente
                    JOIN Clientes_datos_fiscales f ON fc.id_dato_fiscal = f.id_dato_fiscal
                    ORDER BY fc.id_factura DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            $pedidoId = (int)($input['id_pedido'] ?? 0);
            $datoFiscalId = (int)($input['id_dato_fiscal'] ?? 0);
            $montoTotal = (float)($input['monto_total'] ?? 0.00);
            $partidas = $input['partidas'] ?? [];
            $fechaInput = trim((string)($input['fecha_emision'] ?? ''));

            if (!$pedidoId || !$datoFiscalId) {
                responderErrorFuncional('USR-VAL-001', 'Pedido y datos fiscales requeridos para facturar');
            }
            if (empty($partidas) || !is_array($partidas)) {
                responderErrorFuncional('USR-VAL-001', 'La factura debe incluir al menos una partida');
            }
            if ($montoTotal <= 0) {
                responderErrorFuncional('USR-VAL-006', 'El monto total de la factura debe ser mayor a cero');
            }

            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaInput)) {
                $fechaEmision = $fechaInput . ' ' . date('H:i:s');
            } elseif (preg_match('/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/', $fechaInput)) {
                $fechaEmision = str_replace('T', ' ', $fechaInput);
                if (strlen($fechaEmision) === 16) {
                    $fechaEmision .= ':00';
                }
            } else {
                $fechaEmision = date('Y-m-d H:i:s');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                INSERT INTO Factura_cabecero (id_pedido, id_dato_fiscal, monto_total, fecha_emision)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([$pedidoId, $datoFiscalId, $montoTotal, $fechaEmision]);
            $facturaId = (int)$pdo->lastInsertId();

            $stmtDet = $pdo->prepare("
                INSERT INTO Factura_detalle (id_factura, id_codigo, precio_unitario, descuento)
                VALUES (?, ?, ?, ?)
            ");
            foreach ($partidas as $item) {
                $stmtDet->execute([
                    $facturaId,
                    (int)$item['id_codigo'],
                    (float)($item['precio_unitario'] ?? 0.00),
                    (float)($item['descuento'] ?? 0.00)
                ]);
            }

            $pdo->commit();
            jsonResponse(true, ['id_factura' => $facturaId], "Factura fiscal emitida exitosamente (FAC-{$facturaId})", 201);
            break;

        case 'DELETE':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de factura requerido para cancelar');

            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM Factura_detalle WHERE id_factura = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM Factura_cabecero WHERE id_factura = ?")->execute([$id]);
            $pdo->commit();

            jsonResponse(true, null, 'Factura cancelada y eliminada');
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
