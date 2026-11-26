/**
 * ERP Aplication - Proveedores Module (Vino / Borgoña - 100% MySQL Live)
 * Handles Supplier Directory & Fiscal data, Purchase Orders with progress bar, and Supplier Invoices.
 */
const ProveedoresModule = {
  proveedoresCache: [],
  pedidosCache: [],
  facturasCache: [],

  // ==========================================
  // 1. Directorio de Proveedores
  // ==========================================
  async renderizarDirectorio() {
    const suppliers = await API.proveedores.obtenerDirectorio();
    this.proveedoresCache = Array.isArray(suppliers) ? suppliers : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Directorio de Proveedores & Datos Fiscales</h1>
            <p class="text-sm text-slate-500">Gestión de abastecedores industriales y datos fiscales SAT en MySQL.</p>
          </div>
          <button onclick="ProveedoresModule.openProveedorModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-proveedores);">
            ${Icons.get('plus', 'w-4 h-4', 16)} Nuevo Proveedor
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${this.proveedoresCache.length === 0 ? `
            <div class="md:col-span-2 erp-card p-8 text-center text-xs text-slate-400">
              No hay proveedores registrados en la base de datos.
            </div>
          ` : this.proveedoresCache.map(s => `
            <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-proveedores);">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="text-base font-bold text-slate-800">${esc(s.nombre_comercial)}</h3>
                  <div class="text-xs text-slate-500 mt-0.5">${esc(s.nombre_fiscal || 'Razón social no registrada')}</div>
                  <div class="flex items-center gap-2 mt-2">
                    <span class="inline-block px-2 py-0.5 rounded text-[11px] font-bold ${Number(s.activo) === 0 ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800'}">
                      ${Number(s.activo) === 0 ? 'Inactivo' : 'Activo'}
                    </span>
                    ${s.fecha_alta ? `<span class="text-[11px] text-slate-400 font-mono">Alta: ${esc(s.fecha_alta)}</span>` : ''}
                  </div>
                </div>
                <div class="flex items-center gap-1">
                  <button onclick="ProveedoresModule.openProveedorModal(${s.id_proveedor})" class="btn btn-secondary btn-sm p-1.5" title="Editar Proveedor">
                    ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                  </button>
                  <button onclick="ProveedoresModule.eliminarProveedor(${s.id_proveedor})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600" title="Eliminar Proveedor">
                    ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
                  </button>
                </div>
              </div>

              <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg text-xs border border-slate-200">
                <div>
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Contacto Comercial</span>
                  <div class="text-slate-700 font-medium mt-1">${esc(s.email || 'Sin correo')}</div>
                  <div class="text-slate-500">${esc(s.telefono || 'Sin teléfono')}</div>
                  ${s.email_facturacion ? `<div class="text-[11px] text-slate-500 mt-1">CFDI: ${esc(s.email_facturacion)}</div>` : ''}
                </div>

                <div>
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Datos Fiscales (SAT)</span>
                  <div class="font-mono font-bold text-slate-800 mt-1">${esc(s.rfc || 'Sin RFC')}</div>
                  <div class="text-slate-600 truncate" title="${esc(s.regimen_fiscal || '')}">${esc(s.regimen_fiscal || 'Régimen por definir')}</div>
                  <div class="text-[11px] text-slate-500 font-mono">CP: ${esc(s.codigo_postal || 'N/A')}</div>
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>${Number(s.total_pedidos || 0)} órdenes de compra emitidas</span>
                <a href="#proveedores/pedidos" class="text-rose-800 font-semibold hover:underline">
                  Ver pedidos de compra →
                </a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderDirectorio() {
    return this.renderizarDirectorio();
  },

  async abrirModalProveedor(supplierId = null) {
    const isEdit = !!supplierId;
    let s = null;

    if (isEdit) {
      s = this.proveedoresCache.find(item => String(item.id_proveedor) === String(supplierId)) || null;
      if (!s) {
        try {
          const all = await API.proveedores.obtenerDirectorio();
          s = (Array.isArray(all) ? all : []).find(item => String(item.id_proveedor) === String(supplierId)) || null;
        } catch (err) {
          GestorErrores.procesarErrorApi(err);
          return;
        }
      }
    }

    const esc = (v) => App.escapeHtml(v);
    const bodyHtml = `
      <form id="form-prov" novalidate class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarProveedor(${supplierId || 'null'});">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Nombre Comercial *</label>
            <input type="text" id="prov-nombre" required class="form-control" value="${s ? esc(s.nombre_comercial) : ''}" placeholder="Ej. Aceros y Perfiles Monterrey" />
          </div>
          <div>
            <label class="form-label">Estado</label>
            <select id="prov-activo" class="form-select">
              <option value="1" ${!s || Number(s.activo) !== 0 ? 'selected' : ''}>Activo</option>
              <option value="0" ${s && Number(s.activo) === 0 ? 'selected' : ''}>Inactivo</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Email Comercial</label>
            <input type="email" id="prov-email" class="form-control" value="${s ? esc(s.email || '') : ''}" placeholder="ventas@proveedor.com" />
          </div>
          <div>
            <label class="form-label">Teléfono</label>
            <input type="tel" id="prov-tel" class="form-control" value="${s ? esc(s.telefono || '') : ''}" placeholder="+52 (81) 0000-0000" />
          </div>
        </div>

        <!-- Fiscal sub-form -->
        <div class="p-3 bg-rose-50 border border-rose-200 rounded-lg space-y-3">
          <span class="text-xs font-bold uppercase tracking-wider text-rose-900 block">Proveedores_datos_fiscales (SAT)</span>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label">RFC del Proveedor</label>
              <input type="text" id="prov-rfc" class="form-control font-mono uppercase" value="${s ? esc(s.rfc || '') : ''}" placeholder="CAM920311K90" maxlength="13" />
            </div>
            <div>
              <label class="form-label">Nombre o Razón Social Fiscal</label>
              <input type="text" id="prov-razon" class="form-control" value="${s ? esc(s.nombre_fiscal || '') : ''}" placeholder="Razón social ante el SAT" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2">
              <label class="form-label">Régimen Fiscal</label>
              <input type="text" id="prov-regimen" class="form-control text-xs" value="${s ? esc(s.regimen_fiscal || '601 - General de Ley Personas Morales') : '601 - General de Ley Personas Morales'}" />
            </div>
            <div>
              <label class="form-label">Código Postal</label>
              <input type="text" id="prov-cp" class="form-control font-mono" value="${s ? esc(s.codigo_postal || '') : ''}" placeholder="64500" maxlength="5" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label">Email de Facturación</label>
              <input type="email" id="prov-email-fact" class="form-control" value="${s ? esc(s.email_facturacion || '') : ''}" placeholder="facturas@proveedor.com" />
            </div>
            <div>
              <label class="form-label">Dirección Fiscal</label>
              <input type="text" id="prov-dir" class="form-control text-xs" value="${s ? esc(s.direccion_fiscal || '') : ''}" placeholder="Calle, número, colonia, ciudad" />
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" id="btn-save-prov" class="btn text-white" style="background-color: var(--mod-proveedores);">${isEdit ? 'Actualizar Proveedor' : 'Registrar Proveedor'}</button>
        </div>
      </form>
    `;

    Modal.open({
      title: isEdit ? `Editar Proveedor: ${esc(s.nombre_comercial)}` : 'Registrar Proveedor Industrial',
      body: bodyHtml,
      size: 'lg'
    });
  },

  openProveedorModal(supplierId = null) {
    return this.abrirModalProveedor(supplierId);
  },

  async guardarProveedor(supplierId) {
    const nombre = (document.getElementById('prov-nombre')?.value || '').trim();
    const activo = parseInt(document.getElementById('prov-activo')?.value ?? '1', 10);
    const email = (document.getElementById('prov-email')?.value || '').trim();
    const tel = (document.getElementById('prov-tel')?.value || '').trim();

    const rfc = (document.getElementById('prov-rfc')?.value || '').trim().toUpperCase();
    const nombreFiscal = (document.getElementById('prov-razon')?.value || '').trim() || nombre;
    const regimen = (document.getElementById('prov-regimen')?.value || '').trim() || '601 - General de Ley Personas Morales';
    const cp = (document.getElementById('prov-cp')?.value || '').trim();
    const emailFact = (document.getElementById('prov-email-fact')?.value || '').trim() || email;
    const dirFiscal = (document.getElementById('prov-dir')?.value || '').trim();

    if (!nombre) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'El nombre comercial del proveedor es obligatorio.');
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El formato del correo electrónico del proveedor no es válido.');
      return;
    }

    if (emailFact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailFact)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El formato del correo de facturación no es válido.');
      return;
    }

    if (rfc && !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(rfc)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El formato del RFC del proveedor no es válido (12 o 13 caracteres SAT).');
      return;
    }

    if (cp && !/^\d{5}$/.test(cp)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El código postal debe contener 5 dígitos numéricos.');
      return;
    }

    const payload = {
      nombre_comercial: nombre,
      telefono: tel || null,
      email: email || null,
      activo,
      rfc,
      nombre_fiscal: nombreFiscal,
      regimen_fiscal: regimen,
      codigo_postal: cp || null,
      email_facturacion: emailFact || null,
      direccion_fiscal: dirFiscal || null
    };

    const btn = document.getElementById('btn-save-prov');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      if (supplierId) {
        await API.proveedores.actualizar(supplierId, payload);
        Toast.success(`Proveedor "${nombre}" actualizado en MySQL.`);
      } else {
        await API.proveedores.crear(payload);
        Toast.success(`Proveedor "${nombre}" registrado en MySQL.`);
      }
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = supplierId ? 'Actualizar Proveedor' : 'Registrar Proveedor'; }
    }
  },

  saveProveedor(supplierId) {
    return this.guardarProveedor(supplierId);
  },

  async eliminarProveedor(supplierId) {
    const prov = this.proveedoresCache.find(p => String(p.id_proveedor) === String(supplierId));
    const nombre = prov ? prov.nombre_comercial : `#${supplierId}`;

    if (!confirm(`¿Eliminar al proveedor "${nombre}" de la base de datos MySQL?`)) {
      return;
    }

    try {
      await API.proveedores.eliminar(supplierId);
      Toast.info(`Proveedor "${nombre}" eliminado de MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 2. Pedidos a Proveedores (Órdenes de Compra)
  // ==========================================
  getPedidoEstado(p) {
    const sol = Number(p.cantidad_solicitada) || 0;
    const rec = Number(p.cantidad_recibida) || 0;
    if (sol > 0 && rec >= sol) return 'Completo';
    if (rec > 0) return 'Parcial';
    return 'Pendiente';
  },

  async renderizarPedidos() {
    const pedidos = await API.proveedores.obtenerPedidos();
    this.pedidosCache = Array.isArray(pedidos) ? pedidos : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Órdenes de Compra a Proveedores</h1>
            <p class="text-sm text-slate-500">Comparativa cuantitativa en tiempo real: Solicitado vs Recibido en MySQL.</p>
          </div>
          <button onclick="ProveedoresModule.openNuevoPedidoModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-proveedores);">
            ${Icons.get('plus', 'w-4 h-4', 16)} Nueva Orden de Compra
          </button>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Folio OC</th>
                  <th>Proveedor</th>
                  <th>Producto / Insumo</th>
                  <th>Pedido Comercial</th>
                  <th class="w-52">Solicitado vs Recibido</th>
                  <th>Fecha Recepción</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${this.pedidosCache.length === 0 ? `
                  <tr>
                    <td colspan="8" class="text-center py-8 text-slate-400">No hay órdenes de compra a proveedores registradas.</td>
                  </tr>
                ` : this.pedidosCache.map(p => {
                  const solicitada = Number(p.cantidad_solicitada) || 1;
                  const recibida = Number(p.cantidad_recibida) || 0;
                  const pct = Math.min(100, Math.round((recibida / solicitada) * 100));
                  const estado = this.getPedidoEstado(p);

                  return `
                    <tr>
                      <td class="font-mono font-bold text-rose-900">OC-${p.id_folio}</td>
                      <td>
                        <div class="font-bold text-slate-800 text-xs">${esc(p.proveedor_nombre || 'Proveedor')}</div>
                      </td>
                      <td>
                        <div class="text-xs font-medium text-slate-800">${esc(p.producto_descripcion || 'Producto')}</div>
                        <div class="font-mono text-[11px] text-slate-400">PRD-${p.id_codigo}</div>
                      </td>
                      <td class="font-mono text-xs text-blue-700 font-semibold">PED-${p.id_pedido}</td>
                      <td>
                        <div class="space-y-1">
                          <div class="flex justify-between text-xs font-semibold">
                            <span class="text-slate-600">${recibida} de ${solicitada} ${esc(p.unidad_medida || '')}</span>
                            <span class="font-bold ${pct === 100 ? 'text-emerald-600' : 'text-slate-800'}">${pct}%</span>
                          </div>
                          <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                            <div class="${pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-amber-500' : 'bg-slate-300'} h-full rounded-full transition-all" style="width: ${pct}%;"></div>
                          </div>
                        </div>
                      </td>
                      <td class="text-xs text-slate-600 font-mono">${esc(p.fecha_recepcion || 'Pendiente')}</td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          estado === 'Completo' ? 'bg-emerald-100 text-emerald-800' :
                          estado === 'Parcial' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                        }">
                          ${estado}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        ${estado !== 'Completo' ? `
                          <button onclick="ProveedoresModule.openRecepcionModal(${p.id_folio})" class="btn btn-secondary btn-sm text-xs" title="Registrar Recepción">
                            ${Icons.get('truck', 'w-3.5 h-3.5 text-rose-800', 14)} Recibir
                          </button>
                        ` : `
                          <span class="text-xs text-emerald-600 font-semibold">Entregado</span>
                        `}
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

  renderPedidos() {
    return this.renderizarPedidos();
  },

  async abrirModalNuevoPedido() {
    try {
      const [proveedores, productos, pedidos] = await Promise.all([
        API.proveedores.obtenerDirectorio(),
        API.productos.obtenerTodos(),
        API.pedidos.obtenerTodos()
      ]);

      const provList = Array.isArray(proveedores) ? proveedores : [];
      const prodList = Array.isArray(productos) ? productos : [];
      const pedList = Array.isArray(pedidos) ? pedidos : [];

      if (provList.length === 0 || prodList.length === 0 || pedList.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Se requiere al menos un proveedor, un producto y un pedido comercial para emitir una OC.');
        return;
      }

      const esc = (v) => App.escapeHtml(v);
      const bodyHtml = `
        <form id="form-oc" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarNuevoPedido();">
          <div>
            <label class="form-label">Proveedor *</label>
            <select id="oc-prov" required class="form-select">
              ${provList.map(p => `<option value="${p.id_proveedor}">${esc(p.nombre_comercial)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="form-label">Producto / Materia Prima Requerida *</label>
            <select id="oc-prod" required class="form-select">
              ${prodList.map(p => `<option value="${p.id_codigo}">PRD-${p.id_codigo} - ${esc(p.descripcion)} (${esc(p.unidad_medida || '')})</option>`).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Pedido Comercial Asociado *</label>
              <select id="oc-ped" required class="form-select">
                ${pedList.map(ped => `<option value="${ped.id_pedido}">PED-${ped.id_pedido} • ${esc(ped.cliente_nombre || 'Cliente')}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">Cantidad a Solicitar *</label>
              <input type="number" step="0.01" min="1" id="oc-cant" required class="form-control font-mono" value="10" />
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-oc" class="btn text-white" style="background-color: var(--mod-proveedores);">Generar Orden de Compra</button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Generar Orden de Compra a Proveedor',
        body: bodyHtml
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  openNuevoPedidoModal() {
    return this.abrirModalNuevoPedido();
  },

  async guardarNuevoPedido() {
    const provId = parseInt(document.getElementById('oc-prov')?.value || '0', 10);
    const prodId = parseInt(document.getElementById('oc-prod')?.value || '0', 10);
    const pedId = parseInt(document.getElementById('oc-ped')?.value || '0', 10);
    const cant = parseFloat(document.getElementById('oc-cant')?.value || '0');

    if (!provId || !prodId || !pedId) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Proveedor, producto y pedido comercial son obligatorios.');
      return;
    }

    if (isNaN(cant) || cant <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-006', 'La cantidad a solicitar debe ser mayor a 0.');
      return;
    }

    const btn = document.getElementById('btn-save-oc');
    if (btn) { btn.disabled = true; btn.textContent = 'Generando...'; }

    try {
      const res = await API.proveedores.crearPedido({
        id_proveedor: provId,
        id_codigo: prodId,
        id_pedido: pedId,
        cantidad_solicitada: cant
      });
      Toast.success(`Orden de Compra OC-${res.id_folio} generada en MySQL.`);
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Generar Orden de Compra'; }
    }
  },

  saveNuevoPedido() {
    return this.guardarNuevoPedido();
  },

  abrirModalRecepcion(idFolio) {
    const pedido = this.pedidosCache.find(p => String(p.id_folio) === String(idFolio));
    if (!pedido) return;

    const solicitada = Number(pedido.cantidad_solicitada) || 0;
    const recibida = Number(pedido.cantidad_recibida) || 0;
    const faltante = Math.max(0, solicitada - recibida);
    const esc = (v) => App.escapeHtml(v);

    const bodyHtml = `
      <form id="form-rec" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarRecepcion(${idFolio});">
        <div class="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
          Registrar llegada de mercancía para la Orden <strong>OC-${pedido.id_folio}</strong> (${esc(pedido.producto_descripcion || '')}).
          <br>Solicitado: <strong>${solicitada}</strong> | Recibido: <strong>${recibida}</strong> | Pendiente: <strong>${faltante}</strong>
        </div>

        <div>
          <label class="form-label">Cantidad que está ingresando ahora al Almacén *</label>
          <input type="number" step="1" min="1" max="${faltante}" id="rec-cant" required class="form-control font-mono font-bold text-base" value="${faltante}" />
          <p class="text-[11px] text-slate-500 mt-1">Al confirmar, MySQL actualizará la orden e incrementará el stock en <code>Productos_inventario</code>.</p>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" id="btn-save-rec" class="btn btn-success">Ingresar a Almacén</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Recepción de Insumos: OC-${pedido.id_folio}`,
      body: bodyHtml
    });
  },

  openRecepcionModal(idFolio) {
    return this.abrirModalRecepcion(idFolio);
  },

  async guardarRecepcion(idFolio) {
    const pedido = this.pedidosCache.find(p => String(p.id_folio) === String(idFolio));
    if (!pedido) return;

    const cantNueva = parseFloat(document.getElementById('rec-cant')?.value || '0');
    const faltante = Math.max(0, Number(pedido.cantidad_solicitada) - Number(pedido.cantidad_recibida || 0));

    if (isNaN(cantNueva) || cantNueva <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'La cantidad a ingresar al almacén debe ser mayor a 0.');
      return;
    }

    if (cantNueva > faltante) {
      GestorErrores.notificarErrorFuncional('USR-VAL-006', `La cantidad a ingresar (${cantNueva}) excede las unidades pendientes por recibir (${faltante}).`);
      return;
    }

    const btn = document.getElementById('btn-save-rec');
    if (btn) { btn.disabled = true; btn.textContent = 'Registrando...'; }

    try {
      await API.proveedores.registrarRecepcion(idFolio, cantNueva);
      Toast.success(`Ingresadas ${cantNueva} unidades a almacén en MySQL.`);
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Ingresar a Almacén'; }
    }
  },

  saveRecepcion(idFolio) {
    return this.guardarRecepcion(idFolio);
  },

  // ==========================================
  // 3. Facturas de Proveedores
  // ==========================================
  async renderizarFacturas() {
    const facturas = await API.proveedores.obtenerFacturas();
    this.facturasCache = Array.isArray(facturas) ? facturas : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Facturas de Compra (Proveedores_facturas)</h1>
            <p class="text-sm text-slate-500">Registro y detalle de comprobantes fiscales vinculados a órdenes de compra en MySQL.</p>
          </div>
          <button onclick="ProveedoresModule.abrirModalFacturaProveedor()" class="btn shadow-sm text-white" style="background-color: var(--mod-proveedores);">
            ${Icons.get('plus', 'w-4 h-4', 16)} Registrar Factura
          </button>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>ID Factura</th>
                  <th>Orden de Compra</th>
                  <th>Proveedor Emisor</th>
                  <th>Producto / Recepción</th>
                  <th>Detalle de Factura</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${this.facturasCache.length === 0 ? `
                  <tr>
                    <td colspan="6" class="text-center py-8 text-slate-400">No hay facturas de proveedores registradas en la base de datos.</td>
                  </tr>
                ` : this.facturasCache.map(f => `
                  <tr>
                    <td class="font-mono font-bold text-slate-800">FP-${f.id_factura_proveedor}</td>
                    <td class="font-mono text-xs text-rose-900 font-semibold">OC-${f.id_folio}</td>
                    <td>
                      <div class="font-bold text-slate-800 text-xs">${esc(f.proveedor_nombre || 'Proveedor')}</div>
                    </td>
                    <td>
                      <div class="text-xs text-slate-700 font-medium">${esc(f.producto_descripcion || '')}</div>
                      <div class="text-[11px] text-slate-500 font-mono">Recibido: ${Number(f.cantidad_recibida || 0)} de ${Number(f.cantidad_solicitada || 0)}</div>
                    </td>
                    <td class="text-xs text-slate-700 max-w-md">${esc(f.detalle_factura || '')}</td>
                    <td class="text-right whitespace-nowrap">
                      <button onclick="ProveedoresModule.abrirModalFacturaProveedor(${f.id_factura_proveedor})" class="btn btn-secondary btn-sm text-xs" title="Editar Detalle">
                        ${Icons.get('edit', 'w-3.5 h-3.5', 14)} Editar Detalle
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

  renderFacturas() {
    return this.renderizarFacturas();
  },

  async abrirModalFacturaProveedor(idFacturaProveedor = null) {
    const isEdit = !!idFacturaProveedor;
    const esc = (v) => App.escapeHtml(v);

    if (isEdit) {
      const f = this.facturasCache.find(item => String(item.id_factura_proveedor) === String(idFacturaProveedor));
      if (!f) return;

      const bodyHtml = `
        <form id="form-fp" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarFacturaProveedor(${idFacturaProveedor});">
          <div class="p-3 bg-slate-50 border border-slate-200 rounded text-xs">
            Factura <strong>FP-${f.id_factura_proveedor}</strong> • Orden <strong>OC-${f.id_folio}</strong> • ${esc(f.proveedor_nombre || '')}
          </div>

          <div>
            <label class="form-label">Detalle de la Factura *</label>
            <textarea id="fp-detalle" required rows="3" class="form-control text-xs" placeholder="Ej. Factura F-1020 por 10 piezas...">${esc(f.detalle_factura || '')}</textarea>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-fp" class="btn text-white" style="background-color: var(--mod-proveedores);">Actualizar Detalle</button>
          </div>
        </form>
      `;

      Modal.open({
        title: `Editar Factura FP-${f.id_factura_proveedor}`,
        body: bodyHtml
      });
      return;
    }

    try {
      const [pedidos, facturas] = await Promise.all([
        API.proveedores.obtenerPedidos(),
        API.proveedores.obtenerFacturas()
      ]);

      const facturados = new Set((Array.isArray(facturas) ? facturas : []).map(f => String(f.id_folio)));
      const disponibles = (Array.isArray(pedidos) ? pedidos : []).filter(p => !facturados.has(String(p.id_folio)));

      if (disponibles.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-005', 'Todas las órdenes de compra actuales ya tienen una factura asociada.');
        return;
      }

      const bodyHtml = `
        <form id="form-fp" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarFacturaProveedor(null);">
          <div>
            <label class="form-label">Orden de Compra Asociada (OC) *</label>
            <select id="fp-folio" required class="form-select">
              ${disponibles.map(p => `
                <option value="${p.id_folio}">OC-${p.id_folio} • ${esc(p.proveedor_nombre || '')} • ${esc(p.producto_descripcion || '')}</option>
              `).join('')}
            </select>
          </div>

          <div>
            <label class="form-label">Detalle de la Factura *</label>
            <textarea id="fp-detalle" required rows="3" class="form-control text-xs" placeholder="Folio de factura del proveedor, monto y estado de pago..."></textarea>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-fp" class="btn text-white" style="background-color: var(--mod-proveedores);">Registrar en MySQL</button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Registrar Factura de Proveedor',
        body: bodyHtml
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async guardarFacturaProveedor(idFacturaProveedor = null) {
    const detalle = (document.getElementById('fp-detalle')?.value || '').trim();
    if (!detalle) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'El detalle de la factura es obligatorio.');
      return;
    }

    const btn = document.getElementById('btn-save-fp');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      if (idFacturaProveedor) {
        await API.proveedores.actualizarFactura(idFacturaProveedor, { detalle_factura: detalle });
        Toast.success(`Factura FP-${idFacturaProveedor} actualizada en MySQL.`);
      } else {
        const idFolio = parseInt(document.getElementById('fp-folio')?.value || '0', 10);
        if (!idFolio) {
          GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Selecciona una orden de compra.');
          return;
        }
        const res = await API.proveedores.crearFactura({ id_folio: idFolio, detalle_factura: detalle });
        Toast.success(`Factura FP-${res.id_factura_proveedor} registrada en MySQL.`);
      }
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = idFacturaProveedor ? 'Actualizar Detalle' : 'Registrar en MySQL'; }
    }
  }
};

window.ProveedoresModule = ProveedoresModule;
