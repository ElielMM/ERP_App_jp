<?php
/**
 * ERP Aplication - Database Connection Configuration (PDO Singleton)
 * Conexión segura, modular y parametrizable a MariaDB / MySQL.
 */

require_once __DIR__ . '/GestorErrores.php';

class Database {
    private static ?PDO $instance = null;

    // Configuración de credenciales de base de datos con prefijo G_
    private const G_DB_HOST   = 'localhost';
    private const G_DB_SOCKET = '/var/lib/mysql/mysql.sock';
    private const G_DB_NAME   = 'erp_sistema';
    private const G_DB_USER   = 'root';
    private const G_DB_PASS   = '1234';
    private const G_DB_CHAR   = 'utf8mb4';

    /**
     * Obtiene la instancia única de conexión PDO
     * @return PDO
     */
    public static function getConnection(): PDO {
        if (self::$instance === null) {
            $host   = getenv('DB_HOST') ?: self::G_DB_HOST;
            $socket = getenv('DB_SOCKET') ?: self::G_DB_SOCKET;
            $name   = getenv('DB_NAME') ?: self::G_DB_NAME;
            $user   = getenv('DB_USER') ?: self::G_DB_USER;
            $pass   = getenv('DB_PASS') !== false ? getenv('DB_PASS') : self::G_DB_PASS;
            $char   = getenv('DB_CHAR') ?: self::G_DB_CHAR;

            // Soporte para archivo de configuración local ignorado en git
            $localConfigFile = __DIR__ . '/database.local.php';
            if (file_exists($localConfigFile)) {
                $override = include $localConfigFile;
                if (is_array($override)) {
                    $host   = $override['host'] ?? $host;
                    $socket = $override['socket'] ?? $socket;
                    $name   = $override['name'] ?? $name;
                    $user   = $override['user'] ?? $user;
                    $pass   = $override['pass'] ?? $pass;
                    $char   = $override['char'] ?? $char;
                }
            }

            // Soporta tanto conexión por socket unix de MariaDB como por host TCP
            if (!empty($socket) && file_exists($socket)) {
                $dsn = sprintf(
                    "mysql:unix_socket=%s;dbname=%s;charset=%s",
                    $socket,
                    $name,
                    $char
                );
            } else {
                $dsn = sprintf(
                    "mysql:host=%s;dbname=%s;charset=%s",
                    $host,
                    $name,
                    $char
                );
            }

            $opcionesPdo = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
            ];

            try {
                self::$instance = new PDO($dsn, $user, $pass, $opcionesPdo);
            } catch (PDOException $e) {
                // Registro privado y respuesta estándar sin exponer credenciales ni stack trace
                GestorErrores::manejarExcepcionPdo($e);
            }
        }

        return self::$instance;
    }
}

/**
 * Funciones de acceso rápido y compatibilidad
 */
function obtenerConexionBD(): PDO {
    return Database::getConnection();
}

function getDB(): PDO {
    return Database::getConnection();
}

