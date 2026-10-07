<?php
/**
 * API: Ajustes Rápidos de Inventario y Merma
 * Endpoint: /api/inventario.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("
                SELECT inv.*, p.descripcion, p.tipo, p.unidad_medida, p.precio_unitario
                FROM Productos_inventario inv
                JOIN Productos p ON inv.id_codigo = p.id_codigo
                ORDER BY inv.existencias ASC
            ");
            jsonResponse(true, $stmt->fetchAll());
            break;

        case 'POST':
        case 'PUT':
            $input = getJsonInput();
            $idCodigo = (int)($input['id_codigo'] ?? 0);
            $tipoMovimiento = strtoupper($input['tipo_movimiento'] ?? 'ENTRADA');
            $cantidad = (int)($input['cantidad'] ?? 0);

            if (!$idCodigo || $cantidad <= 0) {
                responderErrorFuncional('USR-VAL-001', 'Código de producto y cantidad positiva requeridos');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("SELECT existencias, merma FROM Productos_inventario WHERE id_codigo = ? FOR UPDATE");
            $stmt->execute([$idCodigo]);
            $inv = $stmt->fetch();

            if (!$inv) {
                $existencias = 0;
                $merma = 0;
                $pdo->prepare("INSERT INTO Productos_inventario (id_codigo, existencias, merma, fecha_actualizacion) VALUES (?, 0, 0, NOW())")->execute([$idCodigo]);
            } else {
                $existencias = (int)$inv['existencias'];
                $merma = (int)$inv['merma'];
            }

            if ($tipoMovimiento === 'ENTRADA') {
                $existencias += $cantidad;
            } elseif ($tipoMovimiento === 'SALIDA') {
                $existencias = max(0, $existencias - $cantidad);
            } elseif ($tipoMovimiento === 'MERMA') {
                $existencias = max(0, $existencias - $cantidad);
                $merma += $cantidad;
            }

            $updateStmt = $pdo->prepare("
                UPDATE Productos_inventario
                SET existencias = ?, merma = ?, fecha_actualizacion = NOW()
                WHERE id_codigo = ?
            ");
            $updateStmt->execute([$existencias, $merma, $idCodigo]);

            $pdo->commit();
            jsonResponse(true, [
                'id_codigo'   => $idCodigo,
                'existencias' => $existencias,
                'merma'       => $merma
            ], "Ajuste aplicado: {$tipoMovimiento} ({$cantidad})");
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
