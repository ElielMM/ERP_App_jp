/**
 * ERP Aplication - Main Application Orchestrator
 * Bootstraps sidebar toggle, notifications dropdown, role simulator, global search, and reactive UI updates.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Icons
  if (window.Icons) window.Icons.renderAll();

  // Sidebar toggle
  const sidebar = document.getElementById('main-sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  }

  // Mobile sidebar overlay close
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth < 768 && sidebar) {
        sidebar.classList.add('collapsed');
      }
    });
  });

  // Reactive DB subscription
  DB.onChange((table, action, record) => {
    // Refresh current view on data mutations
    console.log(`[ERP Reactive Store] ${action.toUpperCase()} on table "${table}"`);
    Router.refresh();
  });

  // Global search shortcut (press "/" to focus)
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      App.openGlobalSearch();
    }
  });

  // Initial database sync if API is online
  if (window.VentasModule && typeof window.VentasModule.syncFromDatabase === 'function') {
    window.VentasModule.syncFromDatabase().catch(e => console.log('MySQL auto-sync:', e.message));
  }

  // Initial router trigger
  Router.handleHashChange();
});

const App = {
  currentRole: 'Supervisor / Administrador',

  setRole(roleName) {
    this.currentRole = roleName;
    const roleEl = document.getElementById('user-role-display');
    if (roleEl) roleEl.textContent = roleName;
    Toast.info(`Perfil cambiado a: ${roleName}`);
  },

  openGlobalSearch() {
    const clients = DB.getAll('clientes');
    const quotes = DB.getAll('cotizaciones');
    const orders = DB.getAll('pedidos');
    const products = DB.getAll('productos');

    const bodyHtml = `
      <div class="space-y-4">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            ${Icons.get('search', 'w-5 h-5', 20)}
          </span>
          <input type="text" id="global-search-input" autofocus 
            placeholder="Buscar clientes, cotizaciones, pedidos, productos por nombre o folio..." 
            oninput="App.handleGlobalSearchFilter(this.value)"
            class="form-control pl-10 text-sm font-medium py-2.5" />
        </div>

        <div id="global-search-results" class="space-y-2 max-h-72 overflow-y-auto pt-2">
          <div class="text-xs text-slate-400 text-center py-4">Escribe al menos 2 letras para buscar en todo el sistema.</div>
        </div>
      </div>
    `;

    Modal.open({
      title: 'Búsqueda Global Rápida (ERP Spot)',
      body: bodyHtml
    });

    setTimeout(() => {
      document.getElementById('global-search-input')?.focus();
    }, 100);
  },

  handleGlobalSearchFilter(query) {
    const q = query.trim().toLowerCase();
    const resBox = document.getElementById('global-search-results');
    if (!resBox) return;

    if (q.length < 2) {
      resBox.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Escribe al menos 2 letras para buscar.</div>';
      return;
    }

    const clients = DB.getAll('clientes').filter(c => c.nombre_comercial.toLowerCase().includes(q) || c.razon_social.toLowerCase().includes(q));
    const quotes = DB.getAll('cotizaciones').filter(c => String(c.id_cotizacion).includes(q) || (c.notas && c.notas.toLowerCase().includes(q)));
    const orders = DB.getAll('pedidos').filter(o => String(o.id_pedido).includes(q) || (o.notas && o.notas.toLowerCase().includes(q)));
    const products = DB.getAll('productos').filter(p => p.codigo.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q));

    let html = '';

    if (clients.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-blue-700 mt-2">Clientes (${clients.length})</div>`;
      clients.forEach(c => {
        html += `
          <a href="#ventas/clientes" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">${c.nombre_comercial}</span>
            <span class="text-slate-500 font-mono">${c.tipo_cliente}</span>
          </a>
        `;
      });
    }

    if (quotes.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-blue-700 mt-2">Cotizaciones (${quotes.length})</div>`;
      quotes.forEach(quo => {
        html += `
          <a href="#ventas/cotizaciones" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">COT-${quo.id_cotizacion}</span>
            <span class="text-slate-600 font-mono">$${Number(quo.total).toLocaleString('es-MX')}</span>
          </a>
        `;
      });
    }

    if (products.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-amber-700 mt-2">Productos (${products.length})</div>`;
      products.forEach(p => {
        html += `
          <a href="#inventario/productos" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-amber-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">${p.codigo} - ${p.descripcion}</span>
            <span class="font-mono text-amber-800">$${p.precio_unitario}</span>
          </a>
        `;
      });
    }

    if (!html) {
      html = `<div class="text-xs text-slate-400 text-center py-4">No se encontraron resultados para "${query}".</div>`;
    }

    resBox.innerHTML = html;
  },

  openNotificaciones() {
    const approvals = DB.getAll('aprobaciones_cotizaciones').filter(a => a.estado_aprobacion === 'Pendiente');
    const criticalStock = DB.getInventoryWithProducts().filter(i => i.statusLevel === 'critical');
    const delayedSupplies = DB.getAll('compras_logistica').filter(c => c.estado_entrega === 'Retrasado');

    const totalAlerts = approvals.length + criticalStock.length + delayedSupplies.length;

    const bodyHtml = `
      <div class="space-y-4">
        <div class="p-3 bg-slate-50 border border-slate-200 rounded text-xs flex justify-between items-center">
          <span class="font-semibold text-slate-700">Total de avisos operativos:</span>
          <span class="font-bold text-rose-700">${totalAlerts} pendientes</span>
        </div>

        <div class="space-y-3 max-h-80 overflow-y-auto">
          <!-- Approvals -->
          ${approvals.map(a => `
            <div class="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs flex justify-between items-center">
              <div>
                <span class="font-bold text-blue-900">Cotización COT-${a.id_cotizacion} requiere autorización</span>
                <p class="text-[11px] text-blue-700 mt-0.5">${a.observaciones}</p>
              </div>
              <a href="#ventas/aprobaciones" onclick="Modal.close()" class="btn btn-primary btn-sm text-[11px] py-1">
                Evaluar
              </a>
            </div>
          `).join('')}

          <!-- Critical Stock -->
          ${criticalStock.map(s => `
            <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs flex justify-between items-center">
              <div>
                <span class="font-bold text-amber-900">Alerta de Stock Crítico: ${s.product.codigo}</span>
                <p class="text-[11px] text-amber-700 mt-0.5">Existencias: ${s.existencias} (Mínimo: ${s.stock_minimo})</p>
              </div>
              <a href="#inventario/existencias" onclick="Modal.close()" class="btn btn-secondary btn-sm text-[11px] py-1">
                Ajustar
              </a>
            </div>
          `).join('')}

          <!-- Delayed Supplies -->
          ${delayedSupplies.map(ds => `
            <div class="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs flex justify-between items-center">
              <div>
                <span class="font-bold text-rose-900">Insumo Retrasado: ${ds.insumo_descripcion}</span>
                <p class="text-[11px] text-rose-700 mt-0.5">Orden OT-${ds.id_orden} • Proveedor: ${ds.proveedor}</p>
              </div>
              <a href="#produccion/compras" onclick="Modal.close()" class="btn btn-secondary btn-sm text-[11px] py-1">
                Ver
              </a>
            </div>
          `).join('')}

          ${totalAlerts === 0 ? `
            <div class="py-6 text-center text-xs text-slate-400">
              No hay alertas pendientes en este momento. Todos los procesos están en orden.
            </div>
          ` : ''}
        </div>
      </div>
    `;

    Modal.open({
      title: 'Bandeja de Notificaciones & Alertas Activas',
      body: bodyHtml
    });
  }
};

window.App = App;
