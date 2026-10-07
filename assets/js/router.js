/**
 * ERP Aplication - Client-Side Hash Router
 * Manages view switching, breadcrumbs, sidebar link highlights, and reactive refreshes.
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

  navigate(route, updateHash = true) {
    if (updateHash) {
      window.location.hash = `#${route}`;
      return;
    }

    this.currentRoute = route;
    const viewHandler = this.routes[route] || this.routes['dashboard'];
    const container = document.getElementById('app-content');

    if (container) {
      container.innerHTML = viewHandler();
      if (window.Icons) window.Icons.renderAll();
      this.updateActiveNav(route);
      this.updateBreadcrumbs(route);
      window.scrollTo(0, 0);
    }
  }

  refresh() {
    this.navigate(this.currentRoute, false);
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
      'pedidos': 'Pedidos Formalizados',
      'ordenes': 'Órdenes de Trabajo (OT)',
      'kanban': 'Tablero de Producción',
      'compras': 'Compras de Insumos',
      'facturas': 'Comprobantes Fiscales CFDI',
      'productos': 'Catálogo de Productos',
      'existencias': 'Control de Stock & Merma',
      'directorio': 'Directorio de Proveedores',
      'pedidos_proveedor': 'Órdenes de Compra'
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
