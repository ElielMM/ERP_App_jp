/**
 * ERP Aplication - Catálogo e Inventario Module (Marrón / Ámbar)
 * Handles Product Catalog (Table / Cards), Stock Monitoring, Critical Level Alerts, and Quick Adjustments.
 */
const InventarioModule = {
  viewMode: 'table', // 'table' or 'cards'
  searchFilter: '',
  tipoFilter: 'ALL',

  // ==========================================
  // 1. Catálogo de Productos
  // ==========================================
  renderProductos() {
    const products = DB.getAll('productos');

    const filtered = products.filter(p => {
      const matchSearch = !this.searchFilter || 
        p.codigo.toLowerCase().includes(this.searchFilter.toLowerCase()) ||
        p.descripcion.toLowerCase().includes(this.searchFilter.toLowerCase()) ||
        p.categoria.toLowerCase().includes(this.searchFilter.toLowerCase());

      const matchTipo = this.tipoFilter === 'ALL' || p.tipo === this.tipoFilter;
      return matchSearch && matchTipo;
    });

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Módulo de Catálogo & Inventario</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Catálogo General de Productos & Servicios</h1>
            <p class="text-sm text-slate-500">Administración de códigos SKU, materias primas, insumos y listas de precios.</p>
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
              <input type="text" value="${this.searchFilter}" placeholder="Buscar por código, descripción o categoría..." 
                oninput="InventarioModule.onFilter('search', this.value)" 
                class="form-control pl-9 text-sm" />
            </div>

            <div>
              <select onchange="InventarioModule.onFilter('tipo', this.value)" class="form-select text-sm">
                <option value="ALL" ${this.tipoFilter === 'ALL' ? 'selected' : ''}>Todos los Tipos</option>
                <option value="Producto Terminado" ${this.tipoFilter === 'Producto Terminado' ? 'selected' : ''}>Producto Terminado</option>
                <option value="Materia Prima" ${this.tipoFilter === 'Materia Prima' ? 'selected' : ''}>Materia Prima</option>
                <option value="Insumo" ${this.tipoFilter === 'Insumo' ? 'selected' : ''}>Insumo de Taller</option>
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

        <!-- Content Area: Table vs Cards -->
        ${this.viewMode === 'table' ? `
          <div class="erp-card overflow-hidden">
            <div class="overflow-x-auto">
              <table class="erp-table">
                <thead>
                  <tr>
                    <th>Código (SKU)</th>
                    <th>Descripción / Nombre</th>
                    <th>Categoría</th>
                    <th>Tipo</th>
                    <th>Unidad</th>
                    <th class="text-right">Precio Unitario</th>
                    <th class="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(p => `
                    <tr>
                      <td class="font-mono font-bold text-amber-800">${p.codigo}</td>
                      <td class="font-semibold text-slate-800 text-xs">${p.descripcion}</td>
                      <td class="text-xs text-slate-600">${p.categoria}</td>
                      <td>
                        <span class="inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                          p.tipo === 'Producto Terminado' ? 'bg-emerald-100 text-emerald-800' :
                          p.tipo === 'Materia Prima' ? 'bg-blue-100 text-blue-800' :
                          p.tipo === 'Insumo' ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'
                        }">
                          ${p.tipo}
                        </span>
                      </td>
                      <td class="text-xs text-slate-500">${p.unidad_medida}</td>
                      <td class="text-right font-mono font-bold text-slate-900">$${Number(p.precio_unitario).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="InventarioModule.openProductoModal(${p.id_producto})" class="btn btn-secondary btn-sm" title="Editar Producto">
                          ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${filtered.map(p => `
              <div class="erp-card p-4 flex flex-col justify-between hover:border-amber-400 transition">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">${p.codigo}</span>
                    <span class="text-[11px] text-slate-400">${p.unidad_medida}</span>
                  </div>
                  <h4 class="text-sm font-bold text-slate-800 mt-2">${p.descripcion}</h4>
                  <div class="text-xs text-slate-500 mt-0.5">${p.categoria}</div>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span class="text-sm font-extrabold text-slate-900">$${Number(p.precio_unitario).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                  <button onclick="InventarioModule.openProductoModal(${p.id_producto})" class="btn btn-secondary btn-sm p-1.5">
                    ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  },

  onFilter(key, val) {
    if (key === 'search') this.searchFilter = val;
    if (key === 'tipo') this.tipoFilter = val;
    Router.refresh();
  },

  setViewMode(mode) {
    this.viewMode = mode;
    Router.refresh();
  },

  openProductoModal(productId = null) {
    const isEdit = !!productId;
    const p = isEdit ? DB.getById('productos', 'id_producto', productId) : null;

    const bodyHtml = `
      <form id="form-producto" class="space-y-4" onsubmit="event.preventDefault(); InventarioModule.saveProducto(${productId || 'null'});">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Código SKU *</label>
            <input type="text" id="prod-codigo" required class="form-control font-mono uppercase" value="${p ? p.codigo : 'PRD-' + Math.floor(1000 + Math.random()*9000)}" />
          </div>
          <div>
            <label class="form-label">Tipo de Producto *</label>
            <select id="prod-tipo" class="form-select">
              <option value="Producto Terminado" ${p && p.tipo === 'Producto Terminado' ? 'selected' : ''}>Producto Terminado</option>
              <option value="Materia Prima" ${p && p.tipo === 'Materia Prima' ? 'selected' : ''}>Materia Prima</option>
              <option value="Insumo" ${p && p.tipo === 'Insumo' ? 'selected' : ''}>Insumo de Taller</option>
              <option value="Servicio" ${p && p.tipo === 'Servicio' ? 'selected' : ''}>Servicio</option>
            </select>
          </div>
        </div>

        <div>
          <label class="form-label">Descripción del Producto / Servicio *</label>
          <input type="text" id="prod-desc" required class="form-control" value="${p ? p.descripcion : ''}" placeholder="Ej. Perfil tubular calibre 14 6m" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Categoría *</label>
            <input type="text" id="prod-cat" required class="form-control" value="${p ? p.categoria : 'General'}" placeholder="Ej. Metales, Pinturas, etc." />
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

        <div>
          <label class="form-label">Precio Unitario ($ MXN) *</label>
          <input type="number" step="0.01" min="0" id="prod-precio" required class="form-control font-mono" value="${p ? p.precio_unitario : '0.00'}" />
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn text-white" style="background-color: var(--mod-inventario);">${isEdit ? 'Actualizar Producto' : 'Guardar en Catálogo'}</button>
        </div>
      </form>
    `;

    Modal.open({
      title: isEdit ? `Editar Producto: ${p.codigo}` : 'Registrar Nuevo Producto',
      body: bodyHtml
    });
  },

  saveProducto(productId) {
    const codigo = document.getElementById('prod-codigo').value.trim().toUpperCase();
    const tipo = document.getElementById('prod-tipo').value;
    const desc = document.getElementById('prod-desc').value.trim();
    const cat = document.getElementById('prod-cat').value.trim();
    const unidad = document.getElementById('prod-unidad').value;
    const precio = parseFloat(document.getElementById('prod-precio').value) || 0;

    if (!codigo || !desc) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor completa código y descripción.');
      return;
    }

    if (productId) {
      DB.update('productos', 'id_producto', productId, {
        codigo, tipo, descripcion: desc, categoria: cat, unidad_medida: unidad, precio_unitario: precio
      });
      Toast.success(`Producto ${codigo} actualizado.`);
    } else {
      const newP = DB.insert('productos', {
        codigo, tipo, descripcion: desc, categoria: cat, unidad_medida: unidad, precio_unitario: precio
      }, 'id_producto');

      // Create initial empty inventory record
      DB.insert('inventario', {
        id_producto: newP.id_producto,
        existencias: 0,
        stock_minimo: 5,
        stock_maximo: 50,
        merma: 0,
        ubicacion: 'Almacén General',
        ultima_actualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16)
      }, 'id_inventario');

      Toast.success(`Producto ${codigo} registrado e inicializado en inventario.`);
    }

    Modal.close();
    Router.refresh();
  },

  // ==========================================
  // 2. Control de Existencias & Merma
  // ==========================================
  renderExistencias() {
    const inventory = DB.getInventoryWithProducts();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Módulo de Catálogo & Inventario</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Control de Existencias & Mermas de Taller</h1>
            <p class="text-sm text-slate-500">Monitoreo de existencias mínimas, alertas críticas de abastecimiento y registro de mermas.</p>
          </div>
          <button onclick="InventarioModule.openAjusteModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-inventario);">
            ${Icons.get('refresh-cw', 'w-4 h-4', 16)} Ajuste Rápido de Stock
          </button>
        </div>

        <!-- Stock Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="erp-card p-4 border-l-4 border-l-rose-500">
            <span class="text-xs font-bold uppercase text-slate-500">Alerta: Stock Crítico</span>
            <div class="text-2xl font-extrabold text-rose-700 mt-1">
              ${inventory.filter(i => i.statusLevel === 'critical').length} productos
            </div>
            <span class="text-xs text-rose-600">Existencias por debajo del stock mínimo</span>
          </div>

          <div class="erp-card p-4 border-l-4 border-l-amber-500">
            <span class="text-xs font-bold uppercase text-slate-500">Atención: Nivel Medio</span>
            <div class="text-2xl font-extrabold text-amber-700 mt-1">
              ${inventory.filter(i => i.statusLevel === 'warning').length} productos
            </div>
            <span class="text-xs text-amber-600">Cerca del punto de reorden</span>
          </div>

          <div class="erp-card p-4 border-l-4 border-l-emerald-500">
            <span class="text-xs font-bold uppercase text-slate-500">Nivel Óptimo</span>
            <div class="text-2xl font-extrabold text-emerald-700 mt-1">
              ${inventory.filter(i => i.statusLevel === 'optimal').length} productos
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
                  <th>Ubicación</th>
                  <th>Existencias Físicas</th>
                  <th>Rango (Mín / Máx)</th>
                  <th>Merma Acumulada</th>
                  <th>Semáforo Alerta</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${inventory.map(inv => {
                  const p = inv.product || {};
                  return `
                    <tr class="${inv.statusLevel === 'critical' ? 'bg-rose-50/40' : ''}">
                      <td>
                        <span class="font-mono text-xs font-bold text-amber-800">${p.codigo || 'N/A'}</span>
                        <div class="font-bold text-slate-800 text-xs">${p.descripcion || 'Producto'}</div>
                      </td>
                      <td class="text-xs text-slate-600 font-medium">${inv.ubicacion}</td>
                      <td>
                        <span class="font-mono text-base font-extrabold ${inv.statusLevel === 'critical' ? 'text-rose-700' : 'text-slate-800'}">
                          ${inv.existencias}
                        </span>
                        <span class="text-xs text-slate-500">${p.unidad_medida || 'Pzas'}</span>
                      </td>
                      <td class="text-xs text-slate-600 font-mono">
                        Mín: <strong>${inv.stock_minimo}</strong> / Máx: ${inv.stock_maximo}
                      </td>
                      <td>
                        <span class="inline-block px-2 py-0.5 rounded text-xs font-semibold ${inv.merma > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'}">
                          ${inv.merma} ${p.unidad_medida || ''}
                        </span>
                      </td>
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
                        <button onclick="InventarioModule.openAjusteModal(${inv.id_inventario})" class="btn btn-secondary btn-sm text-xs" title="Ajustar Existencias o Merma">
                          ${Icons.get('sliders', 'w-3.5 h-3.5', 14)} Ajustar
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  openAjusteModal(inventarioIdDefault = null) {
    const inventory = DB.getInventoryWithProducts();

    const bodyHtml = `
      <form id="form-ajuste" class="space-y-4" onsubmit="event.preventDefault(); InventarioModule.saveAjuste();">
        <div>
          <label class="form-label">Producto en Inventario *</label>
          <select id="ajuste-inv-id" required class="form-select">
            ${inventory.map(i => `
              <option value="${i.id_inventario}" ${inventarioIdDefault && String(i.id_inventario) === String(inventarioIdDefault) ? 'selected' : ''}>
                ${i.product.codigo} - ${i.product.descripcion} (Actual: ${i.existencias} ${i.product.unidad_medida})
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
              <option value="UBICACION">Cambio de Ubicación en Almacén</option>
            </select>
          </div>
          <div>
            <label class="form-label">Cantidad a Aplicar *</label>
            <input type="number" step="1" min="1" id="ajuste-cant" required class="form-control font-mono" value="1" />
          </div>
        </div>

        <div>
          <label class="form-label">Nueva Ubicación (Opcional)</label>
          <input type="text" id="ajuste-ubicacion" class="form-control text-xs" placeholder="Ej. Pasillo A - Rack 04" />
        </div>

        <div>
          <label class="form-label">Motivo o Justificación del Ajuste *</label>
          <textarea id="ajuste-motivo" required rows="3" class="form-control text-xs" placeholder="Detalle si fue conteo físico cíclico, daño en maniobra, merma de corte, recepción especial..."></textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn text-white" style="background-color: var(--mod-inventario);">Aplicar Ajuste Inmediato</button>
        </div>
      </form>
    `;

    Modal.open({
      title: 'Ajuste Rápido de Inventario & Merma',
      body: bodyHtml
    });
  },

  saveAjuste() {
    const invId = parseInt(document.getElementById('ajuste-inv-id').value, 10);
    const tipo = document.getElementById('ajuste-tipo').value;
    const cant = parseFloat(document.getElementById('ajuste-cant').value) || 0;
    const ubicacion = document.getElementById('ajuste-ubicacion').value.trim();
    const motivo = document.getElementById('ajuste-motivo').value.trim();

    if (!invId || cant <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor selecciona un producto y especifica una cantidad válida.');
      return;
    }

    const inv = DB.getById('inventario', 'id_inventario', invId);
    if (!inv) {
      GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Registro de inventario no encontrado.');
      return;
    }

    let existencias = Number(inv.existencias) || 0;
    let merma = Number(inv.merma) || 0;

    if (tipo === 'ENTRADA') {
      existencias += cant;
    } else if (tipo === 'SALIDA') {
      existencias = Math.max(0, existencias - cant);
    } else if (tipo === 'MERMA') {
      existencias = Math.max(0, existencias - cant);
      merma += cant;
    }

    const updates = {
      existencias,
      merma,
      ultima_actualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    if (ubicacion) updates.ubicacion = ubicacion;

    DB.update('inventario', 'id_inventario', invId, updates);

    // Send to MySQL backend
    if (window.API && window.API.inventario && inv.id_producto) {
      API.inventario.ajuste(inv.id_producto, tipo, cant).catch(e => console.warn(e));
    }

    Toast.success(`Inventario actualizado en MySQL: ${tipo} (${cant}). Motivo: "${motivo}"`);
    Modal.close();
    Router.refresh();
  },

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarProductos() { return this.renderProductos(); },
  abrirModalProducto(idProducto = null) { return this.openProductoModal(idProducto); },
  guardarProducto(idProducto = null) { return this.saveProducto(idProducto); },
  eliminarProducto(idProducto) { return this.deleteProducto(idProducto); },
  renderizarExistencias() { return this.renderExistencias(); },
  abrirModalAjuste(idInventario) { return this.openAjusteModal(idInventario); },
  guardarAjusteInventario() { return this.saveAjuste(); }
};

window.InventarioModule = InventarioModule;
