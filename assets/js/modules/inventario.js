/**
 * ERP Aplication - Catálogo e Inventario Module (Marrón / Ámbar - 100% MySQL Live)
 * Handles Product Catalog (Productos) and Stock/Merma Monitoring (Productos_inventario).
 */
const G_STOCK_CRITICO_LIMITE = 5;
const G_STOCK_PREVENTIVO_LIMITE = 10;

const InventarioModule = {
  viewMode: 'table',
  searchFilter: '',
  tipoFilter: 'ALL',
  productosCache: [],
  inventarioCache: [],

  // ==========================================
  // 1. Catálogo de Productos
  // ==========================================
  async renderProductos() {
    const products = await API.productos.obtenerTodos();
    this.productosCache = Array.isArray(products) ? products : [];
    const filtered = this.getFilteredProductos();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Módulo de Catálogo & Inventario</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Catálogo General de Productos & Servicios</h1>
            <p class="text-sm text-slate-500">Administración de productos, materias primas, insumos y precios en MySQL.</p>
          </div>
          <div class="flex items-center gap-3">
            <a href="#inventario/existencias" class="btn btn-secondary shadow-sm">
              ${Icons.get('boxes', 'w-4 h-4 text-amber-600', 16)} Ver Existencias
            </a>
            <button onclick="InventarioModule.openProductoModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-inventario);">
              ${Icons.get('plus', 'w-4 h-4', 16)} Nuevo Producto
            </button>
          </div>
        </div>

        <!-- Filter & View Mode Controls -->
        <div class="erp-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="w-full sm:flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                ${Icons.get('search', 'w-4 h-4', 16)}
              </span>
              <input type="text" value="${App.escapeHtml(this.searchFilter)}" placeholder="Buscar por código PRD-ID o descripción..."
                oninput="InventarioModule.onFilter('search', this.value)"
                class="form-control pl-9 text-sm" />
            </div>

            <div>
              <select onchange="InventarioModule.onFilter('tipo', this.value)" class="form-select text-sm">
                <option value="ALL" ${this.tipoFilter === 'ALL' ? 'selected' : ''}>Todos los Tipos</option>
                <option value="Producto Terminado" ${this.tipoFilter === 'Producto Terminado' ? 'selected' : ''}>Producto Terminado</option>
                <option value="Materia Prima" ${this.tipoFilter === 'Materia Prima' ? 'selected' : ''}>Materia Prima</option>
                <option value="Insumo" ${this.tipoFilter === 'Insumo' ? 'selected' : ''}>Insumo</option>
                <option value="Servicio" ${this.tipoFilter === 'Servicio' ? 'selected' : ''}>Servicio</option>
              </select>
            </div>
          </div>

          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button onclick="InventarioModule.setViewMode('table')" class="p-1.5 rounded text-xs font-semibold ${this.viewMode === 'table' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}">
              Tabla
            </button>
            <button onclick="InventarioModule.setViewMode('cards')" class="p-1.5 rounded text-xs font-semibold ${this.viewMode === 'cards' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}">
              Tarjetas
            </button>
          </div>
        </div>

        <!-- Content Area -->
        <div id="productos-content">
          ${this.renderProductosContent(filtered)}
        </div>
      </div>
    `;
  },

  getFilteredProductos() {
    const q = this.searchFilter.trim().toLowerCase();
    return this.productosCache.filter(p => {
      const matchSearch = !q ||
        `prd-${p.id_codigo}`.includes(q) ||
        String(p.id_codigo).includes(q) ||
        (p.descripcion || '').toLowerCase().includes(q) ||
        (p.tipo || '').toLowerCase().includes(q);
      const matchTipo = this.tipoFilter === 'ALL' || p.tipo === this.tipoFilter;
      return matchSearch && matchTipo;
    });
  },

  renderProductosContent(filtered) {
    const esc = (v) => App.escapeHtml(v);

    if (filtered.length === 0) {
      return `
        <div class="erp-card p-8 text-center text-xs text-slate-400">
          No se encontraron productos con los filtros actuales.
        </div>
      `;
    }

    if (this.viewMode === 'table') {
      return `
        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descripción / Nombre</th>
                  <th>Tipo</th>
                  <th>Unidad</th>
                  <th>Existencias</th>
                  <th class="text-right">Precio Unitario</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(p => `
                  <tr>
                    <td class="font-mono font-bold text-amber-800">PRD-${p.id_codigo}</td>
                    <td class="font-semibold text-slate-800 text-xs">${esc(p.descripcion)}</td>
                    <td>
                      <span class="inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                        p.tipo === 'Producto Terminado' ? 'bg-emerald-100 text-emerald-800' :
                        p.tipo === 'Materia Prima' ? 'bg-blue-100 text-blue-800' :
                        p.tipo === 'Insumo' ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'
                      }">
                        ${esc(p.tipo || 'Producto Terminado')}
                      </span>
                    </td>
                    <td class="text-xs text-slate-500">${esc(p.unidad_medida || 'Pieza')}</td>
                    <td class="font-mono text-xs font-bold text-slate-700">${Number(p.existencias || 0)}</td>
                    <td class="text-right font-mono font-bold text-slate-900">$${Number(p.precio_unitario || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                    <td class="text-right whitespace-nowrap">
                      <button onclick="InventarioModule.openProductoModal(${p.id_codigo})" class="btn btn-secondary btn-sm" title="Editar Producto">
                        ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                      </button>
                      <button onclick="InventarioModule.deleteProducto(${p.id_codigo})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Eliminar Producto">
                        ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${filtered.map(p => `
          <div class="erp-card p-4 flex flex-col justify-between hover:border-amber-400 transition">
            <div>
              <div class="flex items-center justify-between">
                <span class="font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">PRD-${p.id_codigo}</span>
                <span class="text-[11px] text-slate-400">${esc(p.unidad_medida || 'Pieza')}</span>
              </div>
              <h4 class="text-sm font-bold text-slate-800 mt-2">${esc(p.descripcion)}</h4>
              <div class="text-xs text-slate-500 mt-0.5">${esc(p.tipo || '')} • Stock: ${Number(p.existencias || 0)}</div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span class="text-sm font-extrabold text-slate-900">$${Number(p.precio_unitario || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
              <div class="flex items-center gap-1">
                <button onclick="InventarioModule.openProductoModal(${p.id_codigo})" class="btn btn-secondary btn-sm p-1.5">
                  ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                </button>
                <button onclick="InventarioModule.deleteProducto(${p.id_codigo})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600">
                  ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  onFilter(key, val) {
    if (key === 'search') this.searchFilter = val;
    if (key === 'tipo') this.tipoFilter = val;
    const container = document.getElementById('productos-content');
    if (container) {
      container.innerHTML = this.renderProductosContent(this.getFilteredProductos());
      if (window.Icons) window.Icons.renderAll();
    } else {
      Router.refresh();
    }
  },

  setViewMode(mode) {
    this.viewMode = mode;
    Router.refresh();
  },

  async openProductoModal(idCodigo = null) {
    const isEdit = !!idCodigo;
    let p = null;

    if (isEdit) {
      try {
        p = await API.productos.obtenerPorId(idCodigo);
      } catch (err) {
        GestorErrores.procesarErrorApi(err);
        return;
      }
    }

    const esc = (v) => App.escapeHtml(v);
    const bodyHtml = `
      <form id="form-producto" class="space-y-4" onsubmit="event.preventDefault(); InventarioModule.saveProducto(${idCodigo || 'null'});">
        <div>
          <label class="form-label">Descripción del Producto / Servicio *</label>
          <input type="text" id="prod-desc" required class="form-control" value="${p ? esc(p.descripcion) : ''}" placeholder="Ej. Perfil tubular calibre 14 6m" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Tipo de Producto *</label>
            <select id="prod-tipo" class="form-select">
              <option value="Producto Terminado" ${p && p.tipo === 'Producto Terminado' ? 'selected' : ''}>Producto Terminado</option>
              <option value="Materia Prima" ${p && p.tipo === 'Materia Prima' ? 'selected' : ''}>Materia Prima</option>
              <option value="Insumo" ${p && p.tipo === 'Insumo' ? 'selected' : ''}>Insumo</option>
              <option value="Servicio" ${p && p.tipo === 'Servicio' ? 'selected' : ''}>Servicio</option>
            </select>
          </div>
          <div>
            <label class="form-label">Unidad de Medida *</label>
            <select id="prod-unidad" class="form-select">
              <option value="Pieza" ${p && p.unidad_medida === 'Pieza' ? 'selected' : ''}>Pieza</option>
              <option value="Kg" ${p && p.unidad_medida === 'Kg' ? 'selected' : ''}>Kilogramo (Kg)</option>
              <option value="Metro" ${p && p.unidad_medida === 'Metro' ? 'selected' : ''}>Metro</option>
              <option value="Hoja" ${p && p.unidad_medida === 'Hoja' ? 'selected' : ''}>Hoja / Placa</option>
              <option value="Rollo" ${p && p.unidad_medida === 'Rollo' ? 'selected' : ''}>Rollo</option>
              <option value="Lote" ${p && p.unidad_medida === 'Lote' ? 'selected' : ''}>Lote</option>
              <option value="Hora" ${p && p.unidad_medida === 'Hora' ? 'selected' : ''}>Hora (Servicio)</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Precio Unitario ($ MXN) *</label>
            <input type="number" step="0.01" min="0" id="prod-precio" required class="form-control font-mono" value="${p ? Number(p.precio_unitario || 0) : '0.00'}" />
          </div>
          ${!isEdit ? `
            <div>
              <label class="form-label">Existencias Iniciales</label>
              <input type="number" step="1" min="0" id="prod-existencias" class="form-control font-mono" value="0" />
            </div>
          ` : `
            <div>
              <label class="form-label">Código Asignado</label>
              <input type="text" class="form-control font-mono bg-slate-100" value="PRD-${p.id_codigo}" disabled />
            </div>
          `}
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" id="btn-save-prod" class="btn text-white" style="background-color: var(--mod-inventario);">${isEdit ? 'Actualizar Producto' : 'Guardar en Catálogo'}</button>
        </div>
      </form>
    `;

    Modal.open({
      title: isEdit ? `Editar Producto: PRD-${p.id_codigo}` : 'Registrar Nuevo Producto',
      body: bodyHtml
    });
  },

  async saveProducto(idCodigo) {
    const desc = (document.getElementById('prod-desc')?.value || '').trim();
    const tipo = document.getElementById('prod-tipo')?.value || 'Producto Terminado';
    const unidad = document.getElementById('prod-unidad')?.value || 'Pieza';
    const precio = parseFloat(document.getElementById('prod-precio')?.value) || 0;
    const existencias = parseInt(document.getElementById('prod-existencias')?.value || '0', 10) || 0;

    if (!desc) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor completa la descripción del producto.');
      return;
    }

    const btn = document.getElementById('btn-save-prod');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      if (idCodigo) {
        await API.productos.actualizar(idCodigo, {
          descripcion: desc,
          tipo,
          unidad_medida: unidad,
          precio_unitario: precio
        });
        Toast.success(`Producto PRD-${idCodigo} actualizado en MySQL.`);
      } else {
        const res = await API.productos.crear({
          descripcion: desc,
          tipo,
          unidad_medida: unidad,
          precio_unitario: precio,
          existencias
        });
        Toast.success(`Producto PRD-${res.id_codigo} registrado e inicializado en MySQL.`);
      }
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = idCodigo ? 'Actualizar Producto' : 'Guardar en Catálogo'; }
    }
  },

  async deleteProducto(idCodigo) {
    if (!confirm(`¿Eliminar el producto PRD-${idCodigo} de la base de datos MySQL?`)) {
      return;
    }

    try {
      await API.productos.eliminar(idCodigo);
      Toast.info(`Producto PRD-${idCodigo} eliminado de MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 2. Control de Existencias & Merma
  // ==========================================
  getStatusLevel(existencias) {
    const val = Number(existencias) || 0;
    if (val <= G_STOCK_CRITICO_LIMITE) return 'critical';
    if (val <= G_STOCK_PREVENTIVO_LIMITE) return 'warning';
    return 'optimal';
  },

  async renderExistencias() {
    const rawInventory = await API.inventario.obtenerTodos();
    this.inventarioCache = (Array.isArray(rawInventory) ? rawInventory : []).map(inv => ({
      ...inv,
      statusLevel: this.getStatusLevel(inv.existencias)
    }));

    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Módulo de Catálogo & Inventario</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Control de Existencias & Mermas de Taller</h1>
            <p class="text-sm text-slate-500">Monitoreo de existencias y registro de movimientos directamente en <code>Productos_inventario</code>.</p>
          </div>
          <button onclick="InventarioModule.openAjusteModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-inventario);">
            ${Icons.get('refresh-cw', 'w-4 h-4', 16)} Ajuste Rápido de Stock
          </button>
        </div>

        <!-- Stock Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="erp-card p-4 border-l-4 border-l-rose-500">
            <span class="text-xs font-bold uppercase text-slate-500">Alerta: Stock Crítico (≤ ${G_STOCK_CRITICO_LIMITE})</span>
            <div class="text-2xl font-extrabold text-rose-700 mt-1">
              ${this.inventarioCache.filter(i => i.statusLevel === 'critical').length} productos
            </div>
            <span class="text-xs text-rose-600">Requieren abastecimiento inmediato</span>
          </div>

          <div class="erp-card p-4 border-l-4 border-l-amber-500">
            <span class="text-xs font-bold uppercase text-slate-500">Atención: Nivel Preventivo (6–${G_STOCK_PREVENTIVO_LIMITE})</span>
            <div class="text-2xl font-extrabold text-amber-700 mt-1">
              ${this.inventarioCache.filter(i => i.statusLevel === 'warning').length} productos
            </div>
            <span class="text-xs text-amber-600">Cerca del umbral de reorden</span>
          </div>

          <div class="erp-card p-4 border-l-4 border-l-emerald-500">
            <span class="text-xs font-bold uppercase text-slate-500">Nivel Óptimo (> ${G_STOCK_PREVENTIVO_LIMITE})</span>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">
              ${this.inventarioCache.filter(i => i.statusLevel === 'optimal').length} productos
            </div>
            <span class="text-xs text-emerald-600">Abastecimiento adecuado</span>
          </div>
        </div>

        <!-- Inventory Table -->
        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Código / Producto</th>
                  <th>Tipo</th>
                  <th>Existencias Físicas</th>
                  <th>Merma Acumulada</th>
                  <th>Última Actualización</th>
                  <th>Semáforo Alerta</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${this.inventarioCache.length === 0 ? `
                  <tr>
                    <td colspan="7" class="text-center py-8 text-slate-400">No hay registros en Productos_inventario.</td>
                  </tr>
                ` : this.inventarioCache.map(inv => `
                  <tr class="${inv.statusLevel === 'critical' ? 'bg-rose-50/40' : ''}">
                    <td>
                      <span class="font-mono text-xs font-bold text-amber-800">PRD-${inv.id_codigo}</span>
                      <div class="font-bold text-slate-800 text-xs">${esc(inv.descripcion || 'Producto')}</div>
                    </td>
                    <td class="text-xs text-slate-600">${esc(inv.tipo || '')}</td>
                    <td>
                      <span class="font-mono text-base font-extrabold ${inv.statusLevel === 'critical' ? 'text-rose-700' : 'text-slate-800'}">
                        ${Number(inv.existencias || 0)}
                      </span>
                      <span class="text-xs text-slate-500">${esc(inv.unidad_medida || 'Pzas')}</span>
                    </td>
                    <td>
                      <span class="inline-block px-2 py-0.5 rounded text-xs font-semibold ${Number(inv.merma) > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'}">
                        ${Number(inv.merma || 0)} ${esc(inv.unidad_medida || '')}
                      </span>
                    </td>
                    <td class="text-xs text-slate-500 font-mono">${esc(inv.fecha_actualizacion || 'Sin fecha')}</td>
                    <td>
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        inv.statusLevel === 'critical' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                        inv.statusLevel === 'warning' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                        'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }">
                        <span class="w-2 h-2 rounded-full ${
                          inv.statusLevel === 'critical' ? 'bg-rose-600' :
                          inv.statusLevel === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                        }"></span>
                        ${inv.statusLevel === 'critical' ? 'Stock Crítico' : inv.statusLevel === 'warning' ? 'Preventivo' : 'Óptimo'}
                      </span>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      <button onclick="InventarioModule.openAjusteModal(${inv.id_codigo})" class="btn btn-secondary btn-sm text-xs" title="Ajustar Existencias o Merma">
                        ${Icons.get('sliders', 'w-3.5 h-3.5', 14)} Ajustar
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  async openAjusteModal(idCodigoDefault = null) {
    try {
      const items = this.inventarioCache.length > 0 ? this.inventarioCache : await API.inventario.obtenerTodos();
      if (!items || items.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'No hay productos en inventario.');
        return;
      }

      const esc = (v) => App.escapeHtml(v);
      const bodyHtml = `
        <form id="form-ajuste" class="space-y-4" onsubmit="event.preventDefault(); InventarioModule.saveAjuste();">
          <div>
            <label class="form-label">Producto en Inventario *</label>
            <select id="ajuste-prod-id" required class="form-select">
              ${items.map(i => `
                <option value="${i.id_codigo}" ${idCodigoDefault && String(i.id_codigo) === String(idCodigoDefault) ? 'selected' : ''}>
                  PRD-${i.id_codigo} - ${esc(i.descripcion)} (Actual: ${i.existencias} ${esc(i.unidad_medida || '')})
                </option>
              `).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Tipo de Movimiento *</label>
              <select id="ajuste-tipo" class="form-select">
                <option value="ENTRADA">Entrada / Abastecimiento (+)</option>
                <option value="SALIDA">Salida / Consumo Taller (-)</option>
                <option value="MERMA">Registro de Merma / Daño (M)</option>
              </select>
            </div>
            <div>
              <label class="form-label">Cantidad a Aplicar *</label>
              <input type="number" step="1" min="1" id="ajuste-cant" required class="form-control font-mono" value="1" />
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-ajuste" class="btn text-white" style="background-color: var(--mod-inventario);">Aplicar Ajuste en MySQL</button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Ajuste Rápido de Inventario & Merma',
        body: bodyHtml
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async saveAjuste() {
    const idCodigo = parseInt(document.getElementById('ajuste-prod-id')?.value || '0', 10);
    const tipo = document.getElementById('ajuste-tipo')?.value || 'ENTRADA';
    const cant = parseInt(document.getElementById('ajuste-cant')?.value || '0', 10);

    if (!idCodigo || isNaN(cant) || cant <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Selecciona un producto e ingresa una cantidad entera positiva.');
      return;
    }

    const btn = document.getElementById('btn-save-ajuste');
    if (btn) { btn.disabled = true; btn.textContent = 'Aplicando...'; }

    try {
      const res = await API.inventario.ajustar(idCodigo, tipo, cant);
      Toast.success(`Inventario PRD-${idCodigo} actualizado en MySQL: Existencias ${res.existencias}, Merma ${res.merma}.`);
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Aplicar Ajuste en MySQL'; }
    }
  },

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarProductos() { return this.renderProductos(); },
  abrirModalProducto(idProducto = null) { return this.openProductoModal(idProducto); },
  guardarProducto(idProducto = null) { return this.saveProducto(idProducto); },
  eliminarProducto(idProducto) { return this.deleteProducto(idProducto); },
  renderizarExistencias() { return this.renderExistencias(); },
  abrirModalAjuste(idCodigo) { return this.openAjusteModal(idCodigo); },
  guardarAjusteInventario() { return this.saveAjuste(); }
};

window.InventarioModule = InventarioModule;
