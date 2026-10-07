<?php
/**
 * ERP Aplication - CORS and JSON Response Helpers
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

require_once __DIR__ . '/GestorErrores.php';

$metodoPeticion = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Pre-flight OPTIONS request
if ($metodoPeticion === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Retorna una respuesta JSON estructurada conforme a los estándares de nomenclatura
 */
function jsonResponse(bool $success, mixed $data = null, ?string $message = null, int $statusCode = 200, ?string $codigoError = null): void {
    http_response_code($statusCode);
    $response = ['success' => $success];
    if ($codigoError !== null) {
        $response['codigo_error'] = $codigoError;
    }
    if ($message !== null) {
        $response['message'] = $message;
    }
    if ($data !== null) {
        $response['data'] = $data;
    }
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

/**
 * Atajo para responder con error funcional estándar (USR-VAL-xxx)
 */
function responderErrorFuncional(string $codigoError, ?string $mensaje = null, int $statusCode = 400): void {
    GestorErrores::responderErrorFuncional($codigoError, $mensaje, $statusCode);
}

/**
 * Atajo para responder con error técnico estándar (ERR-xxx-xxxx)
 */
function responderErrorTecnico(string $codigoError, ?string $detalleTecnico = null, int $statusCode = 500): void {
    GestorErrores::responderErrorTecnico($codigoError, $detalleTecnico, $statusCode);
}

/**
 * Lee y decodifica el cuerpo de la petición HTTP (JSON payload)
 */
function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (empty($raw)) {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
