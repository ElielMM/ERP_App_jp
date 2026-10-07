/**
 * ERP Aplication - Proveedores Module (Vino / Borgoña)
 * Handles Supplier Directory & Fiscal/Banking data, Purchase Orders with progress bar, and Supplier Invoices.
 */
const ProveedoresModule = {
  // ==========================================
  // 1. Directorio de Proveedores
  // ==========================================
  renderizarDirectorio() {
    const suppliers = DB.getAllSuppliersWithFiscal();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Directorio de Proveedores & Cuentas Fiscales</h1>
            <p class="text-sm text-slate-500">Gestión de abastecedores industriales, contratos, RFC y cuentas CLABE de pago.</p>
          </div>
          <button onclick="ProveedoresModule.openProveedorModal()" class="btn shadow-sm text-white" style="background-color: var(--mod-proveedores);">
            ${Icons.get('plus', 'w-4 h-4', 16)} Nuevo Proveedor
          </button>
        </div>

        <!-- Supplier Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${suppliers.map(s => {
            const f = s.fiscal || {};
            return `
              <div class="erp-card p-5 border-l-4" style="border-left-color: var(--mod-proveedores);">
                <div class="flex items-start justify-between">
                  <div>
                    <h3 class="text-base font-bold text-slate-800">${s.nombre_comercial}</h3>
                    <div class="text-xs text-slate-500 mt-0.5">${s.razon_social}</div>
                    <span class="inline-block mt-2 px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-900">
                      ${s.categoria}
                    </span>
                  </div>
                  <div class="flex items-center gap-1">
                    <button onclick="ProveedoresModule.openProveedorModal(${s.id_proveedor})" class="btn btn-secondary btn-sm p-1.5" title="Editar Proveedor">
                      ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                    </button>
                  </div>
                </div>

                <!-- Contact & Fiscal Data Container -->
                <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg text-xs border border-slate-200">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Contacto Comercial</span>
                    <div class="font-medium text-slate-800 mt-1">${s.contacto_nombre}</div>
                    <div class="text-slate-600">${s.email}</div>
                    <div class="text-slate-500">${s.telefono}</div>
                  </div>

                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Datos Fiscales & Bancarios</span>
                    <div class="font-mono font-bold text-slate-800 mt-1">${f.rfc || 'Sin RFC'}</div>
                    <div class="text-slate-600">${f.banco || 'Banco por definir'}</div>
                    <div class="font-mono text-[11px] text-rose-900 select-all" title="CLABE Interbancaria de 18 dígitos">
                      ${f.clabe_interbancaria || 'CLABE no asignada'}
                    </div>
                  </div>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>${s.pedidos.length} órdenes de compra emitidas</span>
                  <a href="#proveedores/pedidos" class="text-rose-800 font-semibold hover:underline">
                    Ver pedidos de compra →
                  </a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderDirectorio() {
    return this.renderizarDirectorio();
  },

  abrirModalProveedor(supplierId = null) {
    const isEdit = !!supplierId;
    let s = null;
    let f = null;

    if (isEdit) {
      s = DB.getById('proveedores', 'id_proveedor', supplierId);
      f = DB.getAll('proveedores_datos_fiscales').find(item => String(item.id_proveedor) === String(supplierId));
    }

    const bodyHtml = `
      <form id="form-prov" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarProveedor(${supplierId || 'null'});">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Nombre Comercial *</label>
            <input type="text" id="prov-nombre" required class="form-control" value="${s ? s.nombre_comercial : ''}" placeholder="Ej. Aceros Monterrey" />
          </div>
          <div>
            <label class="form-label">Razón Social *</label>
            <input type="text" id="prov-razon" required class="form-control" value="${s ? s.razon_social : ''}" placeholder="Ej. Distribuidora S.A. de C.V." />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="form-label">Nombre del Contacto *</label>
            <input type="text" id="prov-contacto" required class="form-control" value="${s ? s.contacto_nombre : ''}" />
          </div>
          <div>
            <label class="form-label">Email *</label>
            <input type="email" id="prov-email" required class="form-control" value="${s ? s.email : ''}" />
          </div>
          <div>
            <label class="form-label">Teléfono *</label>
            <input type="tel" id="prov-tel" required class="form-control" value="${s ? s.telefono : ''}" />
          </div>
        </div>

        <div>
          <label class="form-label">Categoría de Suministro *</label>
          <input type="text" id="prov-cat" required class="form-control" value="${s ? s.categoria : 'Metales y Siderurgia'}" placeholder="Ej. Pinturas, Insumos CNC, Aceros, etc." />
        </div>

        <!-- Fiscal and Banking sub-form -->
        <div class="p-3 bg-rose-50 border border-rose-200 rounded-lg space-y-3">
          <span class="text-xs font-bold uppercase tracking-wider text-rose-900 block">Proveedores_Datos_Fiscales & Bancarios</span>
          
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label">RFC del Proveedor *</label>
              <input type="text" id="prov-rfc" required pattern="^[A-Za-zÑñ&]{3,4}[0-9]{6}[A-Za-z0-9]{3}$" 
                class="form-control font-mono uppercase" value="${f ? f.rfc : ''}" placeholder="XAXX010101000" />
            </div>
            <div>
              <label class="form-label">Código Postal *</label>
              <input type="text" id="prov-cp" required pattern="^[0-9]{5}$" class="form-control font-mono" value="${f ? f.codigo_postal : '64000'}" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label">Banco Receptor *</label>
              <input type="text" id="prov-banco" required class="form-control" value="${f ? f.banco : 'BBVA Bancomer'}" placeholder="Ej. Santander, Banorte, BBVA" />
            </div>
            <div>
              <label class="form-label">CLABE Interbancaria (18 dígitos) *</label>
              <input type="text" id="prov-clabe" required pattern="^[0-9]{18}$" class="form-control font-mono text-xs" 
                value="${f ? f.clabe_interbancaria : ''}" placeholder="012180000000000000" title="18 dígitos numéricos" />
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn text-white" style="background-color: var(--mod-proveedores);">${isEdit ? 'Actualizar Proveedor' : 'Registrar Proveedor'}</button>
        </div>
      </form>
    `;

    Modal.open({
      title: isEdit ? `Editar Proveedor: ${s.nombre_comercial}` : 'Registrar Proveedor Industrial',
      body: bodyHtml,
      size: 'lg'
    });
  },

  openProveedorModal(supplierId = null) {
    return this.abrirModalProveedor(supplierId);
  },

  guardarProveedor(supplierId) {
    const nombre = document.getElementById('prov-nombre').value.trim();
    const razon = document.getElementById('prov-razon').value.trim();
    const contacto = document.getElementById('prov-contacto').value.trim();
    const email = document.getElementById('prov-email').value.trim();
    const tel = document.getElementById('prov-tel').value.trim();
    const cat = document.getElementById('prov-cat').value.trim();

    const rfc = document.getElementById('prov-rfc').value.trim().toUpperCase();
    const cp = document.getElementById('prov-cp').value.trim();
    const banco = document.getElementById('prov-banco').value.trim();
    const clabe = document.getElementById('prov-clabe').value.trim();

    // Validación functional USR-VAL-001: Campos requeridos
    if (!nombre || !razon || !contacto || !email || !tel || !cat || !rfc || !clabe) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor complete todos los campos obligatorios del proveedor.');
      } else {
        Toast.error('Por favor complete todos los campos requeridos.');
      }
      return;
    }

    // Validación functional USR-VAL-002: Formato de correo electrónico
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'El formato del correo electrónico del proveedor no es válido.');
      } else {
        Toast.error('El formato del correo electrónico no es válido.');
      }
      return;
    }

    // Validación functional USR-VAL-002: Formato de RFC SAT
    const rfcRegex = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
    if (!rfcRegex.test(rfc)) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'El formato del RFC del proveedor no es válido (debe cumplir con 12 o 13 caracteres SAT).');
      } else {
        Toast.error('El formato del RFC no es válido.');
      }
      return;
    }

    // Validación functional USR-VAL-002: Formato de CLABE interbancaria (18 dígitos)
    if (clabe.length !== 18 || !/^\d{18}$/.test(clabe)) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'La CLABE interbancaria debe contener exactamente 18 dígitos numéricos.');
      } else {
        Toast.error('La CLABE interbancaria debe tener 18 dígitos numéricos.');
      }
      return;
    }

    if (supplierId) {
      DB.update('proveedores', 'id_proveedor', supplierId, {
        nombre_comercial: nombre,
        razon_social: razon,
        contacto_nombre: contacto,
        email: email,
        telefono: tel,
        categoria: cat
      });

      const existingF = DB.getAll('proveedores_datos_fiscales').find(f => String(f.id_proveedor) === String(supplierId));
      if (existingF) {
        DB.update('proveedores_datos_fiscales', 'id_fiscal_prov', existingF.id_fiscal_prov, {
          rfc, codigo_postal: cp, banco, clabe_interbancaria: clabe
        });
      }

      // Sincronización con Backend API MySQL
      if (window.API && window.API.proveedores) {
        API.proveedores.actualizar(supplierId, {
          nombre_comercial: nombre,
          razon_social: razon,
          contacto_nombre: contacto,
          email: email,
          telefono: tel,
          categoria: cat,
          rfc: rfc,
          codigo_postal: cp,
          banco: banco,
          clabe_interbancaria: clabe
        }).catch(err => console.warn('Sync API proveedores:', err));
      }

      Toast.success(`Proveedor "${nombre}" actualizado.`);
    } else {
      const newProv = DB.insert('proveedores', {
        nombre_comercial: nombre,
        razon_social: razon,
        contacto_nombre: contacto,
        email: email,
        telefono: tel,
        categoria: cat
      }, 'id_proveedor');

      DB.insert('proveedores_datos_fiscales', {
        id_proveedor: newProv.id_proveedor,
        rfc,
        regimen_fiscal: '601 - General de Ley Personas Morales',
        codigo_postal: cp,
        banco,
        clabe_interbancaria: clabe
      }, 'id_fiscal_prov');

      // Sincronización con Backend API MySQL
      if (window.API && window.API.proveedores) {
        API.proveedores.crear({
          nombre_comercial: nombre,
          razon_social: razon,
          contacto_nombre: contacto,
          email: email,
          telefono: tel,
          categoria: cat,
          rfc: rfc,
          codigo_postal: cp,
          banco: banco,
          clabe_interbancaria: clabe
        }).catch(err => console.warn('Sync API proveedores:', err));
      }

      Toast.success(`Proveedor "${nombre}" registrado con datos bancarios.`);
    }

    Modal.close();
    Router.refresh();
  },

  saveProveedor(supplierId) {
    return this.guardarProveedor(supplierId);
  },

  // ==========================================
  // 2. Pedidos a Proveedores (Órdenes de Compra)
  // ==========================================
  renderizarPedidos() {
    const pedidos = DB.getAll('proveedores_pedidos');
    const proveedores = DB.getAll('proveedores');
    const productos = DB.getAll('productos');

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Órdenes de Compra a Proveedores</h1>
            <p class="text-sm text-slate-500">Comparativa cuantitativa: Cantidad Solicitada vs Cantidad Recibida en almacén.</p>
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
                  <th>Fecha Orden</th>
                  <th class="w-48">Comparativa Solicitado vs Recibido</th>
                  <th>Total Compra</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${pedidos.map(p => {
                  const prov = proveedores.find(pr => String(pr.id_proveedor) === String(p.id_proveedor));
                  const prod = productos.find(pr => String(pr.id_producto) === String(p.id_producto));
                  const solicitada = Number(p.cantidad_solicitada) || 1;
                  const recibida = Number(p.cantidad_recibida) || 0;
                  const pct = Math.min(100, Math.round((recibida / solicitada) * 100));

                  return `
                    <tr>
                      <td class="font-mono font-bold text-rose-900">${p.folio_oc}</td>
                      <td>
                        <div class="font-bold text-slate-800 text-xs">${prov ? prov.nombre_comercial : 'Proveedor'}</div>
                      </td>
                      <td>
                        <div class="text-xs font-medium text-slate-800">${prod ? prod.descripcion : 'Insumo'}</div>
                        <div class="font-mono text-[11px] text-slate-400">${prod ? prod.codigo : ''}</div>
                      </td>
                      <td class="text-xs text-slate-600">${p.fecha_orden}</td>
                      <td>
                        <div class="space-y-1">
                          <div class="flex justify-between text-xs font-semibold">
                            <span class="text-slate-600">${recibida} de ${solicitada} ${prod ? prod.unidad_medida : ''}</span>
                            <span class="font-bold ${pct === 100 ? 'text-emerald-600' : 'text-slate-800'}">${pct}%</span>
                          </div>
                          <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                            <div class="${pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-amber-500' : 'bg-slate-300'} h-full rounded-full transition-all" style="width: ${pct}%;"></div>
                          </div>
                        </div>
                      </td>
                      <td class="font-mono font-bold text-slate-900 text-xs">$${Number(p.total_compra).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          p.estado === 'Completo' ? 'bg-emerald-100 text-emerald-800' :
                          p.estado === 'Parcial' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                        }">
                          ${p.estado}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        ${p.estado !== 'Completo' ? `
                          <button onclick="ProveedoresModule.openRecepcionModal(${p.id_pedido_prov})" class="btn btn-secondary btn-sm text-xs" title="Registrar Recepción">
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

  abrirModalNuevoPedido() {
    const proveedores = DB.getAll('proveedores');
    const productos = DB.getAll('productos');
    const folioSug = `OC-2026-${String(DB.getAll('proveedores_pedidos').length + 55).padStart(4, '0')}`;

    const bodyHtml = `
      <form id="form-oc" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarNuevoPedido();">
        <div>
          <label class="form-label">Proveedor *</label>
          <select id="oc-prov" required class="form-select">
            ${proveedores.map(p => `<option value="${p.id_proveedor}">${p.nombre_comercial} (${p.categoria})</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Folio Orden de Compra *</label>
            <input type="text" id="oc-folio" required class="form-control font-mono font-bold" value="${folioSug}" />
          </div>
          <div>
            <label class="form-label">Fecha de Orden *</label>
            <input type="date" id="oc-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
          </div>
        </div>

        <div>
          <label class="form-label">Producto / Materia Prima Requerida *</label>
          <select id="oc-prod" required class="form-select">
            ${productos.map(p => `<option value="${p.id_producto}">${p.codigo} - ${p.descripcion} (Ref: $${p.precio_unitario})</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Cantidad a Solicitar *</label>
            <input type="number" step="1" min="1" id="oc-cant" required class="form-control" value="10" />
          </div>
          <div>
            <label class="form-label">Precio Unitario Pactado ($) *</label>
            <input type="number" step="0.01" min="0" id="oc-precio" required class="form-control font-mono" value="500.00" />
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn text-white" style="background-color: var(--mod-proveedores);">Generar Orden de Compra</button>
        </div>
      </form>
    `;

    Modal.open({
      title: 'Generar Orden de Compra a Proveedor',
      body: bodyHtml
    });
  },

  openNuevoPedidoModal() {
    return this.abrirModalNuevoPedido();
  },

  guardarNuevoPedido() {
    const provId = parseInt(document.getElementById('oc-prov').value, 10);
    const folio = document.getElementById('oc-folio').value.trim();
    const fecha = document.getElementById('oc-fecha').value;
    const prodId = parseInt(document.getElementById('oc-prod').value, 10);
    const cant = parseFloat(document.getElementById('oc-cant').value);
    const precio = parseFloat(document.getElementById('oc-precio').value);

    // Validación funcional USR-VAL-001: Campos obligatorios
    if (!provId || !folio || !fecha || !prodId) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Todos los campos marcados con asterisco son obligatorios.');
      } else {
        Toast.error('Por favor complete todos los campos obligatorios.');
      }
      return;
    }

    // Validación funcional USR-VAL-004: Valores numéricos positivos
    if (isNaN(cant) || cant <= 0) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-004', 'La cantidad a solicitar debe ser un número entero mayor a 0.');
      } else {
        Toast.error('La cantidad debe ser mayor a 0.');
      }
      return;
    }

    if (isNaN(precio) || precio < 0) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-004', 'El precio unitario pactado no puede ser un valor negativo.');
      } else {
        Toast.error('El precio unitario no puede ser negativo.');
      }
      return;
    }

    const total = cant * precio;

    DB.insert('proveedores_pedidos', {
      id_proveedor: provId,
      id_producto: prodId,
      folio_oc: folio,
      fecha_orden: fecha,
      cantidad_solicitada: cant,
      cantidad_recibida: 0,
      precio_unitario: precio,
      total_compra: total,
      estado: 'Pendiente'
    }, 'id_pedido_prov');

    // Sincronización con Backend API MySQL
    if (window.API && window.API.proveedores) {
      API.proveedores.crearPedido({
        id_proveedor: provId,
        id_producto: prodId,
        folio_oc: folio,
        fecha_orden: fecha,
        cantidad_solicitada: cant,
        precio_unitario: precio,
        total_compra: total
      }).catch(err => console.warn('Sync API pedidos proveedores:', err));
    }

    Toast.success(`Orden de Compra ${folio} generada.`);
    Modal.close();
    Router.refresh();
  },

  saveNuevoPedido() {
    return this.guardarNuevoPedido();
  },

  abrirModalRecepcion(pedidoProvId) {
    const pedido = DB.getById('proveedores_pedidos', 'id_pedido_prov', pedidoProvId);
    if (!pedido) return;

    const faltante = pedido.cantidad_solicitada - pedido.cantidad_recibida;

    const bodyHtml = `
      <form id="form-rec" class="space-y-4" onsubmit="event.preventDefault(); ProveedoresModule.guardarRecepcion(${pedidoProvId});">
        <div class="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
          Registrar llegada de mercancía para la Orden <strong>${pedido.folio_oc}</strong>.
          <br>Cantidad solicitada original: <strong>${pedido.cantidad_solicitada}</strong> | Ya recibida: <strong>${pedido.cantidad_recibida}</strong>
        </div>

        <div>
          <label class="form-label">Cantidad que está ingresando ahora al Almacén *</label>
          <input type="number" step="1" min="1" max="${faltante}" id="rec-cant" required class="form-control font-mono font-bold text-base" value="${faltante}" />
        </div>

        <div>
          <label class="form-label">No. de Remisión / Guía del Proveedor</label>
          <input type="text" id="rec-remision" class="form-control text-xs" placeholder="Ej. REM-9912 Castores" />
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn btn-success">Ingresar a Almacén</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Recepción de Insumos: ${pedido.folio_oc}`,
      body: bodyHtml
    });
  },

  openRecepcionModal(pedidoProvId) {
    return this.abrirModalRecepcion(pedidoProvId);
  },

  guardarRecepcion(pedidoProvId) {
    const pedido = DB.getById('proveedores_pedidos', 'id_pedido_prov', pedidoProvId);
    if (!pedido) return;

    const cantNueva = parseFloat(document.getElementById('rec-cant').value) || 0;
    const faltante = pedido.cantidad_solicitada - pedido.cantidad_recibida;

    // Validación funcional USR-VAL-004: Cantidad válida
    if (isNaN(cantNueva) || cantNueva <= 0) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-004', 'La cantidad a ingresar al almacén debe ser mayor a 0.');
      } else {
        Toast.error('La cantidad a ingresar debe ser mayor a 0.');
      }
      return;
    }

    if (cantNueva > faltante) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-004', `La cantidad a ingresar (${cantNueva}) excede las unidades pendientes por recibir (${faltante}).`);
      } else {
        Toast.error('La cantidad no puede superar el faltante.');
      }
      return;
    }

    const nuevaRecibida = Number(pedido.cantidad_recibida || 0) + cantNueva;
    const solicitada = Number(pedido.cantidad_solicitada);
    const nuevoEstado = nuevaRecibida >= solicitada ? 'Completo' : 'Parcial';

    DB.update('proveedores_pedidos', 'id_pedido_prov', pedidoProvId, {
      cantidad_recibida: nuevaRecibida,
      estado: nuevoEstado
    });

    // Send to MySQL backend
    if (window.API && window.API.proveedores) {
      API.proveedores.recepcion(pedidoProvId, cantNueva).catch(e => console.warn(e));
    }

    // Also auto-increment physical inventory existencias if product matches!
    const inv = DB.getAll('inventario').find(i => String(i.id_producto) === String(pedido.id_producto));
    if (inv) {
      DB.update('inventario', 'id_inventario', inv.id_inventario, {
        existencias: Number(inv.existencias) + cantNueva,
        ultima_actualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16)
      });
    }

    Toast.success(`Ingresadas ${cantNueva} unidades a almacén. Estado de OC: ${nuevoEstado}.`);
    Modal.close();
    Router.refresh();
  },

  saveRecepcion(pedidoProvId) {
    return this.guardarRecepcion(pedidoProvId);
  },

  // ==========================================
  // 3. Facturas de Proveedores
  // ==========================================
  renderizarFacturas() {
    const facturas = DB.getAll('proveedores_facturas');
    const proveedores = DB.getAll('proveedores');

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-rose-800"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-rose-800">Módulo de Proveedores</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Facturas de Compra (Cuentas por Pagar)</h1>
            <p class="text-sm text-slate-500">Registro de comprobantes fiscales emitidos por proveedores y programación de pagos.</p>
          </div>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Folio Factura</th>
                  <th>Proveedor Emisor</th>
                  <th>Orden de Compra</th>
                  <th>Fecha de Emisión</th>
                  <th>Monto Total Facturado</th>
                  <th>Estado de Pago</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${facturas.map(f => {
                  const prov = proveedores.find(p => String(p.id_proveedor) === String(f.id_proveedor));
                  return `
                    <tr>
                      <td class="font-mono font-bold text-slate-800">${f.folio}</td>
                      <td>
                        <div class="font-bold text-slate-800 text-xs">${prov ? prov.nombre_comercial : 'Proveedor'}</div>
                      </td>
                      <td class="font-mono text-xs text-rose-900">OC-${f.id_pedido_prov}</td>
                      <td class="text-xs text-slate-600">${f.fecha_emision}</td>
                      <td class="font-mono font-bold text-slate-900 text-xs">$${Number(f.monto_total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          f.estado === 'Pagada' ? 'bg-emerald-100 text-emerald-800' :
                          f.estado === 'Conciliada' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                        }">
                          ${f.estado}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        ${f.estado !== 'Pagada' ? `
                          <button onclick="ProveedoresModule.pagarFactura(${f.id_factura_prov})" class="btn btn-secondary btn-sm text-xs text-emerald-700" title="Marcar Pagada">
                            ${Icons.get('check-circle', 'w-3.5 h-3.5', 14)} Pagar
                          </button>
                        ` : `
                          <span class="text-xs text-emerald-600 font-semibold">Liquidada</span>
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

  renderFacturas() {
    return this.renderizarFacturas();
  },

  marcarFacturaPagada(facturaId) {
    if (!facturaId) {
      if (window.GestorErrores) {
        GestorErrores.notificarErrorFuncional('USR-VAL-001', 'El identificador de la factura es obligatorio.');
      }
      return;
    }
    DB.update('proveedores_facturas', 'id_factura_prov', facturaId, {
      estado: 'Pagada',
      fecha_pago: new Date().toISOString().split('T')[0]
    });
    Toast.success('Factura de proveedor marcada como Pagada.');
    Router.refresh();
  },

  pagarFactura(facturaId) {
    return this.marcarFacturaPagada(facturaId);
  }
};

window.ProveedoresModule = ProveedoresModule;
