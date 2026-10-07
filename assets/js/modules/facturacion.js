/**
 * ERP Aplication - Finanzas y Facturación Module (Morado)
 * Handles Invoices (Header & Details), live multi-line calculations, and official CFDI printable preview.
 */
const FacturacionModule = {
  // Temporary state for dynamic invoice rows in modal
  tempInvoiceRows: [],

  // ==========================================
  // 1. Facturas Emitidas Table
  // ==========================================
  renderFacturas() {
    const invoices = DB.getAllInvoicesWithDetails();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-purple-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-purple-600">Módulo de Facturación</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Facturación & Comprobantes Fiscales (CFDI)</h1>
            <p class="text-sm text-slate-500">Emisión de facturas electrónicas, cálculo de impuestos SAT y control de cobranza.</p>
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
                  <th>Folio / UUID</th>
                  <th>Cliente Receptor & RFC</th>
                  <th>Fecha Emisión</th>
                  <th>Método / Forma de Pago</th>
                  <th>Desglose (Subtotal / IVA)</th>
                  <th>Monto Total</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${invoices.map(inv => {
                  const clientName = inv.client ? inv.client.nombre_comercial : 'Cliente Genérico';
                  const rfc = inv.client && inv.client.fiscal ? inv.client.fiscal.rfc : 'XAXX010101000';

                  return `
                    <tr>
                      <td>
                        <div class="font-mono font-bold text-purple-800">${inv.folio_fiscal}</div>
                        <div class="font-mono text-[10px] text-slate-400 truncate max-w-[140px]" title="${inv.uuid_sat || 'Pendiente SAT'}">
                          ${inv.uuid_sat || 'Simulado CFDI 4.0'}
                        </div>
                      </td>
                      <td>
                        <div class="font-bold text-slate-800 text-xs">${clientName}</div>
                        <div class="font-mono text-[11px] text-slate-500">${rfc}</div>
                      </td>
                      <td class="text-xs text-slate-700">${inv.fecha_emision}</td>
                      <td>
                        <div class="text-xs text-slate-800">${inv.metodo_pago ? inv.metodo_pago.split('-')[0] : 'PUE'}</div>
                        <div class="text-[11px] text-slate-500">${inv.forma_pago || 'Transferencia'}</div>
                      </td>
                      <td>
                        <div class="text-xs text-slate-600">Sub: $${Number(inv.subtotal).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                        <div class="text-[11px] text-slate-500">IVA 16%: $${Number(inv.iva).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                      </td>
                      <td>
                        <div class="font-extrabold text-slate-900">$${Number(inv.monto_total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                        <div class="text-[11px] text-slate-400">${inv.partidas ? inv.partidas.length : 0} conceptos</div>
                      </td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          inv.estado === 'Pagada' ? 'bg-emerald-100 text-emerald-800' :
                          inv.estado === 'Emitida' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-rose-800'
                        }">
                          ${inv.estado}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="FacturacionModule.viewFacturaFiscal(${inv.id_factura})" class="btn btn-secondary btn-sm" title="Ver Comprobante Fiscal / Imprimir PDF">
                          ${Icons.get('printer', 'w-3.5 h-3.5 text-purple-700', 14)} Comprobante
                        </button>
                        ${inv.estado !== 'Pagada' ? `
                          <button onclick="FacturacionModule.marcarPagada(${inv.id_factura})" class="btn btn-secondary btn-sm text-emerald-600 hover:text-emerald-700 ml-1" title="Registrar Cobro / Pagada">
                            ${Icons.get('check-circle', 'w-3.5 h-3.5', 14)}
                          </button>
                        ` : ''}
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

  marcarPagada(facturaId) {
    DB.update('facturas', 'id_factura', facturaId, { estado: 'Pagada' });
    Toast.success(`Factura marcada como PAGADA.`);
    Router.refresh();
  },

  // ==========================================
  // 2. Modal Nueva Factura Multilínea en Vivo
  // ==========================================
  openNuevaFacturaModal() {
    const clients = DB.getAllClientsWithFiscal();
    const orders = DB.getAll('pedidos');
    const products = DB.getAll('productos');

    // Reset rows to 1 default row
    this.tempInvoiceRows = [
      {
        id_producto: products[0] ? products[0].id_producto : 1,
        codigo: products[0] ? products[0].codigo : 'PRD-01',
        descripcion: products[0] ? products[0].descripcion : 'Producto Estándar',
        cantidad: 1,
        precio_unitario: products[0] ? products[0].precio_unitario : 1000,
        descuento: 0
      }
    ];

    const folioSug = `FAC-2026-${String(DB.getAll('facturas').length + 90).padStart(4, '0')}`;

    const bodyHtml = `
      <form id="form-factura" class="space-y-5" onsubmit="event.preventDefault(); FacturacionModule.saveNuevaFactura();">
        <!-- Client & Header Config -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <div>
            <label class="form-label">Cliente Receptor *</label>
            <select id="fac-cliente" required class="form-select" onchange="FacturacionModule.onClientChange(this.value)">
              ${clients.map(c => `
                <option value="${c.id_cliente}">${c.nombre_comercial} (${c.fiscal ? c.fiscal.rfc : 'Sin RFC'})</option>
              `).join('')}
            </select>
          </div>

          <div>
            <label class="form-label">Pedido Asociado (Opcional)</label>
            <select id="fac-pedido" class="form-select">
              <option value="">Sin pedido directo</option>
              ${orders.map(o => `<option value="${o.id_pedido}">PED-${o.id_pedido} ($${o.total})</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="form-label">Folio Interno *</label>
            <input type="text" id="fac-folio" required class="form-control font-mono font-bold" value="${folioSug}" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="form-label">Fecha de Emisión *</label>
            <input type="date" id="fac-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
          </div>
          <div>
            <label class="form-label">Método de Pago *</label>
            <select id="fac-metodo" class="form-select">
              <option value="PUE - Pago en una sola exhibición">PUE - Pago en una sola exhibición</option>
              <option value="PPD - Pago en parcialidades o diferido">PPD - Pago en parcialidades o diferido</option>
            </select>
          </div>
          <div>
            <label class="form-label">Forma de Pago *</label>
            <select id="fac-forma" class="form-select">
              <option value="03 - Transferencia electrónica">03 - Transferencia electrónica</option>
              <option value="01 - Efectivo">01 - Efectivo</option>
              <option value="04 - Tarjeta de crédito">04 - Tarjeta de crédito</option>
              <option value="99 - Por definir">99 - Por definir</option>
            </select>
          </div>
        </div>

        <!-- Dynamic Multi-line Detail Items (Factura_detalle) -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              ${Icons.get('receipt', 'w-4 h-4 text-purple-600', 16)}
              Conceptos y Partidas de la Factura (Factura_detalle)
            </label>
            <button type="button" onclick="FacturacionModule.addInvoiceRow()" class="btn btn-secondary btn-sm text-xs">
              ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Partida
            </button>
          </div>

          <div class="border border-slate-200 rounded-lg overflow-hidden">
            <table class="w-full text-xs">
              <thead class="bg-slate-100 text-slate-600 font-semibold uppercase text-[11px]">
                <tr>
                  <th class="p-2.5 text-left">Producto / Código</th>
                  <th class="p-2.5 text-left">Descripción Concepto</th>
                  <th class="p-2.5 w-20 text-center">Cant.</th>
                  <th class="p-2.5 w-28 text-right">P. Unitario ($)</th>
                  <th class="p-2.5 w-24 text-right">Desc. ($)</th>
                  <th class="p-2.5 w-28 text-right">Importe ($)</th>
                  <th class="p-2.5 w-10"></th>
                </tr>
              </thead>
              <tbody id="invoice-rows-tbody">
                <!-- Injected via updateRowsDOM() -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Live Totals Box -->
        <div class="p-4 bg-purple-50 border border-purple-200 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
          <div class="text-xs text-purple-900">
            <strong>Cálculo Automático SAT:</strong> Subtotal = Σ(Cant * P.Unit - Desc) | IVA = Subtotal * 16%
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
          <button type="submit" class="btn text-white" style="background-color: var(--mod-facturacion);">
            Emitir & Timbrar Factura
          </button>
        </div>
      </form>
    `;

    Modal.open({
      title: 'Emitir Nueva Factura Fiscal Electrónica',
      body: bodyHtml,
      size: 'xl'
    });

    this.renderRowsDOM();
    this.recalcTotals();
  },

  onClientChange(clientId) {
    // Optional client auto-fill updates
  },

  addInvoiceRow() {
    const products = DB.getAll('productos');
    const p = products[this.tempInvoiceRows.length % products.length] || { id_producto: 1, codigo: 'PRD-01', descripcion: 'Insumo', precio_unitario: 500 };

    this.tempInvoiceRows.push({
      id_producto: p.id_producto,
      codigo: p.codigo,
      descripcion: p.descripcion,
      cantidad: 1,
      precio_unitario: p.precio_unitario,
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
    if (field === 'cantidad' || field === 'precio_unitario' || field === 'descuento') {
      this.tempInvoiceRows[index][field] = parseFloat(value) || 0;
    } else {
      this.tempInvoiceRows[index][field] = value;
    }
    this.recalcTotals();
  },

  onProductSelect(index, productId) {
    const p = DB.getById('productos', 'id_producto', productId);
    if (!p) return;
    this.tempInvoiceRows[index].id_producto = p.id_producto;
    this.tempInvoiceRows[index].codigo = p.codigo;
    this.tempInvoiceRows[index].descripcion = p.descripcion;
    this.tempInvoiceRows[index].precio_unitario = p.precio_unitario;
    this.renderRowsDOM();
    this.recalcTotals();
  },

  renderRowsDOM() {
    const tbody = document.getElementById('invoice-rows-tbody');
    if (!tbody) return;

    const products = DB.getAll('productos');

    tbody.innerHTML = this.tempInvoiceRows.map((row, idx) => {
      const lineTotal = Math.max(0, (row.cantidad * row.precio_unitario) - row.descuento);

      return `
        <tr class="border-b border-slate-100 bg-white">
          <td class="p-2">
            <select class="form-select text-xs py-1" onchange="FacturacionModule.onProductSelect(${idx}, this.value)">
              ${products.map(p => `
                <option value="${p.id_producto}" ${String(p.id_producto) === String(row.id_producto) ? 'selected' : ''}>
                  ${p.codigo} - ${p.descripcion.substring(0, 24)}...
                </option>
              `).join('')}
            </select>
          </td>
          <td class="p-2">
            <input type="text" class="form-control text-xs py-1" value="${row.descripcion}" 
              oninput="FacturacionModule.updateRowField(${idx}, 'descripcion', this.value)" />
          </td>
          <td class="p-2">
            <input type="number" step="0.1" min="0.1" class="form-control text-xs py-1 text-center" value="${row.cantidad}" 
              oninput="FacturacionModule.updateRowField(${idx}, 'cantidad', this.value)" />
          </td>
          <td class="p-2">
            <input type="number" step="0.01" min="0" class="form-control text-xs py-1 text-right" value="${row.precio_unitario}" 
              oninput="FacturacionModule.updateRowField(${idx}, 'precio_unitario', this.value)" />
          </td>
          <td class="p-2">
            <input type="number" step="0.01" min="0" class="form-control text-xs py-1 text-right" value="${row.descuento}" 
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
      const lineSub = (Number(row.cantidad) || 0) * (Number(row.precio_unitario) || 0);
      const lineDesc = Number(row.descuento) || 0;
      const lineTot = Math.max(0, lineSub - lineDesc);

      subtotal += lineTot;
      totalDiscount += lineDesc;

      const lineEl = document.getElementById(`row-line-total-${idx}`);
      if (lineEl) {
        lineEl.textContent = `$${lineTot.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
    });

    const iva = subtotal * 0.16;
    const total = subtotal + iva;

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

  saveNuevaFactura() {
    const clientId = parseInt(document.getElementById('fac-cliente').value, 10);
    const pedidoIdRaw = document.getElementById('fac-pedido').value;
    const pedidoId = pedidoIdRaw ? parseInt(pedidoIdRaw, 10) : null;
    const folio = document.getElementById('fac-folio').value.trim();
    const fecha = document.getElementById('fac-fecha').value;
    const metodo = document.getElementById('fac-metodo').value;
    const forma = document.getElementById('fac-forma').value;

    const { subtotal, totalDiscount, iva, total } = this.recalcTotals();

    if (total <= 0) {
      GestorErrores.notificarErrorFuncional('USR-VAL-006', 'El importe total de la factura debe ser mayor a cero.');
      return;
    }

    // Generate simulated SAT UUID
    const uuid = '4A' + Math.random().toString(36).substring(2, 6).toUpperCase() + '-' +
                 Math.random().toString(36).substring(2, 6).toUpperCase() + '-' +
                 Math.random().toString(36).substring(2, 6).toUpperCase() + '-' +
                 Math.random().toString(36).substring(2, 6).toUpperCase() + '-' +
                 Math.random().toString(36).substring(2, 14).toUpperCase();

    // 1. Insert Factura Header
    const newInvoice = DB.insert('facturas', {
      id_cliente: clientId,
      id_pedido: pedidoId,
      folio_fiscal: folio,
      uuid_sat: uuid,
      fecha_emision: fecha,
      metodo_pago: metodo,
      forma_pago: forma,
      subtotal: subtotal,
      descuento: totalDiscount,
      iva: iva,
      monto_total: total,
      estado: 'Emitida',
      notas: 'Comprobante fiscal digital por internet generado por ERP Client-Side.'
    }, 'id_factura');

    // 2. Insert Factura_detalle rows
    this.tempInvoiceRows.forEach(row => {
      const importe = Math.max(0, (row.cantidad * row.precio_unitario) - row.descuento);
      DB.insert('factura_detalle', {
        id_factura: newInvoice.id_factura,
        id_producto: row.id_producto,
        codigo: row.codigo,
        descripcion: row.descripcion,
        cantidad: row.cantidad,
        precio_unitario: row.precio_unitario,
        descuento: row.descuento,
        importe: importe
      }, 'id_detalle');
    });

    // 3. Send to MySQL Backend API
    if (window.API && window.API.facturas) {
      const fiscalData = DB.getAll('clientes_datos_fiscales').find(f => String(f.id_cliente) === String(clientId));
      API.facturas.create({
        id_pedido: pedidoId || 401,
        id_dato_fiscal: fiscalData ? (fiscalData.id_dato_fiscal || fiscalData.id_fiscal) : 1,
        monto_total: total,
        partidas: this.tempInvoiceRows.map(r => ({
          id_codigo: r.id_producto,
          precio_unitario: r.precio_unitario,
          descuento: r.descuento
        }))
      }).catch(err => console.warn("API Facturación:", err));
    }

    Toast.success(`Factura ${folio} timbrada y emitida exitosamente.`);
    Modal.close();
    Router.refresh();

    // Offer immediate view
    setTimeout(() => {
      this.viewFacturaFiscal(newInvoice.id_factura);
    }, 400);
  },

  // ==========================================
  // 3. Vista Previa Visual Comprobante SAT (PDF Ready)
  // ==========================================
  viewFacturaFiscal(facturaId) {
    const inv = DB.getInvoiceWithDetails(facturaId);
    if (!inv) return;

    const client = inv.client || {};
    const fiscal = client.fiscal || {};

    const bodyHtml = `
      <div id="invoice-print-area" class="p-6 bg-white border border-slate-200 rounded-lg text-slate-800 space-y-6 text-xs">
        <!-- Emisor & Receptor Headers -->
        <div class="flex justify-between items-start border-b border-slate-200 pb-5">
          <div>
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
                ERP
              </div>
              <h3 class="text-base font-black text-slate-900">SISTEMAS & ESTRUCTURAS INDUSTRIALES S.A. DE C.V.</h3>
            </div>
            <p class="text-slate-600 mt-1">RFC: <strong>SEI120405TX9</strong></p>
            <p class="text-slate-500">Régimen Fiscal: 601 - General de Ley Personas Morales</p>
            <p class="text-slate-500">Lugar de Expedición: 64000 Monterrey, N.L., México</p>
          </div>

          <div class="text-right">
            <span class="inline-block px-3 py-1 bg-purple-100 text-purple-900 rounded font-bold text-xs uppercase mb-1">
              FACTURA ELECTRÓNICA CFDI 4.0
            </span>
            <div class="font-mono font-bold text-lg text-slate-900">${inv.folio_fiscal}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Fecha: ${inv.fecha_emision}</div>
            <div class="text-[11px] text-slate-500 font-mono mt-0.5">Folio Fiscal UUID:</div>
            <div class="text-[10px] font-mono text-purple-700 select-all">${inv.uuid_sat || '7F3E2A10-B98A-427C-6D5E-4F3A2B1C0D9E'}</div>
          </div>
        </div>

        <!-- Receptor Box -->
        <div class="p-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase text-slate-400 block mb-1">DATOS DEL RECEPTOR (CLIENTE)</span>
            <div class="font-bold text-slate-900 text-sm">${client.razon_social || client.nombre_comercial}</div>
            <div class="font-mono font-semibold text-slate-700 mt-0.5">RFC: ${fiscal.rfc || 'XAXX010101000'}</div>
            <div class="text-slate-600 mt-0.5">${fiscal.direccion_fiscal || 'Domicilio no especificado'}</div>
          </div>
          <div>
            <span class="text-[11px] font-bold uppercase text-slate-400 block mb-1">DATOS TRIBUTARIOS</span>
            <div>Régimen Fiscal: <strong>${fiscal.regimen_fiscal || '601'}</strong></div>
            <div>Código Postal: <strong>${fiscal.codigo_postal || 'N/A'}</strong></div>
            <div>Uso de CFDI: <strong>${fiscal.uso_cfdi || 'G01 - Adquisición de mercancías'}</strong></div>
            <div>Método de Pago: <strong>${inv.metodo_pago}</strong></div>
            <div>Forma de Pago: <strong>${inv.forma_pago}</strong></div>
          </div>
        </div>

        <!-- Detail Table -->
        <table class="w-full border-collapse">
          <thead>
            <tr class="border-y border-slate-300 bg-slate-100 text-[11px] font-bold uppercase text-slate-700">
              <th class="p-2 text-left">Código / Clave</th>
              <th class="p-2 text-left">Descripción del Producto / Servicio</th>
              <th class="p-2 text-center">Cant.</th>
              <th class="p-2 text-right">P. Unitario</th>
              <th class="p-2 text-right">Descuento</th>
              <th class="p-2 text-right">Importe</th>
            </tr>
          </thead>
          <tbody>
            ${inv.partidas && inv.partidas.length > 0 ? inv.partidas.map(p => `
              <tr class="border-b border-slate-200">
                <td class="p-2 font-mono text-[11px] text-slate-600">${p.codigo}</td>
                <td class="p-2 font-medium text-slate-900">${p.descripcion}</td>
                <td class="p-2 text-center">${p.cantidad}</td>
                <td class="p-2 text-right font-mono">$${Number(p.precio_unitario).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                <td class="p-2 text-right font-mono text-slate-500">-$${Number(p.descuento).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                <td class="p-2 text-right font-mono font-bold">$${Number(p.importe).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
              </tr>
            `).join('') : `
              <tr><td colspan="6" class="p-4 text-center text-slate-400">Sin partidas registradas</td></tr>
            `}
          </tbody>
        </table>

        <!-- Totals & SAT Stamps -->
        <div class="flex flex-col sm:flex-row justify-between gap-6 pt-2">
          <!-- QR Code & SAT Seal -->
          <div class="sm:flex-1 flex gap-4 items-center">
            <div class="w-24 h-24 border border-slate-300 p-1.5 rounded flex items-center justify-center bg-white flex-shrink-0">
              <!-- Crisp Simulated SVG QR -->
              <svg viewBox="0 0 100 100" class="w-full h-full text-slate-900">
                <rect x="5" y="5" width="25" height="25" fill="currentColor"/>
                <rect x="10" y="10" width="15" height="15" fill="white"/>
                <rect x="13" y="13" width="9" height="9" fill="currentColor"/>
                <rect x="70" y="5" width="25" height="25" fill="currentColor"/>
                <rect x="75" y="10" width="15" height="15" fill="white"/>
                <rect x="78" y="13" width="9" height="9" fill="currentColor"/>
                <rect x="5" y="70" width="25" height="25" fill="currentColor"/>
                <rect x="10" y="75" width="15" height="15" fill="white"/>
                <rect x="13" y="78" width="9" height="9" fill="currentColor"/>
                <rect x="40" y="10" width="8" height="8" fill="currentColor"/>
                <rect x="55" y="20" width="8" height="8" fill="currentColor"/>
                <rect x="40" y="40" width="20" height="20" fill="currentColor"/>
                <rect x="70" y="50" width="10" height="10" fill="currentColor"/>
                <rect x="45" y="70" width="15" height="10" fill="currentColor"/>
                <rect x="75" y="75" width="18" height="18" fill="currentColor"/>
              </svg>
            </div>
            <div class="text-[10px] text-slate-500 font-mono space-y-1">
              <div><strong>Cadena Original SAT:</strong> ||1.1|${inv.uuid_sat || '4A8F-99B1'}|2026-09-30|SEI120405TX9|...</div>
              <div><strong>Sello Digital CFDI:</strong> MIIEowIBAAKCAQEA0G9rB5L9mK6v3tQ2P1X8Y7Z6W5V4U...</div>
              <div>Este documento es una representación impresa de un CFDI versión 4.0</div>
            </div>
          </div>

          <!-- Total Calculation Summary -->
          <div class="w-full sm:w-64 space-y-1.5 text-xs text-right border-t sm:border-t-0 pt-2 sm:pt-0">
            <div class="flex justify-between">
              <span class="text-slate-500">Subtotal:</span>
              <span class="font-mono font-bold">$${Number(inv.subtotal).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Descuento:</span>
              <span class="font-mono text-slate-500">-$${Number(inv.descuento || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">IVA Trasladado (16%):</span>
              <span class="font-mono font-bold">$${Number(inv.iva).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-300">
              <span>Total:</span>
              <span class="font-mono text-purple-800">$${Number(inv.monto_total).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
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
      title: `Representación Impresa CFDI: ${inv.folio_fiscal}`,
      body: bodyHtml,
      size: 'xl'
    });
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
