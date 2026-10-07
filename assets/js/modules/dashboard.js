/**
 * ERP Aplication - Dashboard Module
 * Key metrics, sales funnel visualization, workshop progress, and recent activity.
 */
const DashboardModule = {
  calcularMetricasGenerales() {
    const clients = DB.getAll('clientes');
    const quotes = DB.getAll('cotizaciones');
    const orders = DB.getAll('pedidos');
    const workOrders = DB.getAll('ordenes_trabajo');
    const invoices = DB.getAll('facturas');
    const inventory = DB.getInventoryWithProducts();
    const suppliers = DB.getAll('proveedores');

    // Metrics calculations
    const totalSalesMonth = invoices.reduce((sum, inv) => sum + (Number(inv.monto_total) || 0), 0);
    const activeProductionCount = workOrders.filter(ot => ot.estado_avance === 'En Proceso' || ot.estado_avance === 'Control de Calidad').length;
    const criticalStockCount = inventory.filter(i => i.statusLevel === 'critical').length;
    const pendingApprovalsCount = DB.getAll('aprobaciones_cotizaciones').filter(a => a.estado_aprobacion === 'Pendiente').length;

    // Funnel stats
    const totalQuotesCount = quotes.length;
    const approvedQuotesCount = quotes.filter(q => q.estado === 'Aprobada').length;
    const totalOrdersCount = orders.length;
    const totalInvoicesCount = invoices.length;

    // Production status breakdown
    const otPendientes = workOrders.filter(ot => ot.estado_avance === 'Pendiente').length;
    const otEnProceso = workOrders.filter(ot => ot.estado_avance === 'En Proceso').length;
    const otCalidad = workOrders.filter(ot => ot.estado_avance === 'Control de Calidad').length;
    const otListas = workOrders.filter(ot => ot.estado_avance === 'Listo').length;

    return {
      clients, quotes, orders, workOrders, invoices, inventory, suppliers,
      totalSalesMonth, activeProductionCount, criticalStockCount, pendingApprovalsCount,
      totalQuotesCount, approvedQuotesCount, totalOrdersCount, totalInvoicesCount,
      otPendientes, otEnProceso, otCalidad, otListas
    };
  },

  renderizar() {
    const {
      clients, quotes, orders, workOrders, invoices, inventory, suppliers,
      totalSalesMonth, activeProductionCount, criticalStockCount, pendingApprovalsCount,
      totalQuotesCount, approvedQuotesCount, totalOrdersCount, totalInvoicesCount,
      otPendientes, otEnProceso, otCalidad, otListas
    } = this.calcularMetricasGenerales();

    return `
      <div class="space-y-6 animate-fade-in">
        <!-- Header & Date Banner -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <h1 class="text-2xl font-bold text-slate-800 tracking-tight">Panel de Control Ejecutivo</h1>
            <p class="text-sm text-slate-500 mt-1">Visión general y estado en tiempo real del flujo operativo empresarial.</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Sistema en Vivo (LocalStorage Activo)
            </span>
            <button onclick="DB.resetToDefault(); Toast.info('Datos de prueba reestablecidos a valores originales'); Router.refresh();" class="btn btn-secondary text-xs">
              ${Icons.get('refresh-cw', 'w-3.5 h-3.5', 14)} Resetear Mock Data
            </button>
          </div>
        </div>

        <!-- 4 Key KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <!-- Card 1: Ventas -->
          <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-ventas);">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Facturación Emitida</span>
              <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600">
                ${Icons.get('dollar-sign', 'w-5 h-5', 20)}
              </div>
            </div>
            <div class="mt-3">
              <span class="text-2xl font-extrabold text-slate-800">$${totalSalesMonth.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
              <div class="flex items-center gap-1 text-xs text-emerald-600 mt-1 font-medium">
                ${Icons.get('trending-up', 'w-3.5 h-3.5', 14)} ${invoices.length} facturas registradas
              </div>
            </div>
          </div>

          <!-- Card 2: Producción -->
          <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-produccion);">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Órdenes en Taller</span>
              <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-50 text-emerald-600">
                ${Icons.get('kanban', 'w-5 h-5', 20)}
              </div>
            </div>
            <div class="mt-3">
              <span class="text-2xl font-extrabold text-slate-800">${activeProductionCount} activas</span>
              <div class="text-xs text-slate-500 mt-1">
                De un total de ${workOrders.length} OTs emitidas
              </div>
            </div>
          </div>

          <!-- Card 3: Stock Crítico -->
          <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-inventario);">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Alertas de Inventario</span>
              <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-amber-50 text-amber-600">
                ${Icons.get('alert-triangle', 'w-5 h-5', 20)}
              </div>
            </div>
            <div class="mt-3">
              <span class="text-2xl font-extrabold text-amber-700">${criticalStockCount} ítems críticos</span>
              <div class="text-xs text-amber-600 mt-1 font-medium">
                Existencias por debajo del stock mínimo
              </div>
            </div>
          </div>

          <!-- Card 4: Aprobaciones -->
          <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-proveedores);">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Aprobaciones Pendientes</span>
              <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-rose-50 text-rose-700">
                ${Icons.get('shield', 'w-5 h-5', 20)}
              </div>
            </div>
            <div class="mt-3">
              <span class="text-2xl font-extrabold text-rose-800">${pendingApprovalsCount} por evaluar</span>
              <div class="text-xs text-slate-500 mt-1">
                Requieren revisión técnica de supervisor
              </div>
            </div>
          </div>
        </div>

        <!-- Charts & Flow Row -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Sales & Order Pipeline (Funnel / Progress) -->
          <div class="lg:col-span-7 erp-card p-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 class="text-base font-bold text-slate-800">Embudo de Conversión de Ventas</h3>
                <p class="text-xs text-slate-500">Flujo continuo desde Cotizaciones hasta Facturación cerrada</p>
              </div>
              <span class="badge-ventas px-2.5 py-1 rounded text-xs font-semibold">Ciclo Comercial</span>
            </div>

            <div class="mt-6 space-y-5">
              <!-- Step 1: Cotizaciones -->
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="flex items-center gap-1.5">${Icons.get('file-text', 'w-4 h-4 text-blue-500', 16)} 1. Cotizaciones Creadas</span>
                  <span class="font-bold text-slate-900">${totalQuotesCount} registros (100%)</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div class="bg-blue-500 h-full rounded-full transition-all duration-500" style="width: 100%;"></div>
                </div>
              </div>

              <!-- Step 2: Cotizaciones Aprobadas -->
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="flex items-center gap-1.5">${Icons.get('check-circle', 'w-4 h-4 text-teal-500', 16)} 2. Cotizaciones Aprobadas</span>
                  <span class="font-bold text-slate-900">${approvedQuotesCount} aprobadas (${Math.round((approvedQuotesCount / (totalQuotesCount || 1)) * 100)}%)</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div class="bg-teal-500 h-full rounded-full transition-all duration-500" style="width: ${(approvedQuotesCount / (totalQuotesCount || 1)) * 100}%;"></div>
                </div>
              </div>

              <!-- Step 3: Pedidos Confirmados -->
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="flex items-center gap-1.5">${Icons.get('shopping-bag', 'w-4 h-4 text-emerald-500', 16)} 3. Pedidos Formalizados</span>
                  <span class="font-bold text-slate-900">${totalOrdersCount} pedidos</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div class="bg-emerald-500 h-full rounded-full transition-all duration-500" style="width: ${Math.min(100, (totalOrdersCount / (totalQuotesCount || 1)) * 100)}%;"></div>
                </div>
              </div>

              <!-- Step 4: Facturación Emitida -->
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span class="flex items-center gap-1.5">${Icons.get('receipt', 'w-4 h-4 text-purple-600', 16)} 4. Facturación Emitida</span>
                  <span class="font-bold text-slate-900">${totalInvoicesCount} facturas fiscales</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div class="bg-purple-600 h-full rounded-full transition-all duration-500" style="width: ${Math.min(100, (totalInvoicesCount / (totalQuotesCount || 1)) * 100)}%;"></div>
                </div>
              </div>
            </div>

            <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Tiempo promedio de aprobación: <strong>2.3 días</strong></span>
              <a href="#ventas/cotizaciones" class="text-blue-600 font-semibold hover:underline flex items-center gap-1">
                Ver cotizaciones activas ${Icons.get('arrow-right', 'w-3.5 h-3.5', 14)}
              </a>
            </div>
          </div>

          <!-- Production Workshop Bars -->
          <div class="lg:col-span-5 erp-card p-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 class="text-base font-bold text-slate-800">Estado de Órdenes en Producción</h3>
                <p class="text-xs text-slate-500">Distribución de OTs por fase operativa actual</p>
              </div>
              <a href="#produccion/kanban" class="badge-produccion px-2.5 py-1 rounded text-xs font-semibold hover:opacity-80">
                Ver Kanban
              </a>
            </div>

            <!-- Distribution Graphic Bars -->
            <div class="mt-6 space-y-4">
              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold text-slate-600">Pendiente de Inicio</span>
                  <span class="font-bold text-slate-800">${otPendientes} OTs</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-slate-400 h-full rounded-full" style="width: ${(otPendientes / (workOrders.length || 1)) * 100}%;"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold text-blue-700">En Proceso / Fabricación</span>
                  <span class="font-bold text-blue-900">${otEnProceso} OTs</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-blue-600 h-full rounded-full" style="width: ${(otEnProceso / (workOrders.length || 1)) * 100}%;"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold text-amber-700">Control de Calidad / Pruebas</span>
                  <span class="font-bold text-amber-900">${otCalidad} OTs</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-amber-500 h-full rounded-full" style="width: ${(otCalidad / (workOrders.length || 1)) * 100}%;"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold text-emerald-700">Listo / Terminado para Entrega</span>
                  <span class="font-bold text-emerald-900">${otListas} OTs</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-emerald-600 h-full rounded-full" style="width: ${(otListas / (workOrders.length || 1)) * 100}%;"></div>
                </div>
              </div>
            </div>

            <!-- Mini Summary Box -->
            <div class="mt-6 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span class="text-slate-500 block">Eficiencia de Taller:</span>
                <span class="font-bold text-slate-800 text-sm">94.8% en plazo</span>
              </div>
              <a href="#produccion/ordenes" class="btn btn-secondary text-xs">
                Gestionar OTs
              </a>
            </div>
          </div>
        </div>

        <!-- Quick Module Shortcuts Grid -->
        <div class="erp-card p-6">
          <h3 class="text-base font-bold text-slate-800 mb-4">Acciones Rápidas y Accesos por Área</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <a href="#ventas/clientes" class="p-4 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-50 transition flex flex-col items-center text-center text-blue-900 group">
              <div class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition">
                ${Icons.get('users', 'w-5 h-5', 20)}
              </div>
              <span class="text-xs font-bold">Clientes & Fiscal</span>
              <span class="text-[11px] text-blue-600 mt-0.5">${clients.length} registrados</span>
            </a>

            <a href="#ventas/aprobaciones" class="p-4 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-50 transition flex flex-col items-center text-center text-blue-900 group">
              <div class="w-10 h-10 rounded-full bg-blue-700 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition">
                ${Icons.get('check-circle', 'w-5 h-5', 20)}
              </div>
              <span class="text-xs font-bold">Aprobaciones</span>
              <span class="text-[11px] text-blue-600 mt-0.5">${pendingApprovalsCount} pendientes</span>
            </a>

            <a href="#produccion/kanban" class="p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 transition flex flex-col items-center text-center text-emerald-900 group">
              <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition">
                ${Icons.get('kanban', 'w-5 h-5', 20)}
              </div>
              <span class="text-xs font-bold">Kanban Taller</span>
              <span class="text-[11px] text-emerald-600 mt-0.5">${workOrders.length} órdenes</span>
            </a>

            <a href="#facturacion/facturas" class="p-4 rounded-xl border border-purple-100 bg-purple-50/50 hover:bg-purple-50 transition flex flex-col items-center text-center text-purple-900 group">
              <div class="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition">
                ${Icons.get('receipt', 'w-5 h-5', 20)}
              </div>
              <span class="text-xs font-bold">Facturación CFDI</span>
              <span class="text-[11px] text-purple-600 mt-0.5">Emitir factura</span>
            </a>

            <a href="#inventario/existencias" class="p-4 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-50 transition flex flex-col items-center text-center text-amber-900 group">
              <div class="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition">
                ${Icons.get('boxes', 'w-5 h-5', 20)}
              </div>
              <span class="text-xs font-bold">Control de Stock</span>
              <span class="text-[11px] text-amber-700 mt-0.5">${criticalStockCount} alertas</span>
            </a>
          </div>
        </div>
      </div>
    `;
  },

  render() {
    return this.renderizar();
  }
};

window.DashboardModule = DashboardModule;
