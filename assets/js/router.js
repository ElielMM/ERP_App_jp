/**
 * ERP Aplication - Client-Side Hash Router (Async MySQL Live)
 * Manages view switching, breadcrumbs, sidebar link highlights, and async DB fetches.
 */
class HashRouter {
  constructor() {
    this.routes = {
      'dashboard': () => DashboardModule.render(),
      'ventas/clientes': () => VentasModule.renderClientes(),
      'ventas/cotizaciones': () => VentasModule.renderCotizaciones(),
      'ventas/aprobaciones': () => VentasModule.renderAprobaciones(),
      'ventas/pedidos': () => VentasModule.renderPedidos(),
      'produccion/ordenes': () => ProduccionModule.renderOrdenes(),
      'produccion/kanban': () => ProduccionModule.renderKanban(),
      'produccion/compras': () => ProduccionModule.renderCompras(),
      'facturacion/facturas': () => FacturacionModule.renderFacturas(),
      'inventario/productos': () => InventarioModule.renderProductos(),
      'inventario/existencias': () => InventarioModule.renderExistencias(),
      'proveedores/directorio': () => ProveedoresModule.renderDirectorio(),
      'proveedores/pedidos': () => ProveedoresModule.renderPedidos(),
      'proveedores/facturas': () => ProveedoresModule.renderFacturas()
    };

    this.currentRoute = 'dashboard';
    this.navSequence = 0;
    this.init();
  }

  init() {
    window.addEventListener('hashchange', () => this.handleHashChange());
    window.addEventListener('DOMContentLoaded', () => this.handleHashChange());
  }

  handleHashChange() {
    const hash = window.location.hash.replace(/^#\/?/, '') || 'dashboard';
    this.navigate(hash, false);
  }

  async navigate(route, updateHash = true) {
    if (updateHash) {
      window.location.hash = `#${route}`;
      return;
    }

    this.currentRoute = route;
    const seq = ++this.navSequence;
    const viewHandler = this.routes[route] || this.routes['dashboard'];
    const container = document.getElementById('app-content');

    this.updateActiveNav(route);
    this.updateBreadcrumbs(route);

    if (!container) return;

    container.innerHTML = `
      <div class="flex flex-col items-center justify-center py-20 text-slate-500 animate-fade-in">
        <div class="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <span class="text-xs font-semibold uppercase tracking-wider">Consultando MySQL (erp_sistema)...</span>
      </div>
    `;

    try {
      const html = await viewHandler();
      if (seq !== this.navSequence) return;
      container.innerHTML = html;
      if (window.Icons) window.Icons.renderAll();
      window.scrollTo(0, 0);
    } catch (err) {
      if (seq !== this.navSequence) return;
      const codigoError = (err && err.codigo_error) ? err.codigo_error : 'ERR-SYS-7002';
      if (window.GestorErrores) {
        GestorErrores.procesarErrorApi(err);
      }
      container.innerHTML = `
        <div class="erp-card p-8 max-w-xl mx-auto my-10 text-center space-y-4 border-t-4 border-t-rose-600">
          <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto font-bold text-lg">!</div>
          <h2 class="text-lg font-bold text-slate-800">No se pudo cargar la vista desde la base de datos</h2>
          <p class="text-xs text-slate-600">
            Código de diagnóstico: <span class="font-mono font-bold text-rose-700">${codigoError}</span>
          </p>
          <div class="pt-2">
            <button type="button" onclick="Router.refresh()" class="btn btn-primary text-xs">
              Reintentar conexión
            </button>
          </div>
        </div>
      `;
    }
  }

  refresh() {
    return this.navigate(this.currentRoute, false);
  }

  updateActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach(el => {
      const href = el.getAttribute('href') || '';
      const cleanHref = href.replace(/^#\/?/, '');
      if (cleanHref === route) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });
  }

  updateBreadcrumbs(route) {
    const el = document.getElementById('navbar-breadcrumbs');
    if (!el) return;

    const parts = route.split('/');
    const area = parts[0] || 'inicio';
    const sub = parts[1] || '';

    const areaLabels = {
      'dashboard': 'Panel Principal',
      'ventas': 'Ventas & Clientes',
      'produccion': 'Producción & Logística',
      'facturacion': 'Finanzas & Facturación',
      'inventario': 'Catálogo & Inventario',
      'proveedores': 'Proveedores Industriales'
    };

    const subLabels = {
      'clientes': 'Clientes & Fiscal',
      'cotizaciones': 'Cotizaciones & Propuestas',
      'aprobaciones': 'Panel de Aprobaciones',
      'pedidos': 'Pedidos',
      'ordenes': 'Órdenes de Trabajo (OT)',
      'kanban': 'Tablero de Producción',
      'compras': 'Compras de Insumos',
      'facturas': 'Comprobantes Fiscales',
      'productos': 'Catálogo de Productos',
      'existencias': 'Control de Stock & Merma',
      'directorio': 'Directorio de Proveedores'
    };

    let html = `<span class="text-slate-400">ERP</span>`;
    html += ` <span class="text-slate-300">/</span> <span class="text-slate-600 font-medium">${areaLabels[area] || area}</span>`;

    if (sub) {
      html += ` <span class="text-slate-300">/</span> <span class="text-slate-900 font-bold">${subLabels[sub] || sub}</span>`;
    }

    el.innerHTML = html;
  }
}

window.Router = new HashRouter();
