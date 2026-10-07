<?php
/**
 * ERP Aplication - Gestor de Errores y Nomenclatura Estándar
 * Cumple estrictamente con las especificaciones de 'estandaresYnomenclatura.md'.
 */

class GestorErrores {
    // ========================================================
    // 3.1 Catálogo de Errores Funcionales (Visibles al Usuario)
    // ========================================================
    public const G_ERRORES_FUNCIONALES = [
        'USR-VAL-001' => 'Por favor, complete todos los campos obligatorios antes de continuar.',
        'USR-VAL-002' => 'Código no registrado en el sistema. Verifique e intente nuevamente.',
        'USR-VAL-003' => 'El correo electrónico o formato ingresado no es válido.',
        'USR-VAL-004' => 'Usuario o contraseña incorrectos. Intente de nuevo.',
        'USR-VAL-005' => 'El número de identificación ingresado ya se encuentra registrado.',
        'USR-VAL-006' => 'El monto solicitado excede el límite permitido para esta cuenta.'
    ];

    // ========================================================
    // 3.2 Catálogo de Errores Técnicos y del Sistema
    // ========================================================
    public const G_MENSAJE_GENERICO_SOPORTE = 'Ha ocurrido un inconveniente técnico. Por favor contacte a soporte e indique el código: %s';

    public const G_ERRORES_TECNICOS = [
        'ERR-DB-5001'   => 'Error de conexión: Servidor de base de datos inalcanzable (Timeout / Host down).',
        'ERR-DB-5002'   => 'Violación de restricción de llave foránea o integridad referencial en query SQL.',
        'ERR-DB-5003'   => 'Bloqueo o interbloqueo de transacción (Deadlock detectado).',
        'ERR-AUTH-4001' => 'Token JWT inválido, manipulado o firma corrupta.',
        'ERR-AUTH-4002' => 'Token de sesión expirado en middleware de autenticación.',
        'ERR-AUTH-4003' => 'Permisos insuficientes (Rol no autorizado para acceder al recurso).',
        'ERR-INT-6001'  => 'Timeout al consumir API externa de facturación / pasarela de pago.',
        'ERR-INT-6002'  => 'Respuesta HTTP 5xx recibida desde servicio externo dependiente.',
        'ERR-SYS-7001'  => 'Error de escritura en disco: Sin espacio disponible o permisos denegados.',
        'ERR-SYS-7002'  => 'Excepción no controlada (NullPointerException / Undefined index / Falla no prevista).',
        'ERR-SYS-7003'  => 'Sobrecarga de memoria / Límite de recursos excedido.'
    ];

    /**
     * Responde con un error funcional estructurado hacia el cliente
     */
    public static function responderErrorFuncional(string $codigoError, ?string $mensajeDetalle = null, int $codigoHttp = 400): void {
        $mensajeBase = self::G_ERRORES_FUNCIONALES[$codigoError] ?? 'Error de validación en la solicitud.';
        $mensajeFinal = $mensajeDetalle !== null ? "{$mensajeBase} ({$mensajeDetalle})" : $mensajeBase;

        http_response_code($codigoHttp);
        echo json_encode([
            'success'      => false,
            'codigo_error' => $codigoError,
            'message'      => $mensajeFinal,
            'data'         => null
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }

    /**
     * Responde con un error técnico estandarizado, ocultando detalles internos
     * y registrando la traza real de forma privada en el log interno del servidor.
     */
    public static function responderErrorTecnico(string $codigoError, ?string $detalleTecnicoPrivado = null, int $codigoHttp = 500): void {
        $descripcionInterna = self::G_ERRORES_TECNICOS[$codigoError] ?? 'Falla técnica no clasificada.';
        
        // Registro privado en log interno (Seguridad y Privacidad: Sección 2.1)
        $registroLog = sprintf(
            "[%s] [%s] %s | Detalle: %s",
            date('Y-m-d H:i:s'),
            $codigoError,
            $descripcionInterna,
            $detalleTecnicoPrivado ?: 'Sin información adicional'
        );
        error_log($registroLog);

        // Mensaje genérico hacia el usuario final (Sección 3.2: Regla de visualización)
        $mensajeUsuario = sprintf(self::G_MENSAJE_GENERICO_SOPORTE, $codigoError);

        http_response_code($codigoHttp);
        echo json_encode([
            'success'      => false,
            'codigo_error' => $codigoError,
            'message'      => $mensajeUsuario,
            'data'         => null
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }

    /**
     * Manejador especializado para excepciones PDO / Base de Datos
     */
    public static function manejarExcepcionPdo(PDOException $e): void {
        $codigoErrorSql = (int)($e->errorInfo[1] ?? $e->getCode());
        $estadoSql = (string)($e->errorInfo[0] ?? '');
        $mensajeTecnico = sprintf("%s (SQLSTATE: %s, Code: %d) en %s:%d", $e->getMessage(), $estadoSql, $codigoErrorSql, $e->getFile(), $e->getLine());

        // 1. Violación de restricción de llave foránea o integridad (1451, 1452)
        if ($codigoErrorSql === 1451 || $codigoErrorSql === 1452 || ($estadoSql === '23000' && str_contains(strtolower($e->getMessage()), 'foreign key'))) {
            self::responderErrorTecnico('ERR-DB-5002', $mensajeTecnico, 409);
        }

        // 2. Registro duplicado (1062) -> Error funcional USR-VAL-005
        if ($codigoErrorSql === 1062) {
            error_log("[USR-VAL-005] Intento de inserción duplicada: " . $mensajeTecnico);
            self::responderErrorFuncional('USR-VAL-005', 'El registro ya existe en el sistema.', 409);
        }

        // 3. Deadlock o bloqueo transaccional (1213, 1205)
        if ($codigoErrorSql === 1213 || $codigoErrorSql === 1205 || $estadoSql === '40001') {
            self::responderErrorTecnico('ERR-DB-5003', $mensajeTecnico, 503);
        }

        // 4. Servidor caído / Inalcanzable (2002, 2003, 1045)
        if (in_array($codigoErrorSql, [2002, 2003, 1045, 1049, 2006], true)) {
            self::responderErrorTecnico('ERR-DB-5001', $mensajeTecnico, 500);
        }

        // Por defecto, cualquier otra violación o error de BD
        self::responderErrorTecnico('ERR-DB-5002', $mensajeTecnico, 500);
    }

    /**
     * Manejador especializado para excepciones generales del sistema o PHP
     */
    public static function manejarExcepcionSistema(Throwable $e): void {
        $mensajeTecnico = sprintf("%s en %s:%d\nTrace:\n%s", $e->getMessage(), $e->getFile(), $e->getLine(), $e->getTraceAsString());
        self::responderErrorTecnico('ERR-SYS-7002', $mensajeTecnico, 500);
    }
}
