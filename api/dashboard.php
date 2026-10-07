<?php
/**
 * API: Métricas & KPIs del Dashboard en Vivo
 * Endpoint: /api/dashboard.php
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = Database::getConnection();

try {
    // 1. KPI Cards
    $totalVentas = (float)$pdo->query("SELECT COALESCE(SUM(monto_total), 0) FROM Factura_cabecero")->fetchColumn();
    $totalFacturasCount = (int)$pdo->query("SELECT COUNT(*) FROM Factura_cabecero")->fetchColumn();

    $ordenesActivas = (int)$pdo->query("
        SELECT COUNT(*) FROM Produccion 
        WHERE estado_avance IN ('En Proceso', 'Control de Calidad')
    ")->fetchColumn();
    $totalOrdenesCount = (int)$pdo->query("SELECT COUNT(*) FROM Ordenes_Trabajo")->fetchColumn();

    $stockCritico = (int)$pdo->query("SELECT COUNT(*) FROM Productos_inventario WHERE existencias <= 5")->fetchColumn();
    $aprobacionesPendientes = (int)$pdo->query("SELECT COUNT(*) FROM Aprobaciones WHERE resultado = 'Pendiente'")->fetchColumn();

    // 2. Sales Pipeline / Funnel
    $totalCotizaciones = (int)$pdo->query("SELECT COUNT(*) FROM Cotizaciones")->fetchColumn();
    $cotizacionesAprobadas = (int)$pdo->query("SELECT COUNT(*) FROM Cotizaciones WHERE estado = 'Aprobada'")->fetchColumn();
    $totalPedidos = (int)$pdo->query("SELECT COUNT(*) FROM Pedidos")->fetchColumn();

    // 3. Producción por estado_avance
    $fases = [
        'Pendiente'          => 0,
        'En Proceso'         => 0,
        'Control de Calidad' => 0,
        'Listo'              => 0
    ];
    $stmtProd = $pdo->query("SELECT estado_avance, COUNT(*) AS total FROM Produccion GROUP BY estado_avance");
    while ($row = $stmtProd->fetch()) {
        if (isset($fases[$row['estado_avance']])) {
            $fases[$row['estado_avance']] = (int)$row['total'];
        }
    }

    // 4. Counts by module
    $totalClientes = (int)$pdo->query("SELECT COUNT(*) FROM Clientes")->fetchColumn();
    $totalProductos = (int)$pdo->query("SELECT COUNT(*) FROM Productos")->fetchColumn();
    $totalProveedores = (int)$pdo->query("SELECT COUNT(*) FROM Proveedores")->fetchColumn();

    jsonResponse(true, [
        'kpis' => [
            'total_ventas'            => $totalVentas,
            'total_facturas'          => $totalFacturasCount,
            'ordenes_activas'         => $ordenesActivas,
            'total_ordenes'           => $totalOrdenesCount,
            'stock_critico'           => $stockCritico,
            'aprobaciones_pendientes' => $aprobacionesPendientes
        ],
        'funnel' => [
            'cotizaciones' => $totalCotizaciones,
            'aprobadas'    => $cotizacionesAprobadas,
            'pedidos'      => $totalPedidos,
            'facturas'     => $totalFacturasCount
        ],
        'produccion' => $fases,
        'totales' => [
            'clientes'    => $totalClientes,
            'productos'   => $totalProductos,
            'proveedores' => $totalProveedores
        ]
    ]);
} catch (PDOException $e) {
    GestorErrores::manejarExcepcionPdo($e);
} catch (Throwable $e) {
    GestorErrores::manejarExcepcionSistema($e);
}
