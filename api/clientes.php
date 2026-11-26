<?php
/**
 * API: Clientes & Datos Fiscales (SAT)
 * Endpoint: /api/clientes.php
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
                    SELECT c.*, 
                           f.id_dato_fiscal, f.tipo_persona, f.tipo, f.rfc, f.nombre_fiscal,
                           f.regimen_fiscal, f.uso_cfdi, f.direccion_fiscal, f.codigo_postal, f.email_facturacion
                    FROM Clientes c
                    LEFT JOIN Clientes_datos_fiscales f ON c.id_cliente = f.id_cliente
                    WHERE c.id_cliente = ?
                ");
                $stmt->execute([$id]);
                $client = $stmt->fetch();
                if (!$client) {
                    responderErrorFuncional('USR-VAL-002', 'Cliente no encontrado', 404);
                }
                jsonResponse(true, $client);
            } else {
                $stmt = $pdo->query("
                    SELECT c.*, 
                           f.id_dato_fiscal, f.tipo_persona, f.tipo, f.rfc, f.nombre_fiscal,
                           f.regimen_fiscal, f.uso_cfdi, f.direccion_fiscal, f.codigo_postal, f.email_facturacion
                    FROM Clientes c
                    LEFT JOIN Clientes_datos_fiscales f ON c.id_cliente = f.id_cliente
                    ORDER BY c.id_cliente DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            if (empty($input['nombre'])) {
                responderErrorFuncional('USR-VAL-001', 'El nombre comercial o razón social es obligatorio');
            }

            $pdo->beginTransaction();

            // 1. Insertar Cliente general
            $stmt = $pdo->prepare("
                INSERT INTO Clientes (nombre, email, telefono, tipo_cliente, prioridad, activo)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['nombre'],
                $input['email'] ?? null,
                $input['telefono'] ?? null,
                $input['tipo_cliente'] ?? 'Corporativo',
                $input['prioridad'] ?? 'Media',
                isset($input['activo']) ? (int)$input['activo'] : 1
            ]);
            $clienteId = (int)$pdo->lastInsertId();

            // 2. Determinar Persona Física vs Moral
            $tipoPersona = !empty($input['tipo_persona']) && in_array($input['tipo_persona'], ['Fisica', 'Moral'])
                ? $input['tipo_persona']
                : (isset($input['tipo']) && (int)$input['tipo'] === 0 ? 'Fisica' : 'Moral');
            $tipoNum = $tipoPersona === 'Fisica' ? 0 : 1;

            // 3. Insertar datos fiscales si se proporcionó RFC
            $rfc = strtoupper(trim($input['rfc'] ?? ''));
            if (!empty($rfc)) {
                $stmtFiscal = $pdo->prepare("
                    INSERT INTO Clientes_datos_fiscales 
                    (id_cliente, tipo_persona, tipo, rfc, nombre_fiscal, regimen_fiscal, uso_cfdi, direccion_fiscal, codigo_postal, email_facturacion)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                $stmtFiscal->execute([
                    $clienteId,
                    $tipoPersona,
                    $tipoNum,
                    $rfc,
                    $input['nombre_fiscal'] ?? $input['nombre'],
                    $input['regimen_fiscal'] ?? null,
                    $input['uso_cfdi'] ?? 'G03',
                    $input['direccion_fiscal'] ?? null,
                    $input['codigo_postal'] ?? null,
                    $input['email_facturacion'] ?? ($input['email'] ?? null)
                ]);
            }

            $pdo->commit();
            jsonResponse(true, ['id_cliente' => $clienteId], 'Cliente registrado exitosamente con datos fiscales', 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = isset($input['id_cliente']) ? (int)$input['id_cliente'] : (isset($_GET['id']) ? (int)$_GET['id'] : null);
            if (!$id) {
                responderErrorFuncional('USR-VAL-001', 'ID de cliente requerido para actualizar');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                UPDATE Clientes 
                SET nombre = ?, email = ?, telefono = ?, tipo_cliente = ?, prioridad = ?, activo = ?
                WHERE id_cliente = ?
            ");
            $stmt->execute([
                $input['nombre'] ?? '',
                $input['email'] ?? null,
                $input['telefono'] ?? null,
                $input['tipo_cliente'] ?? 'Corporativo',
                $input['prioridad'] ?? 'Media',
                isset($input['activo']) ? (int)$input['activo'] : 1,
                $id
            ]);

            // Actualizar o insertar Clientes_datos_fiscales
            $tipoPersona = !empty($input['tipo_persona']) && in_array($input['tipo_persona'], ['Fisica', 'Moral'])
                ? $input['tipo_persona']
                : (isset($input['tipo']) && (int)$input['tipo'] === 0 ? 'Fisica' : 'Moral');
            $tipoNum = $tipoPersona === 'Fisica' ? 0 : 1;
            $rfc = strtoupper(trim($input['rfc'] ?? ''));

            if (!empty($rfc)) {
                $check = $pdo->prepare("SELECT id_dato_fiscal FROM Clientes_datos_fiscales WHERE id_cliente = ?");
                $check->execute([$id]);
                $existing = $check->fetch();

                if ($existing) {
                    $stmtFiscal = $pdo->prepare("
                        UPDATE Clientes_datos_fiscales
                        SET tipo_persona = ?, tipo = ?, rfc = ?, nombre_fiscal = ?, regimen_fiscal = ?,
                            uso_cfdi = ?, direccion_fiscal = ?, codigo_postal = ?, email_facturacion = ?
                        WHERE id_cliente = ?
                    ");
                    $stmtFiscal->execute([
                        $tipoPersona,
                        $tipoNum,
                        $rfc,
                        $input['nombre_fiscal'] ?? $input['nombre'],
                        $input['regimen_fiscal'] ?? null,
                        $input['uso_cfdi'] ?? 'G03',
                        $input['direccion_fiscal'] ?? null,
                        $input['codigo_postal'] ?? null,
                        $input['email_facturacion'] ?? ($input['email'] ?? null),
                        $id
                    ]);
                } else {
                    $stmtFiscal = $pdo->prepare("
                        INSERT INTO Clientes_datos_fiscales 
                        (id_cliente, tipo_persona, tipo, rfc, nombre_fiscal, regimen_fiscal, uso_cfdi, direccion_fiscal, codigo_postal, email_facturacion)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ");
                    $stmtFiscal->execute([
                        $id,
                        $tipoPersona,
                        $tipoNum,
                        $rfc,
                        $input['nombre_fiscal'] ?? $input['nombre'],
                        $input['regimen_fiscal'] ?? null,
                        $input['uso_cfdi'] ?? 'G03',
                        $input['direccion_fiscal'] ?? null,
                        $input['codigo_postal'] ?? null,
                        $input['email_facturacion'] ?? ($input['email'] ?? null)
                    ]);
                }
            }

            $pdo->commit();
            jsonResponse(true, ['id_cliente' => $id], 'Cliente actualizado correctamente');
            break;

        case 'DELETE':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if (!$id) {
                responderErrorFuncional('USR-VAL-001', 'ID de cliente requerido para eliminar');
            }
            $stmt = $pdo->prepare("DELETE FROM Clientes WHERE id_cliente = ?");
            $stmt->execute([$id]);
            jsonResponse(true, null, 'Cliente eliminado correctamente');
            break;

        default:
            jsonResponse(false, null, 'Método HTTP no soportado', 405);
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
