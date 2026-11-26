<?php
/**
 * API: Proveedores, Órdenes de Compra y Facturas de Proveedores
 * Endpoint: /api/proveedores.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $type = $_GET['type'] ?? 'directorio';

            if ($type === 'pedidos') {
                // Return supplier purchase orders with progress
                $stmt = $pdo->query("
                    SELECT pp.*, prv.nombre_comercial AS proveedor_nombre,
                           prod.descripcion AS producto_descripcion, prod.unidad_medida, prod.precio_unitario
                    FROM Proveedores_pedidos pp
                    JOIN Proveedores prv ON pp.id_proveedor = prv.id_proveedor
                    JOIN Productos prod ON pp.id_codigo = prod.id_codigo
                    ORDER BY pp.id_folio DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            } elseif ($type === 'facturas') {
                // Return supplier purchase invoices
                $stmt = $pdo->query("
                    SELECT pf.*, pp.id_proveedor, pp.id_codigo, pp.id_pedido,
                           pp.cantidad_solicitada, pp.cantidad_recibida, pp.fecha_recepcion,
                           prv.nombre_comercial AS proveedor_nombre,
                           prod.descripcion AS producto_descripcion
                    FROM Proveedores_facturas pf
                    JOIN Proveedores_pedidos pp ON pf.id_folio = pp.id_folio
                    JOIN Proveedores prv ON pp.id_proveedor = prv.id_proveedor
                    JOIN Productos prod ON pp.id_codigo = prod.id_codigo
                    ORDER BY pf.id_factura_proveedor DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            } else {
                $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
                if ($id) {
                    $stmt = $pdo->prepare("
                        SELECT prv.*,
                               f.id_dato_fiscal, f.rfc, f.nombre_fiscal, f.regimen_fiscal,
                               f.direccion_fiscal, f.codigo_postal, f.email_facturacion,
                               (SELECT COUNT(*) FROM Proveedores_pedidos ped WHERE ped.id_proveedor = prv.id_proveedor) AS total_pedidos
                        FROM Proveedores prv
                        LEFT JOIN Proveedores_datos_fiscales f ON prv.id_proveedor = f.id_proveedor
                        WHERE prv.id_proveedor = ?
                    ");
                    $stmt->execute([$id]);
                    $prov = $stmt->fetch();
                    if (!$prov) {
                        responderErrorFuncional('USR-VAL-002', 'Proveedor no encontrado', 404);
                    }
                    jsonResponse(true, $prov);
                } else {
                    // Default: Directory with fiscal data
                    $stmt = $pdo->query("
                        SELECT prv.*,
                               f.id_dato_fiscal, f.rfc, f.nombre_fiscal, f.regimen_fiscal,
                               f.direccion_fiscal, f.codigo_postal, f.email_facturacion,
                               (SELECT COUNT(*) FROM Proveedores_pedidos ped WHERE ped.id_proveedor = prv.id_proveedor) AS total_pedidos
                        FROM Proveedores prv
                        LEFT JOIN Proveedores_datos_fiscales f ON prv.id_proveedor = f.id_proveedor
                        ORDER BY prv.id_proveedor DESC
                    ");
                    jsonResponse(true, $stmt->fetchAll());
                }
            }
            break;

        case 'POST':
            $input = getJsonInput();
            $action = $input['action'] ?? ($_GET['action'] ?? 'proveedor');

            if ($action === 'recepcion') {
                // Registrar recepción de mercancía
                $folioId = (int)($input['id_folio'] ?? 0);
                $cantRecibir = (float)($input['cantidad'] ?? 0);
                if (!$folioId || $cantRecibir <= 0) {
                    responderErrorFuncional('USR-VAL-001', 'Folio y cantidad positiva requeridos');
                }

                $pdo->beginTransaction();

                $stmt = $pdo->prepare("SELECT id_codigo, cantidad_solicitada, cantidad_recibida FROM Proveedores_pedidos WHERE id_folio = ? FOR UPDATE");
                $stmt->execute([$folioId]);
                $ped = $stmt->fetch();
                if (!$ped) responderErrorFuncional('USR-VAL-002', 'Pedido a proveedor no encontrado', 404);

                $nuevaRecibida = (float)$ped['cantidad_recibida'] + $cantRecibir;
                $pdo->prepare("
                    UPDATE Proveedores_pedidos
                    SET cantidad_recibida = ?, fecha_recepcion = CURRENT_DATE()
                    WHERE id_folio = ?
                ")->execute([$nuevaRecibida, $folioId]);

                // Incrementar inventario físico automáticamente
                $idCodigo = (int)$ped['id_codigo'];
                $pdo->prepare("
                    INSERT INTO Productos_inventario (id_codigo, existencias, merma, fecha_actualizacion)
                    VALUES (?, ?, 0, NOW())
                    ON DUPLICATE KEY UPDATE existencias = existencias + VALUES(existencias), fecha_actualizacion = NOW()
                ")->execute([$idCodigo, (int)$cantRecibir]);

                $pdo->commit();
                jsonResponse(true, ['id_folio' => $folioId, 'cantidad_recibida' => $nuevaRecibida], 'Recepción registrada e ingresada al inventario');
            } elseif ($action === 'pedido') {
                // Crear orden de compra
                $provId = (int)($input['id_proveedor'] ?? 0);
                $prodId = (int)($input['id_codigo'] ?? 0);
                $pedId = (int)($input['id_pedido'] ?? 0);
                $cant = (float)($input['cantidad_solicitada'] ?? 1);

                if (!$provId || !$prodId || !$pedId) {
                    responderErrorFuncional('USR-VAL-001', 'Proveedor, producto y pedido comercial requeridos');
                }

                $stmt = $pdo->prepare("
                    INSERT INTO Proveedores_pedidos (id_proveedor, id_codigo, id_pedido, cantidad_solicitada, cantidad_recibida)
                    VALUES (?, ?, ?, ?, 0.00)
                ");
                $stmt->execute([$provId, $prodId, $pedId, $cant]);
                $folioId = (int)$pdo->lastInsertId();

                jsonResponse(true, ['id_folio' => $folioId], 'Orden de compra a proveedor generada', 201);
            } elseif ($action === 'factura') {
                $folioId = (int)($input['id_folio'] ?? 0);
                $detalle = trim((string)($input['detalle_factura'] ?? ''));
                if (!$folioId || $detalle === '') {
                    responderErrorFuncional('USR-VAL-001', 'Orden de compra y detalle de factura requeridos');
                }

                $stmt = $pdo->prepare("
                    INSERT INTO Proveedores_facturas (id_folio, detalle_factura)
                    VALUES (?, ?)
                ");
                $stmt->execute([$folioId, $detalle]);
                $facturaId = (int)$pdo->lastInsertId();

                jsonResponse(true, ['id_factura_proveedor' => $facturaId], 'Factura de proveedor registrada con éxito', 201);
            } else {
                // Crear nuevo proveedor y sus datos fiscales
                if (empty($input['nombre_comercial'])) {
                    responderErrorFuncional('USR-VAL-001', 'El nombre comercial es obligatorio');
                }

                $pdo->beginTransaction();

                $stmt = $pdo->prepare("
                    INSERT INTO Proveedores (nombre_comercial, telefono, email, activo, fecha_alta, fecha_ult_actualizacion)
                    VALUES (?, ?, ?, 1, CURRENT_DATE(), NOW())
                ");
                $stmt->execute([
                    $input['nombre_comercial'],
                    $input['telefono'] ?? null,
                    $input['email'] ?? null
                ]);
                $provId = (int)$pdo->lastInsertId();

                $rfc = strtoupper(trim($input['rfc'] ?? ''));
                if (!empty($rfc)) {
                    $stmtF = $pdo->prepare("
                        INSERT INTO Proveedores_datos_fiscales
                        (id_proveedor, rfc, nombre_fiscal, regimen_fiscal, direccion_fiscal, codigo_postal, email_facturacion)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    ");
                    $stmtF->execute([
                        $provId,
                        $rfc,
                        $input['nombre_fiscal'] ?? $input['nombre_comercial'],
                        $input['regimen_fiscal'] ?? '601 - General de Ley Personas Morales',
                        $input['direccion_fiscal'] ?? null,
                        $input['codigo_postal'] ?? null,
                        $input['email_facturacion'] ?? ($input['email'] ?? null)
                    ]);
                }

                $pdo->commit();
                jsonResponse(true, ['id_proveedor' => $provId], 'Proveedor registrado con éxito', 201);
            }
            break;

        case 'PUT':
            $input = getJsonInput();
            $action = $input['action'] ?? ($_GET['action'] ?? 'proveedor');

            if ($action === 'factura' || isset($input['id_factura_proveedor'])) {
                $facturaId = (int)($input['id_factura_proveedor'] ?? (isset($_GET['id']) ? $_GET['id'] : 0));
                $detalle = trim((string)($input['detalle_factura'] ?? ''));
                if (!$facturaId || $detalle === '') {
                    responderErrorFuncional('USR-VAL-001', 'ID y detalle de factura requeridos');
                }

                $stmt = $pdo->prepare("UPDATE Proveedores_facturas SET detalle_factura = ? WHERE id_factura_proveedor = ?");
                $stmt->execute([$detalle, $facturaId]);

                jsonResponse(true, ['id_factura_proveedor' => $facturaId], 'Factura de proveedor actualizada');
            }

            $provId = (int)($input['id_proveedor'] ?? (isset($_GET['id']) ? $_GET['id'] : 0));
            if (!$provId) responderErrorFuncional('USR-VAL-001', 'ID proveedor requerido');
            if (empty($input['nombre_comercial'])) {
                responderErrorFuncional('USR-VAL-001', 'El nombre comercial es obligatorio');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                UPDATE Proveedores 
                SET nombre_comercial = ?, telefono = ?, email = ?, activo = ?, fecha_ult_actualizacion = NOW()
                WHERE id_proveedor = ?
            ");
            $stmt->execute([
                $input['nombre_comercial'],
                $input['telefono'] ?? null,
                $input['email'] ?? null,
                isset($input['activo']) ? (int)$input['activo'] : 1,
                $provId
            ]);

            $rfc = strtoupper(trim($input['rfc'] ?? ''));
            if (!empty($rfc)) {
                $check = $pdo->prepare("SELECT id_dato_fiscal FROM Proveedores_datos_fiscales WHERE id_proveedor = ?");
                $check->execute([$provId]);
                $existing = $check->fetch();

                if ($existing) {
                    $stmtF = $pdo->prepare("
                        UPDATE Proveedores_datos_fiscales
                        SET rfc = ?, nombre_fiscal = ?, regimen_fiscal = ?, direccion_fiscal = ?, codigo_postal = ?, email_facturacion = ?
                        WHERE id_proveedor = ?
                    ");
                    $stmtF->execute([
                        $rfc,
                        $input['nombre_fiscal'] ?? $input['nombre_comercial'],
                        $input['regimen_fiscal'] ?? '601 - General de Ley Personas Morales',
                        $input['direccion_fiscal'] ?? null,
                        $input['codigo_postal'] ?? null,
                        $input['email_facturacion'] ?? ($input['email'] ?? null),
                        $provId
                    ]);
                } else {
                    $stmtF = $pdo->prepare("
                        INSERT INTO Proveedores_datos_fiscales
                        (id_proveedor, rfc, nombre_fiscal, regimen_fiscal, direccion_fiscal, codigo_postal, email_facturacion)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    ");
                    $stmtF->execute([
                        $provId,
                        $rfc,
                        $input['nombre_fiscal'] ?? $input['nombre_comercial'],
                        $input['regimen_fiscal'] ?? '601 - General de Ley Personas Morales',
                        $input['direccion_fiscal'] ?? null,
                        $input['codigo_postal'] ?? null,
                        $input['email_facturacion'] ?? ($input['email'] ?? null)
                    ]);
                }
            }

            $pdo->commit();
            jsonResponse(true, ['id_proveedor' => $provId], 'Proveedor actualizado correctamente');
            break;

        case 'DELETE':
            $id = (int)(isset($_GET['id']) ? $_GET['id'] : 0);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID requerido para eliminar');
            $pdo->prepare("DELETE FROM Proveedores WHERE id_proveedor = ?")->execute([$id]);
            jsonResponse(true, null, 'Proveedor eliminado');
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
