<?php
/**
 * ERP Aplication - Entrada Principal Modular PHP
 * Organizado para ejecución en servidores PHP estándar (ej. php -S localhost:8000)
 */

// 1. Cargar Cabecera (HTML head, Tailwind CDN, estilos propios)
include_once __DIR__ . '/includes/header.inc.php';

// 2. Cargar Barra Lateral de Navegación (Codificada por colores del diagrama)
include_once __DIR__ . '/includes/sidebar.inc.php';
?>

<!-- Área de Contenido Principal -->
<main class="main-wrapper">
  <?php 
  // 3. Barra Superior (Perfil, buscador global, notificaciones, reset de datos)
  include_once __DIR__ . '/includes/navbar.inc.php'; 
  ?>

  <!-- Contenedor Reactivo SPA -->
  <div class="content-body" id="app-content">
    <!-- El enrutador Router.navigate() inyecta las vistas aquí dinámicamente -->
    <noscript>
      <div class="p-6 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-sm">
        Este sistema ERP requiere JavaScript activado en su navegador para la gestión de datos en memoria y persistencia local.
      </div>
    </noscript>
  </div>
</main>

<?php
// 4. Modales dinámicos y Scripts modulares
include_once __DIR__ . '/includes/footer.inc.php';
?>
