<?php
/**
 * API: Panel de Aprobaciones de Supervisión
 * Endpoint: /api/aprobaciones.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("
                SELECT a.*, q.fecha_solicitud, q.estado AS cotizacion_estado,
                       c.id_cliente, c.nombre AS cliente_nombre, c.tipo_cliente,
                       (SELECT COUNT(*) FROM Propuestas_Diseno p WHERE p.id_cotizacion = q.id_cotizacion) AS total_propuestas,
                       (SELECT id_pedido FROM Pedidos ped WHERE ped.id_cotizacion = q.id_cotizacion LIMIT 1) AS id_pedido_generado
                FROM Aprobaciones a
                JOIN Cotizaciones q ON a.id_cotizacion = q.id_cotizacion
                JOIN Clientes c ON q.id_cliente = c.id_cliente
                ORDER BY a.id_aprobacion DESC
            ");
            jsonResponse(true, $stmt->fetchAll());
            break;

        case 'POST':
        case 'PUT':
            $input = getJsonInput();
            $idCotizacion = (int)($input['id_cotizacion'] ?? 0);
            $idAprobacion = (int)($input['id_aprobacion'] ?? 0);

            if (!$idCotizacion && !$idAprobacion) {
                responderErrorFuncional('USR-VAL-001', 'ID de cotización o aprobación requerido');
            }

            $resultado = $input['resultado'] ?? 'Aprobada';
            $observaciones = $input['observaciones'] ?? '';
            $fecha = $input['fecha_evaluacion'] ?? date('Y-m-d');

            $pdo->beginTransaction();

            if ($idAprobacion) {
                $stmt = $pdo->prepare("
                    UPDATE Aprobaciones 
                    SET resultado = ?, observaciones = ?, fecha_evaluacion = ?
                    WHERE id_aprobacion = ?
                ");
                $stmt->execute([$resultado, $observaciones, $fecha, $idAprobacion]);

                $cotStmt = $pdo->prepare("SELECT id_cotizacion FROM Aprobaciones WHERE id_aprobacion = ?");
                $cotStmt->execute([$idAprobacion]);
                $idCotizacion = (int)$cotStmt->fetchColumn();
            } else {
                // Upsert by id_cotizacion
                $stmt = $pdo->prepare("
                    INSERT INTO Aprobaciones (id_cotizacion, resultado, observaciones, fecha_evaluacion)
                    VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE resultado = VALUES(resultado), observaciones = VALUES(observaciones), fecha_evaluacion = VALUES(fecha_evaluacion)
                ");
                $stmt->execute([$idCotizacion, $resultado, $observaciones, $fecha]);
            }

            // Sync status to Cotizaciones
            if ($idCotizacion) {
                $pdo->prepare("UPDATE Cotizaciones SET estado = ? WHERE id_cotizacion = ?")->execute([$resultado, $idCotizacion]);
            }

            $pdo->commit();
            jsonResponse(true, ['id_cotizacion' => $idCotizacion, 'resultado' => $resultado], "Dictamen registrado: {$resultado}");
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
