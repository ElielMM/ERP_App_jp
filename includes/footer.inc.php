  </div> <!-- End .app-wrapper -->

  <!-- Include Modals & Toasts Container -->
  <?php if (file_exists(__DIR__ . '/modals.inc.php')) include_once __DIR__ . '/modals.inc.php'; ?>

  <!-- Scripts: Vector Icons, Mock Data Fixtures & Storage Engine -->
  <script src="assets/js/icons.js"></script>
  <script src="assets/js/mockData.js"></script>
  <script src="assets/js/storage.js"></script>
  <script src="assets/js/api.js"></script>
  <script src="assets/js/toast.js"></script>
  <script src="assets/js/gestorErrores.js"></script>
  <script src="assets/js/modal.js"></script>

  <!-- Business Feature Modules -->
  <script src="assets/js/modules/dashboard.js"></script>
  <script src="assets/js/modules/ventas.js"></script>
  <script src="assets/js/modules/produccion.js"></script>
  <script src="assets/js/modules/facturacion.js"></script>
  <script src="assets/js/modules/inventario.js"></script>
  <script src="assets/js/modules/proveedores.js"></script>

  <!-- Router & Application Orchestrator -->
  <script src="assets/js/router.js"></script>
  <script src="assets/js/app.js"></script>
</body>
</html>
