/**
 * ERP Aplication - Finanzas y Facturación Module (Morado - 100% MySQL Live)
 * Handles Invoices (Factura_cabecero & Factura_detalle), live calculations, and printable preview.
 */
const FacturacionModule = {
  tempInvoiceRows: [],
  modalPedidos: [],
  modalClientes: [],
  modalProductos: [],

  // ==========================================
  // 1. Facturas Emitidas Table
  // ==========================================
  async renderFacturas() {
    const invoices = await API.facturas.obtenerTodas();
    const list = Array.isArray(invoices) ? invoices : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-purple-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-purple-600">Módulo de Facturación</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Facturación & Comprobantes Fiscales</h1>
            <p class="text-sm text-slate-500">Emisión de comprobantes ligados a <code>Factura_cabecero</code> y <code>Factura_detalle</code> en MySQL.</p>
          </div>
          <button onclick="FacturacionModule.openNuevaFacturaModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-facturacion);">
            ${Icons.get('plus', 'w-4 h-4', 16)} Nueva Factura
          </button>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Pedido</th>
                  <th>Cliente Receptor & RFC</th>
                  <th>Fecha Emisión</th>
                  <th>Conceptos</th>
                  <th>Monto Total</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `
                  <tr>
                    <td colspan="7" class="text-center py-8 text-slate-400">No hay facturas registradas en la base de datos.</td>
                  </tr>
                ` : list.map(inv => `
                  <tr>
                    <td>
                      <div class="font-mono font-bold text-purple-800">FAC-${inv.id_factura}</div>
                    </td>
                    <td class="font-mono text-xs text-blue-700 font-semibold">PED-${inv.id_pedido}</td>
                    <td>
                      <div class="font-bold text-slate-800 text-xs">${esc(inv.nombre_fiscal || inv.cliente_nombre || 'Cliente')}</div>
                      <div class="font-mono text-[11px] text-slate-500">
                        ${esc(inv.rfc || 'Sin RFC')} • ${esc(inv.tipo_persona || 'Moral')}
                      </div>
                    </td>
                    <td class="text-xs text-slate-700 font-mono">${esc(inv.fecha_emision)}</td>
                    <td class="text-xs text-slate-600">${Number(inv.total_conceptos || 0)} concepto(s)</td>
                    <td>
                      <div class="font-extrabold text-slate-900 font-mono">$${Number(inv.monto_total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      <button onclick="FacturacionModule.viewFacturaFiscal(${inv.id_factura})" class="btn btn-secondary btn-sm" title="Ver Comprobante Fiscal / Imprimir PDF">
                        ${Icons.get('printer', 'w-3.5 h-3.5 text-purple-700', 14)} Comprobante
                      </button>
                      <button onclick="FacturacionModule.cancelFactura(${inv.id_factura})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Cancelar / Eliminar Factura">
                        ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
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

  async cancelFactura(facturaId) {
    if (!confirm(`¿Cancelar y eliminar la factura FAC-${facturaId} y sus partidas en MySQL?`)) {
      return;
    }

    try {
      await API.facturas.eliminar(facturaId);
      Toast.info(`Factura FAC-${facturaId} cancelada en MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 2. Modal Nueva Factura Multilínea en Vivo
  // ==========================================
  async openNuevaFacturaModal() {
    try {
      const [pedidos, clientes, productos] = await Promise.all([
        API.pedidos.obtenerTodos(),
        API.clientes.obtenerTodos(),
        API.productos.obtenerTodos()
      ]);

      this.modalPedidos = Array.isArray(pedidos) ? pedidos : [];
      this.modalClientes = Array.isArray(clientes) ? clientes : [];
      this.modalProductos = Array.isArray(productos) ? productos : [];

      if (this.modalPedidos.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Debe existir al menos un Pedido formalizado para poder facturar.');
        return;
      }
      if (this.modalProductos.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Debe existir al menos un Producto en el catálogo.');
        return;
      }

      const firstProd = this.modalProductos[0];
      this.tempInvoiceRows = [
        {
          id_codigo: firstProd.id_codigo,
          descripcion: firstProd.descripcion,
          precio_unitario: Number(firstProd.precio_unitario) || 0,
          descuento: 0
        }
      ];

      const esc = (v) => App.escapeHtml(v);
      const bodyHtml = `
        <form id="form-factura" class="space-y-5" onsubmit="event.preventDefault(); FacturacionModule.saveNuevaFactura();">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <div>
              <label class="form-label">Pedido Comercial Asociado *</label>
              <select id="fac-pedido" required class="form-select" onchange="FacturacionModule.onPedidoChange(this.value)">
                ${this.modalPedidos.map(o => `
                  <option value="${o.id_pedido}">PED-${o.id_pedido} • ${esc(o.cliente_nombre || 'Cliente')} (${esc(o.estado)})</option>
                `).join('')}
              </select>
            </div>

            <div>
              <label class="form-label">Fecha de Emisión *</label>
              <input type="date" id="fac-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
            </div>

            <div id="fac-fiscal-preview" class="sm:col-span-2"></div>
          </div>

          <!-- Dynamic Multi-line Detail Items (Factura_detalle) -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                ${Icons.get('receipt', 'w-4 h-4 text-purple-600', 16)}
                Partidas de la Factura (Factura_detalle)
              </label>
              <button type="button" onclick="FacturacionModule.addInvoiceRow()" class="btn btn-secondary btn-sm text-xs">
                ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Partida
              </button>
            </div>

            <div class="border border-slate-200 rounded-lg overflow-hidden">
              <table class="w-full text-xs">
                <thead class="bg-slate-100 text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th class="p-2.5 text-left">Producto (PRD-ID)</th>
                    <th class="p-2.5 w-32 text-right">P. Unitario ($)</th>
                    <th class="p-2.5 w-28 text-right">Descuento ($)</th>
                    <th class="p-2.5 w-32 text-right">Importe ($)</th>
                    <th class="p-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody id="invoice-rows-tbody"></tbody>
              </table>
            </div>
          </div>

          <!-- Live Totals Box -->
          <div class="p-4 bg-purple-50 border border-purple-200 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
            <div class="text-xs text-purple-900">
              <strong>Cálculo Automático SAT:</strong> Subtotal = Σ(P. Unitario − Descuento) | IVA = Subtotal × 16%
            </div>
            <div class="w-full sm:w-64 space-y-1.5 text-xs text-right">
              <div class="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span class="font-mono font-bold" id="fac-calc-subtotal">$0.00</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Descuento Total:</span>
                <span class="font-mono" id="fac-calc-descuento">-$0.00</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>IVA Trasladado (16%):</span>
                <span class="font-mono font-bold" id="fac-calc-iva">$0.00</span>
              </div>
              <div class="flex justify-between text-slate-900 text-sm font-extrabold pt-1.5 border-t border-purple-200">
                <span>Monto Total:</span>
                <span class="font-mono text-purple-700" id="fac-calc-total">$0.00</span>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-factura" class="btn text-white" style="background-color: var(--mod-facturacion);">
              Emitir Factura en MySQL
            </button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Emitir Nueva Factura Fiscal',
        body: bodyHtml,
        size: 'xl'
      });

      this.onPedidoChange(this.modalPedidos[0].id_pedido);
      this.renderRowsDOM();
      this.recalcTotals();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  getSelectedClientFiscal() {
    const pedidoId = document.getElementById('fac-pedido')?.value;
    const pedido = this.modalPedidos.find(p => String(p.id_pedido) === String(pedidoId));
    if (!pedido) return null;
    const cliente = this.modalClientes.find(c => String(c.id_cliente) === String(pedido.id_cliente));
    return { pedido, cliente };
  },

  onPedidoChange(pedidoId) {
    const previewEl = document.getElementById('fac-fiscal-preview');
    const btnSave = document.getElementById('btn-save-factura');
    if (!previewEl) return;

    const info = this.getSelectedClientFiscal();
    const esc = (v) => App.escapeHtml(v);

    if (!info || !info.cliente || !info.cliente.id_dato_fiscal) {
      previewEl.innerHTML = `
        <div class="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-800">
          <strong>Faltan datos fiscales:</strong> El cliente de este pedido aún no tiene RFC / datos fiscales registrados en <code>Clientes_datos_fiscales</code>. Regístralos en <a href="#ventas/clientes" onclick="Modal.close()" class="underline font-bold">Clientes & Fiscal</a> para poder emitir la factura.
        </div>
      `;
      if (btnSave) btnSave.disabled = true;
      return;
    }

    const c = info.cliente;
    previewEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-200 rounded text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span class="text-[11px] text-slate-400 font-bold uppercase block">Receptor Fiscal (Clientes_datos_fiscales #${c.id_dato_fiscal})</span>
          <span class="font-bold text-slate-800">${esc(c.nombre_fiscal || c.nombre)}</span>
          <span class="text-slate-500 ml-1">(${esc(c.tipo_persona || 'Moral')})</span>
        </div>
        <div class="text-left sm:text-right font-mono">
          <div class="font-bold text-purple-800">RFC: ${esc(c.rfc)}</div>
          <div class="text-[11px] text-slate-500">${esc(c.uso_cfdi || 'G03')} • CP ${esc(c.codigo_postal || 'N/A')}</div>
        </div>
      </div>
    `;
    if (btnSave) btnSave.disabled = false;
  },

  addInvoiceRow() {
    if (this.modalProductos.length === 0) return;
    const p = this.modalProductos[this.tempInvoiceRows.length % this.modalProductos.length];

    this.tempInvoiceRows.push({
      id_codigo: p.id_codigo,
      descripcion: p.descripcion,
      precio_unitario: Number(p.precio_unitario) || 0,
      descuento: 0
    });

    this.renderRowsDOM();
    this.recalcTotals();
  },

  removeInvoiceRow(index) {
    if (this.tempInvoiceRows.length <= 1) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'La factura debe tener al menos una partida.');
      return;
    }
    this.tempInvoiceRows.splice(index, 1);
    this.renderRowsDOM();
    this.recalcTotals();
  },

  updateRowField(index, field, value) {
    this.tempInvoiceRows[index][field] = parseFloat(value) || 0;
    this.recalcTotals();
  },

  onProductSelect(index, idCodigo) {
    const p = this.modalProductos.find(item => String(item.id_codigo) === String(idCodigo));
    if (!p) return;
    this.tempInvoiceRows[index].id_codigo = p.id_codigo;
    this.tempInvoiceRows[index].descripcion = p.descripcion;
    this.tempInvoiceRows[index].precio_unitario = Number(p.precio_unitario) || 0;
    this.renderRowsDOM();
    this.recalcTotals();
  },

  renderRowsDOM() {
    const tbody = document.getElementById('invoice-rows-tbody');
    if (!tbody) return;
    const esc = (v) => App.escapeHtml(v);

    tbody.innerHTML = this.tempInvoiceRows.map((row, idx) => {
      const lineTotal = Math.max(0, (Number(row.precio_unitario) || 0) - (Number(row.descuento) || 0));

      return `
        <tr class="border-b border-slate-100 bg-white">
          <td class="p-2">
            <select class="form-select text-xs py-1" onchange="FacturacionModule.onProductSelect(${idx}, this.value)">
              ${this.modalProductos.map(p => `
                <option value="${p.id_codigo}" ${String(p.id_codigo) === String(row.id_codigo) ? 'selected' : ''}>
                  PRD-${p.id_codigo} - ${esc(p.descripcion)}
                </option>
              `).join('')}
            </select>
          </td>
          <td class="p-2">
            <input type="number" step="0.01" min="0" class="form-control text-xs py-1 text-right font-mono" value="${row.precio_unitario}"
              oninput="FacturacionModule.updateRowField(${idx}, 'precio_unitario', this.value)" />
          </td>
          <td class="p-2">
            <input type="number" step="0.01" min="0" class="form-control text-xs py-1 text-right font-mono" value="${row.descuento}"
              oninput="FacturacionModule.updateRowField(${idx}, 'descuento', this.value)" />
          </td>
          <td class="p-2 text-right font-mono font-bold text-slate-800" id="row-line-total-${idx}">
            $${lineTotal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
          <td class="p-2 text-center">
            <button type="button" onclick="FacturacionModule.removeInvoiceRow(${idx})" class="text-slate-400 hover:text-red-600 p-1">
              ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  recalcTotals() {
    let subtotal = 0;
    let totalDiscount = 0;

    this.tempInvoiceRows.forEach((row, idx) => {
      const precio = Number(row.precio_unitario) || 0;
      const desc = Number(row.descuento) || 0;
      const lineTot = Math.max(0, precio - desc);

      subtotal += lineTot;
      totalDiscount += desc;

      const lineEl = document.getElementById(`row-line-total-${idx}`);
      if (lineEl) {
        lineEl.textContent = `$${lineTot.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
    });

    const iva = subtotal * 0.16;
    const total = Number((subtotal + iva).toFixed(2));

    const elSub = document.getElementById('fac-calc-subtotal');
    const elDesc = document.getElementById('fac-calc-descuento');
    const elIva = document.getElementById('fac-calc-iva');
    const elTot = document.getElementById('fac-calc-total');

    if (elSub) elSub.textContent = `$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
    if (elDesc) elDesc.textContent = `-$${totalDiscount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
    if (elIva) elIva.textContent = `$${iva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
    if (elTot) elTot.textContent = `$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

    return { subtotal, totalDiscount, iva, total };
  },

  async saveNuevaFactura() {
    const info = this.getSelectedClientFiscal();
    const fecha = document.getElementById('fac-fecha')?.value || '';

    if (!info || !info.pedido) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Selecciona un pedido válido.');
      return;
    }
    if (!info.cliente || !info.cliente.id_dato_fiscal) {
      GestorErrores.notificarErrorFuncional('USR-VAL-002', 'El cliente del pedido no tiene datos fiscales registrados.');
      return;
    }

    const { total } = this.recalcTotals();
    if (total <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-006', 'El importe total de la factura debe ser mayor a cero.');
      return;
    }

    const btn = document.getElementById('btn-save-factura');
    if (btn) { btn.disabled = true; btn.textContent = 'Emitiendo...'; }

    try {
      const res = await API.facturas.crear({
        id_pedido: info.pedido.id_pedido,
        id_dato_fiscal: info.cliente.id_dato_fiscal,
        fecha_emision: fecha,
        monto_total: total,
        partidas: this.tempInvoiceRows.map(r => ({
          id_codigo: r.id_codigo,
          precio_unitario: Number(r.precio_unitario) || 0,
          descuento: Number(r.descuento) || 0
        }))
      });

      Toast.success(`Factura FAC-${res.id_factura} emitida exitosamente en MySQL.`);
      Modal.close();
      Router.refresh();
      await this.viewFacturaFiscal(res.id_factura);
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Emitir Factura en MySQL'; }
    }
  },

  // ==========================================
  // 3. Vista Previa Visual Comprobante Fiscal
  // ==========================================
  async viewFacturaFiscal(facturaId) {
    try {
      const inv = await API.facturas.obtenerPorId(facturaId);
      const esc = (v) => App.escapeHtml(v);
      const partidas = Array.isArray(inv.partidas) ? inv.partidas : [];

      const montoTotal = Number(inv.monto_total || 0);
      const totalDescuento = partidas.reduce((acc, p) => acc + Number(p.descuento || 0), 0);
      const subtotal = montoTotal / 1.16;
      const iva = montoTotal - subtotal;

      const bodyHtml = `
        <div id="invoice-print-area" class="p-6 bg-white border border-slate-200 rounded-lg text-slate-800 space-y-6 text-xs">
          <!-- Emisor & Receptor Headers -->
          <div class="flex justify-between items-start border-b border-slate-200 pb-5">
            <div>
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
                  ERP
                </div>
                <h3 class="text-base font-black text-slate-900">COMPROBANTE FISCAL</h3>
              </div>
              <p class="text-slate-600 mt-1">Pedido Origen: <strong class="font-mono">PED-${inv.id_pedido}</strong></p>
              <p class="text-slate-500">Registro BD: <strong class="font-mono">Factura_cabecero #${inv.id_factura}</strong></p>
            </div>

            <div class="text-right">
              <span class="inline-block px-3 py-1 bg-purple-100 text-purple-900 rounded font-bold text-xs uppercase mb-1">
                FACTURA FISCAL
              </span>
              <div class="font-mono font-bold text-lg text-slate-900">FAC-${inv.id_factura}</div>
              <div class="text-[11px] text-slate-500 mt-0.5 font-mono">Fecha Emisión: ${esc(inv.fecha_emision)}</div>
            </div>
          </div>

          <!-- Receptor Box -->
          <div class="p-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span class="text-[11px] font-bold uppercase text-slate-400 block mb-1">DATOS DEL RECEPTOR (CLIENTE)</span>
              <div class="font-bold text-slate-900 text-sm">${esc(inv.nombre_fiscal || inv.cliente_nombre)}</div>
              <div class="font-mono font-semibold text-slate-700 mt-0.5">RFC: ${esc(inv.rfc)} (${esc(inv.tipo_persona || 'Moral')})</div>
              <div class="text-slate-600 mt-0.5">${esc(inv.direccion_fiscal || 'Domicilio fiscal no especificado')}</div>
            </div>
            <div>
              <span class="text-[11px] font-bold uppercase text-slate-400 block mb-1">DATOS TRIBUTARIOS</span>
              <div>Régimen Fiscal: <strong>${esc(inv.regimen_fiscal || 'No especificado')}</strong></div>
              <div>Código Postal: <strong>${esc(inv.codigo_postal || 'N/A')}</strong></div>
              <div>Uso de CFDI: <strong>${esc(inv.uso_cfdi || 'G03')}</strong></div>
            </div>
          </div>

          <!-- Detail Table -->
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-y border-slate-300 bg-slate-100 text-[11px] font-bold uppercase text-slate-700">
                <th class="p-2 text-left">Código</th>
                <th class="p-2 text-left">Descripción del Producto / Servicio</th>
                <th class="p-2 text-left">Unidad / Tipo</th>
                <th class="p-2 text-right">P. Unitario</th>
                <th class="p-2 text-right">Descuento</th>
                <th class="p-2 text-right">Importe</th>
              </tr>
            </thead>
            <tbody>
              ${partidas.length > 0 ? partidas.map(p => {
                const importe = Math.max(0, Number(p.precio_unitario || 0) - Number(p.descuento || 0));
                return `
                  <tr class="border-b border-slate-200">
                    <td class="p-2 font-mono text-[11px] text-slate-600">PRD-${p.id_codigo}</td>
                    <td class="p-2 font-medium text-slate-900">${esc(p.descripcion)}</td>
                    <td class="p-2 text-slate-600">${esc(p.unidad_medida || '')} • ${esc(p.tipo || '')}</td>
                    <td class="p-2 text-right font-mono">$${Number(p.precio_unitario || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                    <td class="p-2 text-right font-mono text-slate-500">-$${Number(p.descuento || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                    <td class="p-2 text-right font-mono font-bold">$${importe.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  </tr>
                `;
              }).join('') : `
                <tr><td colspan="6" class="p-4 text-center text-slate-400">Sin partidas registradas</td></tr>
              `}
            </tbody>
          </table>

          <!-- Total Calculation Summary -->
          <div class="flex justify-end pt-2">
            <div class="w-full sm:w-64 space-y-1.5 text-xs text-right border-t sm:border-t-0 pt-2 sm:pt-0">
              <div class="flex justify-between">
                <span class="text-slate-500">Subtotal (base):</span>
                <span class="font-mono font-bold">$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Descuento:</span>
                <span class="font-mono text-slate-500">-$${totalDescuento.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">IVA Trasladado (16%):</span>
                <span class="font-mono font-bold">$${iva.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div class="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-300">
                <span>Total:</span>
                <span class="font-mono text-purple-800">$${montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN</span>
              </div>
            </div>
          </div>
        </div>

        <div class="no-print pt-4 border-t border-slate-200 flex justify-between items-center">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cerrar</button>
          <button type="button" class="btn btn-primary" onclick="window.print()">
            ${Icons.get('printer', 'w-4 h-4', 16)} Imprimir / Exportar a PDF
          </button>
        </div>
      `;

      Modal.open({
        title: `Comprobante Fiscal: FAC-${inv.id_factura}`,
        body: bodyHtml,
        size: 'xl'
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarFacturas() { return this.renderFacturas(); },
  abrirModalFactura() { return this.openNuevaFacturaModal(); },
  guardarNuevaFactura() { return this.saveNuevaFactura(); },
  agregarPartidaFactura() { return this.addInvoiceRow(); },
  eliminarPartidaFactura(indice) { return this.removeInvoiceRow(indice); },
  recalcularTotales() { return this.recalcTotals(); },
  anularFactura(idFactura) { return this.cancelFactura(idFactura); }
};

window.FacturacionModule = FacturacionModule;
