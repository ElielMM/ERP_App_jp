<?php
/**
 * API: Catálogo de Productos & Inventario
 * Endpoint: /api/productos.php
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
                    SELECT p.*, COALESCE(inv.existencias, 0) AS existencias, COALESCE(inv.merma, 0) AS merma,
                           inv.fecha_actualizacion
                    FROM Productos p
                    LEFT JOIN Productos_inventario inv ON p.id_codigo = inv.id_codigo
                    WHERE p.id_codigo = ?
                ");
                $stmt->execute([$id]);
                $prod = $stmt->fetch();
                if (!$prod) responderErrorFuncional('USR-VAL-002', 'Producto no encontrado', 404);
                jsonResponse(true, $prod);
            } else {
                $stmt = $pdo->query("
                    SELECT p.*, COALESCE(inv.existencias, 0) AS existencias, COALESCE(inv.merma, 0) AS merma,
                           inv.fecha_actualizacion
                    FROM Productos p
                    LEFT JOIN Productos_inventario inv ON p.id_codigo = inv.id_codigo
                    ORDER BY p.id_codigo ASC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            if (empty($input['descripcion'])) {
                responderErrorFuncional('USR-VAL-001', 'La descripción del producto es obligatoria');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                INSERT INTO Productos (descripcion, tipo, unidad_medida, precio_unitario)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['descripcion'],
                $input['tipo'] ?? 'Producto Terminado',
                $input['unidad_medida'] ?? 'Pieza',
                (float)($input['precio_unitario'] ?? 0.00)
            ]);
            $idCodigo = (int)$pdo->lastInsertId();

            // Initialize inventory
            $stmtInv = $pdo->prepare("
                INSERT INTO Productos_inventario (id_codigo, existencias, merma, fecha_actualizacion)
                VALUES (?, ?, ?, NOW())
            ");
            $stmtInv->execute([
                $idCodigo,
                (int)($input['existencias'] ?? 0),
                (int)($input['merma'] ?? 0)
            ]);

            $pdo->commit();
            jsonResponse(true, ['id_codigo' => $idCodigo], 'Producto creado e ingresado a inventario', 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = isset($input['id_codigo']) ? (int)$input['id_codigo'] : (isset($_GET['id']) ? (int)$_GET['id'] : null);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de producto requerido');

            $stmt = $pdo->prepare("
                UPDATE Productos 
                SET descripcion = ?, tipo = ?, unidad_medida = ?, precio_unitario = ?
                WHERE id_codigo = ?
            ");
            $stmt->execute([
                $input['descripcion'] ?? '',
                $input['tipo'] ?? 'Producto Terminado',
                $input['unidad_medida'] ?? 'Pieza',
                (float)($input['precio_unitario'] ?? 0.00),
                $id
            ]);

            jsonResponse(true, ['id_codigo' => $id], 'Producto actualizado');
            break;

        case 'DELETE':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID requerido para eliminar');
            $pdo->prepare("DELETE FROM Productos WHERE id_codigo = ?")->execute([$id]);
            jsonResponse(true, null, 'Producto eliminado');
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
