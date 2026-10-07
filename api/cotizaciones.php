<?php
/**
 * API: Cotizaciones & Propuestas de Diseño
 * Endpoint: /api/cotizaciones.php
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
                // Get quote with client info
                $stmt = $pdo->prepare("
                    SELECT q.*, c.nombre AS cliente_nombre, c.email AS cliente_email, c.telefono AS cliente_telefono,
                           f.rfc, f.regimen_fiscal, f.tipo_persona
                    FROM Cotizaciones q
                    JOIN Clientes c ON q.id_cliente = c.id_cliente
                    LEFT JOIN Clientes_datos_fiscales f ON c.id_cliente = f.id_cliente
                    WHERE q.id_cotizacion = ?
                ");
                $stmt->execute([$id]);
                $quote = $stmt->fetch();
                if (!$quote) {
                    responderErrorFuncional('USR-VAL-002', 'Cotización no encontrada en el sistema.', 404);
                }

                // Get proposals
                $stmtProp = $pdo->prepare("SELECT * FROM Propuestas_Diseno WHERE id_cotizacion = ? ORDER BY id_diseno ASC");
                $stmtProp->execute([$id]);
                $quote['propuestas'] = $stmtProp->fetchAll();

                // Get approval if exists
                $stmtApp = $pdo->prepare("SELECT * FROM Aprobaciones WHERE id_cotizacion = ?");
                $stmtApp->execute([$id]);
                $quote['aprobacion'] = $stmtApp->fetch() ?: null;

                jsonResponse(true, $quote);
            } else {
                // List all quotes with summary
                $stmt = $pdo->query("
                    SELECT q.*, c.nombre AS cliente_nombre,
                           (SELECT COUNT(*) FROM Propuestas_Diseno p WHERE p.id_cotizacion = q.id_cotizacion) AS total_propuestas,
                           a.resultado AS aprobacion_resultado, a.fecha_evaluacion
                    FROM Cotizaciones q
                    JOIN Clientes c ON q.id_cliente = c.id_cliente
                    LEFT JOIN Aprobaciones a ON q.id_cotizacion = a.id_cotizacion
                    ORDER BY q.id_cotizacion DESC
                ");
                jsonResponse(true, $stmt->fetchAll());
            }
            break;

        case 'POST':
            $input = getJsonInput();
            $action = $input['action'] ?? ($_GET['action'] ?? null);

            // Sub-action: Add design proposal
            if ($action === 'propuesta') {
                $cotId = (int)($input['id_cotizacion'] ?? 0);
                if (!$cotId) responderErrorFuncional('USR-VAL-001', 'ID de cotización requerido para registrar propuesta.');

                $stmt = $pdo->prepare("
                    INSERT INTO Propuestas_Diseno (id_cotizacion, version, detalles)
                    VALUES (?, ?, ?)
                ");
                $stmt->execute([
                    $cotId,
                    $input['version'] ?? 'v1.0',
                    $input['detalles'] ?? 'Nueva propuesta técnica'
                ]);
                jsonResponse(true, ['id_diseno' => $pdo->lastInsertId()], 'Propuesta de diseño agregada', 201);
            }

            // Normal Quote Creation
            if (empty($input['id_cliente'])) {
                responderErrorFuncional('USR-VAL-001', 'El cliente es obligatorio para generar la cotización.');
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("
                INSERT INTO Cotizaciones (id_cliente, fecha_solicitud, estado)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([
                (int)$input['id_cliente'],
                $input['fecha_solicitud'] ?? date('Y-m-d'),
                $input['estado'] ?? 'Enviada'
            ]);
            $cotizacionId = (int)$pdo->lastInsertId();

            // Insert initial design proposal
            $stmtProp = $pdo->prepare("
                INSERT INTO Propuestas_Diseno (id_cotizacion, version, detalles)
                VALUES (?, ?, ?)
            ");
            $stmtProp->execute([
                $cotizacionId,
                $input['version'] ?? 'v1.0',
                $input['detalles'] ?? 'Propuesta técnica inicial'
            ]);

            // Create initial evaluation pending record in Aprobaciones
            $stmtApp = $pdo->prepare("
                INSERT INTO Aprobaciones (id_cotizacion, resultado, observaciones, fecha_evaluacion)
                VALUES (?, ?, ?, ?)
            ");
            $stmtApp->execute([
                $cotizacionId,
                'Pendiente',
                $input['observaciones'] ?? 'Recién ingresada para revisión de costos y viabilidad.',
                $input['fecha_solicitud'] ?? date('Y-m-d')
            ]);

            $pdo->commit();
            jsonResponse(true, ['id_cotizacion' => $cotizacionId], 'Cotización creada con éxito', 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = isset($input['id_cotizacion']) ? (int)$input['id_cotizacion'] : (isset($_GET['id']) ? (int)$_GET['id'] : null);
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de cotización requerido para actualizar');

            $stmt = $pdo->prepare("UPDATE Cotizaciones SET estado = ? WHERE id_cotizacion = ?");
            $stmt->execute([$input['estado'] ?? 'Enviada', $id]);
            jsonResponse(true, ['id_cotizacion' => $id], 'Estado de cotización actualizado');
            break;

        case 'DELETE':
            $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
            if (!$id) responderErrorFuncional('USR-VAL-001', 'ID de cotización requerido para eliminar');

            $pdo->beginTransaction();
            $pdo->prepare("DELETE FROM Propuestas_Diseno WHERE id_cotizacion = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM Aprobaciones WHERE id_cotizacion = ?")->execute([$id]);
            $pdo->prepare("DELETE FROM Cotizaciones WHERE id_cotizacion = ?")->execute([$id]);
            $pdo->commit();

            jsonResponse(true, null, 'Cotización eliminada correctamente');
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
