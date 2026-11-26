/**
 * ERP Aplication - Main Application Orchestrator (MySQL Live)
 * Bootstraps sidebar toggle, notifications dropdown, role simulator, global search, and HTML escaping.
 */
document.addEventListener('DOMContentLoaded', () => {
  if (window.Icons) window.Icons.renderAll();

  const sidebar = document.getElementById('main-sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  }

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth < 768 && sidebar) {
        sidebar.classList.add('collapsed');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      App.openGlobalSearch();
    }
  });
});

const App = {
  currentRole: 'Supervisor / Administrador',
  searchCache: { clientes: [], cotizaciones: [], pedidos: [], productos: [] },

  escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  setRole(roleName) {
    this.currentRole = roleName;
    const roleEl = document.getElementById('user-role-display');
    if (roleEl) roleEl.textContent = roleName;
    Toast.info(`Perfil cambiado a: ${roleName}`);
  },

  async openGlobalSearch() {
    Modal.open({
      title: 'Búsqueda Global Rápida (MySQL en Vivo)',
      body: `
        <div class="space-y-4">
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              ${Icons.get('search', 'w-5 h-5', 20)}
            </span>
            <input type="text" id="global-search-input" autofocus
              placeholder="Cargando índice desde base de datos..."
              oninput="App.handleGlobalSearchFilter(this.value)"
              class="form-control pl-10 text-sm font-medium py-2.5" disabled />
          </div>
          <div id="global-search-results" class="space-y-2 max-h-72 overflow-y-auto pt-2">
            <div class="text-xs text-slate-400 text-center py-4">Consultando registros en erp_sistema...</div>
          </div>
        </div>
      `
    });

    try {
      const [clientes, cotizaciones, pedidos, productos] = await Promise.all([
        API.clientes.obtenerTodos(),
        API.cotizaciones.obtenerTodas(),
        API.pedidos.obtenerTodos(),
        API.productos.obtenerTodos()
      ]);

      this.searchCache = {
        clientes: Array.isArray(clientes) ? clientes : [],
        cotizaciones: Array.isArray(cotizaciones) ? cotizaciones : [],
        pedidos: Array.isArray(pedidos) ? pedidos : [],
        productos: Array.isArray(productos) ? productos : []
      };

      const input = document.getElementById('global-search-input');
      const resBox = document.getElementById('global-search-results');
      if (input) {
        input.disabled = false;
        input.placeholder = 'Buscar clientes, cotizaciones, pedidos o productos...';
        input.focus();
      }
      if (resBox) {
        resBox.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Escribe al menos 2 letras para buscar en MySQL.</div>';
      }
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
      const resBox = document.getElementById('global-search-results');
      if (resBox) {
        resBox.innerHTML = '<div class="text-xs text-rose-600 text-center py-4">No fue posible consultar el índice en la base de datos.</div>';
      }
    }
  },

  handleGlobalSearchFilter(query) {
    const q = query.trim().toLowerCase();
    const resBox = document.getElementById('global-search-results');
    if (!resBox) return;

    if (q.length < 2) {
      resBox.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">Escribe al menos 2 letras para buscar.</div>';
      return;
    }

    const esc = (v) => this.escapeHtml(v);
    const clients = this.searchCache.clientes.filter(c =>
      (c.nombre && c.nombre.toLowerCase().includes(q)) ||
      (c.nombre_fiscal && c.nombre_fiscal.toLowerCase().includes(q)) ||
      (c.rfc && c.rfc.toLowerCase().includes(q))
    );
    const quotes = this.searchCache.cotizaciones.filter(c =>
      String(c.id_cotizacion).includes(q) ||
      `cot-${c.id_cotizacion}`.includes(q) ||
      (c.cliente_nombre && c.cliente_nombre.toLowerCase().includes(q))
    );
    const orders = this.searchCache.pedidos.filter(o =>
      String(o.id_pedido).includes(q) ||
      `ped-${o.id_pedido}`.includes(q) ||
      (o.cliente_nombre && o.cliente_nombre.toLowerCase().includes(q))
    );
    const products = this.searchCache.productos.filter(p =>
      String(p.id_codigo).includes(q) ||
      `prd-${p.id_codigo}`.includes(q) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(q)) ||
      (p.tipo && p.tipo.toLowerCase().includes(q))
    );

    let html = '';

    if (clients.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-blue-700 mt-2">Clientes (${clients.length})</div>`;
      clients.forEach(c => {
        html += `
          <a href="#ventas/clientes" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">${esc(c.nombre)}</span>
            <span class="text-slate-500 font-mono">${esc(c.rfc || c.tipo_cliente || '')}</span>
          </a>
        `;
      });
    }

    if (quotes.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-blue-700 mt-2">Cotizaciones (${quotes.length})</div>`;
      quotes.forEach(quo => {
        html += `
          <a href="#ventas/cotizaciones" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">COT-${quo.id_cotizacion} • ${esc(quo.cliente_nombre || '')}</span>
            <span class="text-slate-600 font-mono">${esc(quo.estado)}</span>
          </a>
        `;
      });
    }

    if (orders.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-emerald-700 mt-2">Pedidos (${orders.length})</div>`;
      orders.forEach(ord => {
        html += `
          <a href="#ventas/pedidos" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-emerald-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">PED-${ord.id_pedido} • ${esc(ord.cliente_nombre || '')}</span>
            <span class="text-slate-600 font-mono">${esc(ord.estado)}</span>
          </a>
        `;
      });
    }

    if (products.length > 0) {
      html += `<div class="text-[11px] font-bold uppercase text-amber-700 mt-2">Productos (${products.length})</div>`;
      products.forEach(p => {
        html += `
          <a href="#inventario/productos" onclick="Modal.close()" class="p-2 rounded bg-slate-50 hover:bg-amber-50 border border-slate-200 flex justify-between items-center text-xs">
            <span class="font-bold text-slate-800">PRD-${p.id_codigo} - ${esc(p.descripcion)}</span>
            <span class="font-mono text-amber-800">$${Number(p.precio_unitario || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </a>
        `;
      });
    }

    if (!html) {
      html = `<div class="text-xs text-slate-400 text-center py-4">No se encontraron resultados para "${esc(query)}".</div>`;
    }

    resBox.innerHTML = html;
  },

  async openNotificaciones() {
    Modal.open({
      title: 'Bandeja de Notificaciones & Alertas Activas',
      body: `<div class="py-6 text-center text-xs text-slate-400">Consultando alertas en MySQL...</div>`
    });

    try {
      const [aprobacionesRes, inventarioRes, comprasRes] = await Promise.all([
        API.aprobaciones.obtenerTodas(),
        API.inventario.obtenerTodos(),
        API.compras.obtenerTodos()
      ]);

      const approvals = (Array.isArray(aprobacionesRes) ? aprobacionesRes : []).filter(a => a.resultado === 'Pendiente');
      const criticalStock = (Array.isArray(inventarioRes) ? inventarioRes : []).filter(i => Number(i.existencias) <= 5);
      const delayedSupplies = (Array.isArray(comprasRes) ? comprasRes : []).filter(c => c.estado_entrega === 'Retrasado');

      const totalAlerts = approvals.length + criticalStock.length + delayedSupplies.length;
      const esc = (v) => this.escapeHtml(v);

      const bodyHtml = `
        <div class="space-y-4">
          <div class="p-3 bg-slate-50 border border-slate-200 rounded text-xs flex justify-between items-center">
            <span class="font-semibold text-slate-700">Total de avisos operativos en BD:</span>
            <span class="font-bold text-rose-700">${totalAlerts} pendientes</span>
          </div>

          <div class="space-y-3 max-h-80 overflow-y-auto">
            ${approvals.map(a => `
              <div class="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs flex justify-between items-center gap-3">
                <div>
                  <span class="font-bold text-blue-900">Cotización COT-${a.id_cotizacion} (${esc(a.cliente_nombre || 'Cliente')}) requiere autorización</span>
                  <p class="text-[11px] text-blue-700 mt-0.5">${esc(a.observaciones || 'Pendiente de evaluación')}</p>
                </div>
                <a href="#ventas/aprobaciones" onclick="Modal.close()" class="btn btn-primary btn-sm text-[11px] py-1">
                  Evaluar
                </a>
              </div>
            `).join('')}

            ${criticalStock.map(s => `
              <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs flex justify-between items-center gap-3">
                <div>
                  <span class="font-bold text-amber-900">Stock Crítico: PRD-${s.id_codigo} (${esc(s.descripcion || '')})</span>
                  <p class="text-[11px] text-amber-700 mt-0.5">Existencias: ${s.existencias} ${esc(s.unidad_medida || '')} (Umbral crítico: ≤ 5)</p>
                </div>
                <a href="#inventario/existencias" onclick="Modal.close()" class="btn btn-secondary btn-sm text-[11px] py-1">
                  Ajustar
                </a>
              </div>
            `).join('')}

            ${delayedSupplies.map(ds => `
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs flex justify-between items-center gap-3">
                <div>
                  <span class="font-bold text-rose-900">Insumo Retrasado: ${esc(ds.descripcion)}</span>
                  <p class="text-[11px] text-rose-700 mt-0.5">Orden OT-${ds.id_orden} • Cliente: ${esc(ds.cliente_nombre || '')}</p>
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

      const bodyEl = document.getElementById('erp-modal-body');
      if (bodyEl) {
        bodyEl.innerHTML = bodyHtml;
        if (window.Icons) window.Icons.renderAll();
      }
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
      const bodyEl = document.getElementById('erp-modal-body');
      if (bodyEl) {
        bodyEl.innerHTML = `<div class="py-6 text-center text-xs text-rose-600">Error al consultar notificaciones en MySQL.</div>`;
      }
    }
  }
};

window.App = App;
