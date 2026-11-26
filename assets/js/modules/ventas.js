/**
 * ERP Aplication - Ventas y Clientes Module (Azul - 100% MySQL Live)
 * Handles Clients (Persona Física / Moral), Quotes, Design Proposals, Approvals, and Orders.
 */
const VentasModule = {
  clientFilters: { search: '', tipo: 'ALL', prioridad: 'ALL', tipoPersona: 'ALL' },
  clientesCache: [],

  // ==========================================
  // 1. Clientes & Datos Fiscales
  // ==========================================
  async renderClientes() {
    const clients = await API.clientes.obtenerTodos();
    this.clientesCache = Array.isArray(clients) ? clients : [];
    const filtered = this.getFilteredClients();

    return `
      <div class="space-y-6 animate-fade-in">
        <!-- Title & Action Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Directorio de Clientes & Datos Fiscales</h1>
            <p class="text-sm text-slate-500">Gestión de cuentas comerciales, contactos y facturación SAT con distinción de <strong>Persona Física</strong> y <strong>Persona Moral</strong>.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="Router.refresh()" class="btn btn-secondary shadow-sm text-xs" title="Recargar desde MySQL">
              ${Icons.get('refresh-cw', 'w-3.5 h-3.5', 14)} Actualizar
            </button>
            <button onclick="VentasModule.openClienteModal()" class="btn btn-primary shadow-sm">
              ${Icons.get('plus', 'w-4 h-4', 16)} Nuevo Cliente
            </button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="erp-card p-4">
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div class="sm:col-span-5 relative">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                ${Icons.get('search', 'w-4 h-4', 16)}
              </span>
              <input type="text" id="client-search" value="${App.escapeHtml(this.clientFilters.search)}" placeholder="Buscar por nombre, razón social o RFC..."
                oninput="VentasModule.filterClients('search', this.value)"
                class="form-control pl-9 text-sm" />
            </div>

            <div class="sm:col-span-2">
              <select onchange="VentasModule.filterClients('tipoPersona', this.value)" class="form-select text-sm font-semibold">
                <option value="ALL" ${this.clientFilters.tipoPersona === 'ALL' ? 'selected' : ''}>Todos (Física/Moral)</option>
                <option value="Moral" ${this.clientFilters.tipoPersona === 'Moral' ? 'selected' : ''}>Persona Moral</option>
                <option value="Fisica" ${this.clientFilters.tipoPersona === 'Fisica' ? 'selected' : ''}>Persona Física</option>
              </select>
            </div>

            <div class="sm:col-span-3">
              <select onchange="VentasModule.filterClients('tipo', this.value)" class="form-select text-sm">
                <option value="ALL" ${this.clientFilters.tipo === 'ALL' ? 'selected' : ''}>Todos los Segmentos</option>
                <option value="Corporativo" ${this.clientFilters.tipo === 'Corporativo' ? 'selected' : ''}>Corporativo</option>
                <option value="Mayorista" ${this.clientFilters.tipo === 'Mayorista' ? 'selected' : ''}>Mayorista</option>
                <option value="Minorista" ${this.clientFilters.tipo === 'Minorista' ? 'selected' : ''}>Minorista</option>
              </select>
            </div>

            <div class="sm:col-span-2">
              <select onchange="VentasModule.filterClients('prioridad', this.value)" class="form-select text-sm">
                <option value="ALL" ${this.clientFilters.prioridad === 'ALL' ? 'selected' : ''}>Prioridad</option>
                <option value="Alta" ${this.clientFilters.prioridad === 'Alta' ? 'selected' : ''}>Alta</option>
                <option value="Media" ${this.clientFilters.prioridad === 'Media' ? 'selected' : ''}>Media</option>
                <option value="Baja" ${this.clientFilters.prioridad === 'Baja' ? 'selected' : ''}>Baja</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Clients Table -->
        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Tipo Persona</th>
                  <th>RFC & Régimen Fiscal</th>
                  <th>Contacto & Email</th>
                  <th>Segmento / Prioridad</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody id="clientes-tbody">
                ${this.renderClientesRows(filtered)}
              </tbody>
            </table>
          </div>
          <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
            <span>Total clientes registrados: <strong id="clientes-count">${filtered.length}</strong></span>
            <span class="text-blue-600 font-semibold flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-blue-500"></span> Base de datos MySQL: erp_sistema
            </span>
          </div>
        </div>
      </div>
    `;
  },

  getFilteredClients() {
    const q = this.clientFilters.search.trim().toLowerCase();
    return this.clientesCache.filter(c => {
      const matchSearch = !q ||
        (c.nombre || '').toLowerCase().includes(q) ||
        (c.nombre_fiscal || '').toLowerCase().includes(q) ||
        (c.rfc || '').toLowerCase().includes(q);

      const matchTipo = this.clientFilters.tipo === 'ALL' || c.tipo_cliente === this.clientFilters.tipo;
      const matchPrioridad = this.clientFilters.prioridad === 'ALL' || c.prioridad === this.clientFilters.prioridad;
      const clientTipoPersona = c.rfc
        ? (c.tipo_persona || (Number(c.tipo) === 0 ? 'Fisica' : 'Moral'))
        : 'NONE';
      const matchTipoPersona = this.clientFilters.tipoPersona === 'ALL' || clientTipoPersona === this.clientFilters.tipoPersona;

      return matchSearch && matchTipo && matchPrioridad && matchTipoPersona;
    });
  },

  renderClientesRows(filtered) {
    if (filtered.length === 0) {
      return `
        <tr>
          <td colspan="7" class="text-center py-8 text-slate-400">
            No se encontraron clientes con los filtros seleccionados.
          </td>
        </tr>
      `;
    }

    const esc = (v) => App.escapeHtml(v);
    return filtered.map(c => {
      const nombreDisplay = c.nombre || 'Cliente';
      const razonDisplay = c.nombre_fiscal || '';
      const tieneFiscal = Boolean(c.rfc);
      const tipoPers = tieneFiscal ? (c.tipo_persona || (Number(c.tipo) === 0 ? 'Fisica' : 'Moral')) : null;

      return `
        <tr>
          <td>
            <div class="font-bold text-slate-800">${esc(nombreDisplay)}</div>
            ${razonDisplay && razonDisplay !== nombreDisplay ? `<div class="text-xs text-slate-500">${esc(razonDisplay)}</div>` : ''}
          </td>
          <td>
            ${tipoPers ? `
              <span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                tipoPers === 'Moral' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }">
                <span class="w-1.5 h-1.5 rounded-full ${tipoPers === 'Moral' ? 'bg-indigo-600' : 'bg-emerald-600'}"></span>
                ${tipoPers === 'Moral' ? 'Persona Moral' : 'Persona Física'}
              </span>
            ` : `<span class="text-xs text-slate-400">Sin asignar</span>`}
          </td>
          <td>
            ${tieneFiscal ? `
              <div class="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded inline-block">
                ${esc(c.rfc)}
              </div>
              <div class="text-[11px] text-slate-500 truncate max-w-xs mt-0.5" title="${esc(c.regimen_fiscal || '')}">
                ${esc(c.regimen_fiscal || 'Régimen no especificado')}
              </div>
            ` : `
              <span class="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Sin datos fiscales</span>
            `}
          </td>
          <td>
            <div class="text-xs text-slate-800 font-medium">${esc(c.email || 'Sin correo')}</div>
            <div class="text-xs text-slate-500">${esc(c.telefono || 'Sin teléfono')}</div>
          </td>
          <td>
            <span class="inline-block text-xs font-semibold px-2 py-0.5 rounded ${
              c.tipo_cliente === 'Corporativo' ? 'bg-purple-100 text-purple-700' :
              c.tipo_cliente === 'Mayorista' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
            }">
              ${esc(c.tipo_cliente || 'General')}
            </span>
            <span class="ml-1 inline-block text-[11px] px-1.5 py-0.5 rounded font-bold ${
              c.prioridad === 'Alta' ? 'bg-rose-100 text-rose-700' :
              c.prioridad === 'Media' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
            }">
              ${esc(c.prioridad || 'Media')}
            </span>
          </td>
          <td>
            <span class="inline-flex items-center gap-1 text-xs ${Number(c.activo) === 0 ? 'text-slate-500' : 'text-emerald-700'} font-medium">
              <span class="w-1.5 h-1.5 rounded-full ${Number(c.activo) === 0 ? 'bg-slate-400' : 'bg-emerald-500'}"></span> ${Number(c.activo) === 0 ? 'Inactivo' : 'Activo'}
            </span>
          </td>
          <td class="text-right whitespace-nowrap">
            <button onclick="VentasModule.openClienteModal(${c.id_cliente})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-blue-600" title="Editar Cliente">
              ${Icons.get('edit', 'w-4 h-4', 16)}
            </button>
            <button onclick="VentasModule.deleteCliente(${c.id_cliente})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Eliminar Cliente">
              ${Icons.get('trash-2', 'w-4 h-4', 16)}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterClients(key, value) {
    this.clientFilters[key] = value;
    const tbody = document.getElementById('clientes-tbody');
    const countEl = document.getElementById('clientes-count');
    if (tbody) {
      const filtered = this.getFilteredClients();
      tbody.innerHTML = this.renderClientesRows(filtered);
      if (countEl) countEl.textContent = filtered.length;
      if (window.Icons) window.Icons.renderAll();
    } else {
      Router.refresh();
    }
  },

  async openClienteModal(clientId = null) {
    const isEdit = !!clientId;
    let client = null;

    if (isEdit) {
      try {
        client = await API.clientes.obtenerPorId(clientId);
      } catch (err) {
        GestorErrores.procesarErrorApi(err);
        return;
      }
    }

    const esc = (v) => App.escapeHtml(v);
    const tipoPersonaActual = client && client.rfc
      ? (client.tipo_persona || (Number(client.tipo) === 0 ? 'Fisica' : 'Moral'))
      : 'Moral';

    const title = isEdit ? `Editar Cliente: ${esc(client.nombre)}` : 'Registrar Nuevo Cliente';

    const bodyHtml = `
      <form id="form-cliente" novalidate class="space-y-5" onsubmit="event.preventDefault(); VentasModule.saveCliente(${clientId || 'null'});">
        <div class="border-b border-slate-200 flex gap-4 text-xs font-bold">
          <button type="button" class="pb-2 border-b-2 border-blue-600 text-blue-600 font-bold" id="tab-btn-general" onclick="VentasModule.toggleClienteTab('general')">
            1. Datos Comerciales
          </button>
          <button type="button" class="pb-2 border-b-2 border-transparent text-slate-500 hover:text-slate-700" id="tab-btn-fiscal" onclick="VentasModule.toggleClienteTab('fiscal')">
            2. Datos Fiscales (SAT & Persona Física / Moral)
          </button>
        </div>

        <!-- Section 1: General Info -->
        <div id="tab-content-general" class="space-y-4">
          <div>
            <label class="form-label font-medium text-slate-700">Nombre del Cliente o Razón Social <span class="text-rose-500">*</span></label>
            <input type="text" id="cli-nombre" class="form-control" value="${client ? esc(client.nombre) : ''}" placeholder="Ej. Industrias Metálicas del Norte o Juan Pérez Gómez" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Correo Electrónico</label>
              <input type="email" id="cli-email" class="form-control" value="${client ? esc(client.email || '') : ''}" placeholder="correo@empresa.com" />
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Teléfono</label>
              <input type="tel" id="cli-tel" class="form-control" value="${client ? esc(client.telefono || '') : ''}" placeholder="+52 (55) 0000-0000" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Tipo de Cliente (Segmento)</label>
              <select id="cli-tipo" class="form-select">
                <option value="Corporativo" ${client && client.tipo_cliente === 'Corporativo' ? 'selected' : ''}>Corporativo</option>
                <option value="Mayorista" ${client && client.tipo_cliente === 'Mayorista' ? 'selected' : ''}>Mayorista</option>
                <option value="Minorista" ${client && client.tipo_cliente === 'Minorista' ? 'selected' : ''}>Minorista</option>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Nivel de Prioridad</label>
              <select id="cli-prioridad" class="form-select">
                <option value="Alta" ${client && client.prioridad === 'Alta' ? 'selected' : ''}>Alta</option>
                <option value="Media" ${!client || client.prioridad === 'Media' ? 'selected' : ''}>Media</option>
                <option value="Baja" ${client && client.prioridad === 'Baja' ? 'selected' : ''}>Baja</option>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Estado</label>
              <select id="cli-activo" class="form-select">
                <option value="1" ${!client || Number(client.activo) !== 0 ? 'selected' : ''}>Activo</option>
                <option value="0" ${client && Number(client.activo) === 0 ? 'selected' : ''}>Inactivo</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Section 2: Fiscal Info -->
        <div id="tab-content-fiscal" class="space-y-4 hidden">
          <div class="p-3.5 bg-blue-50 border border-blue-200 rounded-lg">
            <label class="block text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
              Tipo de Persona Fiscal (SAT México)
            </label>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${tipoPersonaActual === 'Moral' ? 'bg-white border-blue-600 shadow-sm' : 'border-blue-200 hover:bg-white'}">
                <input type="radio" name="cli-tipo-persona" value="Moral" ${tipoPersonaActual === 'Moral' ? 'checked' : ''} onchange="VentasModule.onTipoPersonaChange('Moral')" class="text-blue-600">
                <div>
                  <div class="text-xs font-bold text-slate-800">Persona Moral</div>
                  <div class="text-[11px] text-slate-500">Empresas / S.A. de C.V. (RFC 12 caracteres)</div>
                </div>
              </label>

              <label class="flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${tipoPersonaActual === 'Fisica' ? 'bg-white border-blue-600 shadow-sm' : 'border-blue-200 hover:bg-white'}">
                <input type="radio" name="cli-tipo-persona" value="Fisica" ${tipoPersonaActual === 'Fisica' ? 'checked' : ''} onchange="VentasModule.onTipoPersonaChange('Fisica')" class="text-blue-600">
                <div>
                  <div class="text-xs font-bold text-slate-800">Persona Física</div>
                  <div class="text-[11px] text-slate-500">Individuos / Profesionistas (RFC 13 caracteres)</div>
                </div>
              </label>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700" id="lbl-rfc">RFC <span class="text-xs text-slate-400 font-normal">(Opcional)</span></label>
              <input type="text" id="cli-rfc"
                class="form-control font-mono uppercase" value="${client ? esc(client.rfc || '') : ''}"
                placeholder="${tipoPersonaActual === 'Moral' ? 'ABC890101XY1 (12 caracteres)' : 'ABCD890101XY1 (13 caracteres)'}"
                maxlength="${tipoPersonaActual === 'Moral' ? '12' : '13'}" />
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Nombre o Razón Social Fiscal</label>
              <input type="text" id="cli-nombre-fiscal" class="form-control"
                value="${client ? esc(client.nombre_fiscal || '') : ''}" placeholder="Nombre fiscal ante el SAT" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Régimen Fiscal (SAT)</label>
              <select id="cli-regimen" class="form-select text-xs">
                <optgroup label="Personas Morales" id="optgroup-moral">
                  <option value="601 - General de Ley Personas Morales" ${client && client.regimen_fiscal && client.regimen_fiscal.startsWith('601') ? 'selected' : ''}>601 - General de Ley Personas Morales</option>
                  <option value="603 - Personas Morales con Fines no Lucrativos" ${client && client.regimen_fiscal && client.regimen_fiscal.startsWith('603') ? 'selected' : ''}>603 - Personas Morales con Fines no Lucrativos</option>
                  <option value="626 - Régimen Simplificado de Confianza (RESICO Moral)" ${client && client.regimen_fiscal && client.regimen_fiscal.includes('RESICO Moral') ? 'selected' : ''}>626 - RESICO Moral</option>
                </optgroup>
                <optgroup label="Personas Físicas" id="optgroup-fisica">
                  <option value="605 - Sueldos y Salarios e Ingresos Asimilados" ${client && client.regimen_fiscal && client.regimen_fiscal.startsWith('605') ? 'selected' : ''}>605 - Sueldos y Salarios</option>
                  <option value="612 - Personas Físicas con Actividades Empresariales" ${client && client.regimen_fiscal && client.regimen_fiscal.startsWith('612') ? 'selected' : ''}>612 - Actividades Empresariales y Profesionales</option>
                  <option value="626 - Régimen Simplificado de Confianza (RESICO)" ${client && client.regimen_fiscal && client.regimen_fiscal.includes('RESICO') && !client.regimen_fiscal.includes('Moral') ? 'selected' : ''}>626 - RESICO Física</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Código Postal Fiscal</label>
              <input type="text" id="cli-cp" class="form-control font-mono"
                value="${client ? esc(client.codigo_postal || '') : ''}" placeholder="64000" maxlength="5" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Uso de CFDI por Defecto</label>
              <select id="cli-uso-cfdi" class="form-select text-xs">
                <option value="G01 - Adquisición de mercancías" ${client && client.uso_cfdi && client.uso_cfdi.startsWith('G01') ? 'selected' : ''}>G01 - Adquisición de mercancías</option>
                <option value="G03 - Gastos en general" ${!client || !client.uso_cfdi || client.uso_cfdi.startsWith('G03') ? 'selected' : ''}>G03 - Gastos en general</option>
                <option value="I01 - Construcciones" ${client && client.uso_cfdi && client.uso_cfdi.startsWith('I01') ? 'selected' : ''}>I01 - Construcciones</option>
                <option value="P01 - Por definir" ${client && client.uso_cfdi && client.uso_cfdi.startsWith('P01') ? 'selected' : ''}>P01 - Por definir</option>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Correo de Facturación</label>
              <input type="email" id="cli-email-facturacion" class="form-control"
                value="${client ? esc(client.email_facturacion || '') : ''}" placeholder="facturas@empresa.com" />
            </div>
          </div>

          <div>
            <label class="form-label font-medium text-slate-700">Dirección Fiscal Completa</label>
            <textarea id="cli-direccion" rows="2" class="form-control text-xs" placeholder="Calle, Número, Colonia, Municipio, Estado">${client ? esc(client.direccion_fiscal || '') : ''}</textarea>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" id="btn-save-cliente" class="btn btn-primary">
            ${isEdit ? 'Guardar Cambios' : 'Registrar Cliente'}
          </button>
        </div>
      </form>
    `;

    Modal.open({
      title,
      body: bodyHtml,
      size: 'lg'
    });
  },

  onTipoPersonaChange(tipo) {
    const rfcInput = document.getElementById('cli-rfc');
    if (!rfcInput) return;

    if (tipo === 'Moral') {
      rfcInput.placeholder = 'ABC890101XY1 (12 caracteres)';
      rfcInput.maxLength = 12;
      document.getElementById('cli-regimen').value = '601 - General de Ley Personas Morales';
    } else {
      rfcInput.placeholder = 'ABCD890101XY1 (13 caracteres)';
      rfcInput.maxLength = 13;
      document.getElementById('cli-regimen').value = '612 - Personas Físicas con Actividades Empresariales';
    }
  },

  toggleClienteTab(tab) {
    const genTab = document.getElementById('tab-content-general');
    const fisTab = document.getElementById('tab-content-fiscal');
    const genBtn = document.getElementById('tab-btn-general');
    const fisBtn = document.getElementById('tab-btn-fiscal');

    if (tab === 'general') {
      genTab.classList.remove('hidden');
      fisTab.classList.add('hidden');
      genBtn.className = 'pb-2 border-b-2 border-blue-600 text-blue-600 font-bold';
      fisBtn.className = 'pb-2 border-b-2 border-transparent text-slate-500 hover:text-slate-700';
    } else {
      genTab.classList.add('hidden');
      fisTab.classList.remove('hidden');
      fisBtn.className = 'pb-2 border-b-2 border-blue-600 text-blue-600 font-bold';
      genBtn.className = 'pb-2 border-b-2 border-transparent text-slate-500 hover:text-slate-700';

      const nom = document.getElementById('cli-nombre')?.value.trim();
      const nomFis = document.getElementById('cli-nombre-fiscal');
      if (nom && nomFis && !nomFis.value) {
        nomFis.value = nom;
      }
    }
  },

  async saveCliente(clientId) {
    const btnSave = document.getElementById('btn-save-cliente');
    const originalText = btnSave ? btnSave.innerHTML : 'Guardar';

    const nombre = (document.getElementById('cli-nombre')?.value || '').trim();
    const email = (document.getElementById('cli-email')?.value || '').trim();
    const tel = (document.getElementById('cli-tel')?.value || '').trim();
    const tipo = document.getElementById('cli-tipo')?.value || 'Corporativo';
    const prioridad = document.getElementById('cli-prioridad')?.value || 'Media';
    const activo = parseInt(document.getElementById('cli-activo')?.value ?? '1', 10);

    const tipoPersonaRadios = document.getElementsByName('cli-tipo-persona');
    let tipoPersona = 'Moral';
    for (const r of tipoPersonaRadios) {
      if (r.checked) tipoPersona = r.value;
    }
    const tipoNum = tipoPersona === 'Fisica' ? 0 : 1;

    const rfc = (document.getElementById('cli-rfc')?.value || '').trim().toUpperCase();
    const nombreFiscal = (document.getElementById('cli-nombre-fiscal')?.value || '').trim() || nombre;
    const cp = (document.getElementById('cli-cp')?.value || '').trim();
    const regimen = document.getElementById('cli-regimen')?.value || (tipoPersona === 'Moral' ? '601 - General de Ley Personas Morales' : '612 - Personas Físicas con Actividades Empresariales');
    const direccion = (document.getElementById('cli-direccion')?.value || '').trim();
    const usoCfdi = document.getElementById('cli-uso-cfdi')?.value || 'G03 - Gastos en general';
    const emailFacturacion = (document.getElementById('cli-email-facturacion')?.value || '').trim() || email;

    if (!nombre) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'El nombre comercial o razón social es obligatorio');
      VentasModule.toggleClienteTab('general');
      document.getElementById('cli-nombre')?.focus();
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'Ingresa un formato de correo electrónico válido (ej. usuario@dominio.com)');
      VentasModule.toggleClienteTab('general');
      document.getElementById('cli-email')?.focus();
      return;
    }

    if (rfc) {
      if (tipoPersona === 'Moral' && rfc.length !== 12) {
        GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El RFC de Persona Moral debe tener exactamente 12 caracteres (ej. IMN890514AA2)');
        VentasModule.toggleClienteTab('fiscal');
        document.getElementById('cli-rfc')?.focus();
        return;
      }
      if (tipoPersona === 'Fisica' && rfc.length !== 13) {
        GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El RFC de Persona Física debe tener exactamente 13 caracteres (ej. MESC850714HN9)');
        VentasModule.toggleClienteTab('fiscal');
        document.getElementById('cli-rfc')?.focus();
        return;
      }
    }

    if (cp && !/^\d{5}$/.test(cp)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El código postal fiscal debe contener 5 dígitos numéricos (ej. 64000)');
      VentasModule.toggleClienteTab('fiscal');
      document.getElementById('cli-cp')?.focus();
      return;
    }

    if (btnSave) {
      btnSave.disabled = true;
      btnSave.textContent = 'Guardando...';
    }

    const payload = {
      nombre,
      email: email || null,
      telefono: tel || null,
      tipo_cliente: tipo,
      prioridad,
      tipo_persona: tipoPersona,
      tipo: tipoNum,
      rfc,
      nombre_fiscal: nombreFiscal,
      regimen_fiscal: regimen,
      uso_cfdi: usoCfdi,
      direccion_fiscal: direccion || null,
      codigo_postal: cp || null,
      email_facturacion: emailFacturacion || null,
      activo
    };

    try {
      if (clientId) {
        await API.clientes.actualizar(clientId, payload);
        Toast.success(`Cliente "${nombre}" actualizado en MySQL.`);
      } else {
        await API.clientes.crear(payload);
        Toast.success(`Cliente "${nombre}" registrado exitosamente en MySQL.`);
      }
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btnSave) {
        btnSave.disabled = false;
        btnSave.innerHTML = originalText;
      }
    }
  },

  async deleteCliente(clientId) {
    const client = this.clientesCache.find(c => String(c.id_cliente) === String(clientId));
    const nombre = client ? client.nombre : `#${clientId}`;

    if (!confirm(`¿Estás seguro de eliminar el cliente "${nombre}" de la base de datos MySQL?`)) {
      return;
    }

    try {
      await API.clientes.eliminar(clientId);
      Toast.info(`Cliente "${nombre}" eliminado de MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 2. Cotizaciones & Propuestas de Diseño
  // ==========================================
  async renderCotizaciones() {
    const quotes = await API.cotizaciones.obtenerTodas();
    const list = Array.isArray(quotes) ? quotes : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Cotizaciones & Propuestas de Diseño</h1>
            <p class="text-sm text-slate-500">Control de solicitudes comerciales, versiones de diseño técnico y seguimiento de evaluación.</p>
          </div>
          <button onclick="VentasModule.openCotizacionModal()" class="btn btn-primary shadow-sm">
            ${Icons.get('plus', 'w-4 h-4', 16)} Nueva Cotización
          </button>
        </div>

        <!-- Quotes Table -->
        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Cliente</th>
                  <th>Fecha Solicitud</th>
                  <th>Propuestas Diseño</th>
                  <th>Evaluación</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `
                  <tr>
                    <td colspan="7" class="text-center py-8 text-slate-400">No hay cotizaciones registradas en la base de datos.</td>
                  </tr>
                ` : list.map(q => {
                  const evalResultado = q.aprobacion_resultado || 'Sin dictamen';
                  return `
                    <tr>
                      <td class="font-mono font-bold text-blue-700">COT-${q.id_cotizacion}</td>
                      <td>
                        <div class="font-bold text-slate-800">${esc(q.cliente_nombre || 'Cliente')}</div>
                      </td>
                      <td class="text-xs text-slate-700 font-mono">${esc(q.fecha_solicitud)}</td>
                      <td>
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          ${Icons.get('layers', 'w-3.5 h-3.5 text-blue-600', 14)}
                          ${Number(q.total_propuestas || 0)} versión(es)
                        </span>
                      </td>
                      <td>
                        <div class="text-xs font-semibold text-slate-700">${esc(evalResultado)}</div>
                        ${q.fecha_evaluacion ? `<div class="text-[11px] text-slate-400 font-mono">${esc(q.fecha_evaluacion)}</div>` : ''}
                      </td>
                      <td>
                        <span class="inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                          q.estado === 'Aprobada' ? 'bg-emerald-100 text-emerald-800' :
                          q.estado === 'Enviada' ? 'bg-blue-100 text-blue-800' :
                          q.estado === 'Rechazada' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }">
                          ${esc(q.estado || 'Borrador')}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="VentasModule.viewCotizacionDetalle(${q.id_cotizacion})" class="btn btn-secondary btn-sm" title="Ver Detalle y Diseños">
                          ${Icons.get('eye', 'w-4 h-4', 16)} Detalle
                        </button>
                        ${q.estado !== 'Aprobada' ? `
                          <button onclick="VentasModule.enviarAAprobacion(${q.id_cotizacion})" class="btn btn-primary btn-sm ml-1" title="Ir a Aprobaciones">
                            ${Icons.get('shield', 'w-4 h-4', 16)} Evaluar
                          </button>
                        ` : ''}
                        <button onclick="VentasModule.deleteCotizacion(${q.id_cotizacion})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Eliminar Cotización">
                          ${Icons.get('trash-2', 'w-4 h-4', 16)}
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

  async viewCotizacionDetalle(quoteId) {
    try {
      const q = await API.cotizaciones.obtenerPorId(quoteId);
      const esc = (v) => App.escapeHtml(v);
      const propuestas = Array.isArray(q.propuestas) ? q.propuestas : [];
      const aprobacion = q.aprobacion;

      const bodyHtml = `
        <div class="space-y-6">
          <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <span class="text-xs font-bold text-blue-600 uppercase tracking-wider">Cotización COT-${q.id_cotizacion}</span>
              <h4 class="text-lg font-bold text-slate-800 mt-0.5">${esc(q.cliente_nombre || 'Cliente')}</h4>
              <div class="text-xs text-slate-500 mt-1 space-y-0.5">
                <div>Fecha de solicitud: <strong class="font-mono text-slate-700">${esc(q.fecha_solicitud)}</strong></div>
                ${q.rfc ? `<div>RFC: <strong class="font-mono text-slate-700">${esc(q.rfc)}</strong></div>` : ''}
              </div>
            </div>
            <div class="text-right">
              <span class="text-xs text-slate-500 block">Estado Actual:</span>
              <span class="inline-block px-3 py-1 rounded text-xs font-bold ${
                q.estado === 'Aprobada' ? 'bg-emerald-100 text-emerald-800' :
                q.estado === 'Enviada' ? 'bg-blue-100 text-blue-800' :
                q.estado === 'Rechazada' ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'
              }">
                ${esc(q.estado || 'Borrador')}
              </span>
            </div>
          </div>

          ${aprobacion ? `
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
              <div class="flex justify-between">
                <span class="font-bold text-slate-700">Dictamen de Supervisión: ${esc(aprobacion.resultado || 'Pendiente')}</span>
                <span class="font-mono text-slate-500">${esc(aprobacion.fecha_evaluacion || '')}</span>
              </div>
              <p class="text-slate-600 italic">${esc(aprobacion.observaciones || 'Sin observaciones registradas')}</p>
            </div>
          ` : ''}

          <!-- Propuestas de Diseño Section -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <h5 class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                ${Icons.get('layers', 'w-4 h-4 text-blue-600', 16)}
                Propuestas de Diseño Asociadas (${propuestas.length})
              </h5>
              <button onclick="VentasModule.openNuevaPropuestaModal(${q.id_cotizacion}, ${propuestas.length})" class="btn btn-secondary btn-sm text-xs">
                ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Versión
              </button>
            </div>

            <div class="space-y-3">
              ${propuestas.length === 0 ? `
                <div class="p-4 text-center border border-dashed border-slate-300 rounded-lg text-xs text-slate-500">
                  No hay propuestas técnicas de diseño ligadas a esta cotización.
                </div>
              ` : propuestas.map(p => `
                <div class="erp-card p-4">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">${esc(p.version)}</span>
                    <span class="text-[11px] font-mono text-slate-400">ID Diseño #${p.id_diseno}</span>
                  </div>
                  <p class="text-xs text-slate-700 mt-2 whitespace-pre-wrap">${esc(p.detalles || '')}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-between items-center">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cerrar</button>
            ${q.estado !== 'Aprobada' ? `
              <button type="button" class="btn btn-primary" onclick="Modal.close(); VentasModule.enviarAAprobacion(${q.id_cotizacion})">
                ${Icons.get('shield', 'w-4 h-4', 16)} Enviar a Aprobación
              </button>
            ` : `
              <span class="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                ${Icons.get('check-circle', 'w-4 h-4', 16)} Cotización autorizada para producción
              </span>
            `}
          </div>
        </div>
      `;

      Modal.open({
        title: `Cotización COT-${q.id_cotizacion}`,
        body: bodyHtml,
        size: 'lg'
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async openCotizacionModal() {
    try {
      const clients = await API.clientes.obtenerTodos();
      const list = Array.isArray(clients) ? clients : [];
      if (list.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Registra al menos un cliente antes de crear una cotización.');
        return;
      }

      const esc = (v) => App.escapeHtml(v);
      const bodyHtml = `
        <form id="form-cotizacion" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.saveCotizacion();">
          <div>
            <label class="form-label">Cliente Asociado *</label>
            <select id="cot-cliente" required class="form-select">
              ${list.map(c => `<option value="${c.id_cliente}">${esc(c.nombre)}</option>`).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="form-label">Fecha de Solicitud *</label>
              <input type="date" id="cot-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
            </div>
            <div>
              <label class="form-label">Estado Inicial</label>
              <select id="cot-estado" class="form-select">
                <option value="Enviada">Enviada</option>
                <option value="Borrador">Borrador</option>
              </select>
            </div>
            <div>
              <label class="form-label">Versión Inicial *</label>
              <input type="text" id="cot-version" required class="form-control font-mono" value="v1.0" maxlength="20" />
            </div>
          </div>

          <div class="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
            <span class="text-xs font-bold text-blue-800 block">Detalles de la Propuesta Técnica (Propuestas_Diseno)</span>
            <textarea id="cot-diseno-desc" required rows="3" class="form-control text-xs" placeholder="Detalles técnicos, materiales y especificaciones..."></textarea>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-cot" class="btn btn-primary">Crear Cotización en MySQL</button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Crear Nueva Cotización Comercial',
        body: bodyHtml,
        size: 'lg'
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async saveCotizacion() {
    const clienteId = parseInt(document.getElementById('cot-cliente')?.value || '0', 10);
    const fecha = document.getElementById('cot-fecha')?.value || '';
    const estado = document.getElementById('cot-estado')?.value || 'Enviada';
    const version = (document.getElementById('cot-version')?.value || 'v1.0').trim();
    const detalles = (document.getElementById('cot-diseno-desc')?.value || '').trim();

    if (!clienteId || !fecha || !detalles) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Selecciona el cliente e ingresa los detalles técnicos.');
      return;
    }

    const btn = document.getElementById('btn-save-cot');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      const res = await API.cotizaciones.crear({
        id_cliente: clienteId,
        fecha_solicitud: fecha,
        estado,
        version: version || 'v1.0',
        detalles
      });
      Toast.success(`Cotización COT-${res.id_cotizacion} guardada en MySQL.`);
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Crear Cotización en MySQL'; }
    }
  },

  openNuevaPropuestaModal(quoteId, currentCount = 0) {
    const nextVer = `v${Number(currentCount) + 1}.0`;

    const bodyHtml = `
      <form id="form-propuesta" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.savePropuesta(${quoteId});">
        <div>
          <label class="form-label">Versión de Diseño *</label>
          <input type="text" id="prop-version" required class="form-control font-mono" value="${nextVer}" maxlength="20" />
        </div>

        <div>
          <label class="form-label">Detalles de la Propuesta / Cambios *</label>
          <textarea id="prop-desc" required rows="3" class="form-control text-xs" placeholder="Describe los ajustes técnicos realizados..."></textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="VentasModule.viewCotizacionDetalle(${quoteId})">Regresar</button>
          <button type="submit" id="btn-save-prop" class="btn btn-primary">Registrar en BD</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Nueva Propuesta de Diseño para COT-${quoteId}`,
      body: bodyHtml
    });
  },

  async savePropuesta(quoteId) {
    const version = (document.getElementById('prop-version')?.value || '').trim();
    const desc = (document.getElementById('prop-desc')?.value || '').trim();

    if (!version || !desc) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Ingresa la versión y los detalles de la propuesta.');
      return;
    }

    const btn = document.getElementById('btn-save-prop');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      await API.cotizaciones.agregarPropuesta(quoteId, {
        version,
        detalles: desc
      });
      Toast.success(`Versión ${version} guardada en MySQL.`);
      await this.viewCotizacionDetalle(quoteId);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Registrar en BD'; }
    }
  },

  async deleteCotizacion(quoteId) {
    if (!confirm(`¿Eliminar la cotización COT-${quoteId} y sus propuestas/aprobaciones asociadas en MySQL?`)) {
      return;
    }

    try {
      await API.cotizaciones.eliminar(quoteId);
      Toast.info(`Cotización COT-${quoteId} eliminada de MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  enviarAAprobacion(quoteId) {
    Router.navigate('ventas/aprobaciones');
  },

  // ==========================================
  // 3. Panel de Aprobaciones
  // ==========================================
  async renderAprobaciones() {
    const items = await API.aprobaciones.obtenerTodas();
    const list = Array.isArray(items) ? items : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Panel de Aprobaciones de Supervisión</h1>
            <p class="text-sm text-slate-500">Evaluación técnica y autorización conectada a la tabla <code>Aprobaciones</code> en MySQL.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${list.length === 0 ? `
            <div class="md:col-span-2 erp-card p-8 text-center text-xs text-slate-400">
              No hay evaluaciones registradas en la base de datos.
            </div>
          ` : list.map(item => {
            const res = item.resultado || 'Pendiente';
            const isApproved = res === 'Aprobada';
            const isRejected = res === 'Rechazada';
            const isPending = res === 'Pendiente';

            return `
              <div class="erp-card p-5 border-t-4 ${
                isApproved ? 'border-t-emerald-500' :
                isRejected ? 'border-t-rose-500' : 'border-t-amber-500'
              }">
                <div class="flex items-start justify-between">
                  <div>
                    <span class="font-mono text-xs font-bold text-blue-700">COT-${item.id_cotizacion}</span>
                    <h3 class="text-base font-bold text-slate-800 mt-0.5">${esc(item.cliente_nombre || 'Cliente')}</h3>
                    <span class="text-xs text-slate-500 block">
                      Solicitud: ${esc(item.fecha_solicitud || '')} • Evaluación: ${esc(item.fecha_evaluacion || 'Sin fecha')}
                    </span>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold ${
                    isApproved ? 'bg-emerald-100 text-emerald-800' :
                    isRejected ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }">
                    ${esc(res)}
                  </span>
                </div>

                <div class="mt-4 p-3 bg-slate-50 rounded-lg text-xs space-y-1.5 border border-slate-200">
                  <div class="flex justify-between">
                    <span class="text-slate-500">Versiones de diseño:</span>
                    <span class="font-semibold text-slate-700">${Number(item.total_propuestas || 0)} propuestas</span>
                  </div>
                  <div class="pt-1">
                    <span class="text-slate-500 block">Observaciones del dictamen:</span>
                    <span class="text-slate-700 italic">"${esc(item.observaciones || 'Pendiente de dictamen')}"</span>
                  </div>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button onclick="VentasModule.viewCotizacionDetalle(${item.id_cotizacion})" class="btn btn-secondary btn-sm text-xs">
                    ${Icons.get('eye', 'w-3.5 h-3.5', 14)} Ver Diseños
                  </button>

                  <div class="flex items-center gap-2">
                    ${isPending ? `
                      <button onclick="VentasModule.openDictamenModal(${item.id_cotizacion}, 'Rechazada')" class="btn btn-danger btn-sm text-xs">
                        Rechazar
                      </button>
                      <button onclick="VentasModule.openDictamenModal(${item.id_cotizacion}, 'Aprobada')" class="btn btn-success btn-sm text-xs">
                        Aprobar
                      </button>
                    ` : isApproved ? (item.id_pedido_generado ? `
                      <a href="#ventas/pedidos" class="btn btn-secondary btn-sm text-xs text-emerald-700 font-semibold">
                        ${Icons.get('shopping-bag', 'w-3.5 h-3.5', 14)} Pedido PED-${item.id_pedido_generado}
                      </a>
                    ` : `
                      <button onclick="VentasModule.generarPedido(${item.id_cotizacion})" class="btn btn-primary btn-sm text-xs">
                        ${Icons.get('shopping-bag', 'w-3.5 h-3.5', 14)} Generar Pedido
                      </button>
                    `) : `
                      <button onclick="VentasModule.openDictamenModal(${item.id_cotizacion}, 'Pendiente')" class="btn btn-secondary btn-sm text-xs">
                        Reabrir
                      </button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  openDictamenModal(cotizacionId, decision) {
    const isApprove = decision === 'Aprobada';
    const isReopen = decision === 'Pendiente';

    const bodyHtml = `
      <form id="form-dictamen" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.saveDictamen(${cotizacionId}, '${decision}');">
        <div class="p-3 rounded-lg text-xs ${isApprove ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : isReopen ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
          Dictamen para COT-${cotizacionId}: <strong>${decision}</strong>. Se guardará en la base de datos MySQL.
        </div>

        <div>
          <label class="form-label">Fecha de Evaluación *</label>
          <input type="date" id="dict-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
        </div>

        <div>
          <label class="form-label">Observaciones y Justificación Técnica *</label>
          <textarea id="dict-obs" required rows="3" class="form-control text-xs" placeholder="Ingresa los comentarios técnicos y de costo...">${
            isApprove
              ? 'Propuesta técnica viable. Autorizado para iniciar fabricación.'
              : isReopen
                ? 'Reabierta para nueva revisión técnica.'
                : 'Tiempos o costos incompatibles con requerimiento.'
          }</textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" id="btn-save-dictamen" class="btn ${isApprove ? 'btn-success' : isReopen ? 'btn-primary' : 'btn-danger'}">Guardar en MySQL</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Dictamen de Cotización: ${decision}`,
      body: bodyHtml
    });
  },

  async saveDictamen(cotizacionId, decision) {
    const fecha = document.getElementById('dict-fecha')?.value || '';
    const obs = (document.getElementById('dict-obs')?.value || '').trim();

    if (!fecha || !obs) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'La fecha y observaciones del dictamen son obligatorias.');
      return;
    }

    const btn = document.getElementById('btn-save-dictamen');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      await API.aprobaciones.dictaminar({
        id_cotizacion: cotizacionId,
        resultado: decision,
        observaciones: obs,
        fecha_evaluacion: fecha
      });
      Toast.success(`Dictamen guardado en MySQL: Cotización ${decision}.`);
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Guardar en MySQL'; }
    }
  },

  async generarPedido(quoteId) {
    try {
      const res = await API.pedidos.crearDesdeCotizacion(quoteId, {
        fecha_aprobacion: new Date().toISOString().split('T')[0],
        estado: 'En Producción'
      });
      Toast.success(`Pedido PED-${res.id_pedido} formalizado en MySQL.`);
      Router.navigate('ventas/pedidos');
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 4. Pedidos Originados
  // ==========================================
  async renderPedidos() {
    const orders = await API.pedidos.obtenerTodos();
    const list = Array.isArray(orders) ? orders : [];
    const esc = (v) => App.escapeHtml(v);
    const estados = ['En Espera', 'En Producción', 'Terminado', 'Cancelado'];

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Pedidos de Venta Formalizados</h1>
            <p class="text-sm text-slate-500">Pedidos registrados en la tabla <code>Pedidos</code> sincronizados con la fábrica.</p>
          </div>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>No. Pedido</th>
                  <th>Cotización Origen</th>
                  <th>Cliente</th>
                  <th>Fecha Aprobación</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `
                  <tr>
                    <td colspan="6" class="text-center py-8 text-slate-400">No hay pedidos registrados en la base de datos.</td>
                  </tr>
                ` : list.map(o => `
                  <tr>
                    <td class="font-mono font-bold text-blue-800">PED-${o.id_pedido}</td>
                    <td class="font-mono text-xs text-slate-600">COT-${o.id_cotizacion}</td>
                    <td>
                      <div class="font-bold text-slate-800">${esc(o.cliente_nombre || 'Cliente')}</div>
                      <div class="text-[11px] text-slate-400">${esc(o.cliente_email || '')}</div>
                    </td>
                    <td class="text-xs text-slate-700 font-mono">${esc(o.fecha_aprobacion || 'Sin fecha')}</td>
                    <td>
                      <select onchange="VentasModule.actualizarEstadoPedido(${o.id_pedido}, this.value)"
                        class="form-select text-xs font-bold w-auto py-1 ${
                          o.estado === 'Terminado' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' :
                          o.estado === 'En Producción' ? 'text-blue-800 bg-blue-50 border-blue-200' :
                          o.estado === 'En Espera' ? 'text-amber-800 bg-amber-50 border-amber-200' : 'text-rose-800 bg-rose-50 border-rose-200'
                        }">
                        ${estados.map(est => `<option value="${est}" ${o.estado === est ? 'selected' : ''}>${est}</option>`).join('')}
                      </select>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      ${Number(o.total_ots || 0) > 0 ? `
                        <a href="#produccion/ordenes" class="btn btn-secondary btn-sm" title="Ver OTs asociadas">
                          ${Icons.get('kanban', 'w-3.5 h-3.5 text-emerald-600', 14)} ${o.total_ots} OT(s)
                        </a>
                      ` : `
                        <button onclick="ProduccionModule.openNuevaOTModal(${o.id_pedido})" class="btn btn-success btn-sm" title="Emitir Orden de Trabajo">
                          ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Crear OT
                        </button>
                      `}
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

  async actualizarEstadoPedido(idPedido, nuevoEstado) {
    try {
      await API.pedidos.actualizar(idPedido, { estado: nuevoEstado });
      Toast.success(`Pedido PED-${idPedido} actualizado a "${nuevoEstado}".`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
      Router.refresh();
    }
  },

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarClientes() { return this.renderClientes(); },
  abrirModalCliente(idCliente = null) { return this.openClienteModal(idCliente); },
  guardarCliente(idCliente = null) { return this.saveCliente(idCliente); },
  eliminarCliente(idCliente) { return this.deleteCliente(idCliente); },
  conmutarPestanaCliente(pestana) { return this.toggleClienteTab(pestana); },
  cambiarTipoPersona(tipo) { return this.onTipoPersonaChange(tipo); },
  renderizarCotizaciones() { return this.renderCotizaciones(); },
  abrirModalCotizacion() { return this.openCotizacionModal(); },
  guardarCotizacion() { return this.saveCotizacion(); },
  abrirModalPropuesta(idCotizacion) { return this.openNuevaPropuestaModal(idCotizacion); },
  guardarPropuesta(idCotizacion) { return this.savePropuesta(idCotizacion); },
  renderizarAprobaciones() { return this.renderAprobaciones(); },
  abrirModalDictamen(idCotizacion, decision) { return this.openDictamenModal(idCotizacion, decision); },
  guardarDictamen(idCotizacion, decision) { return this.saveDictamen(idCotizacion, decision); },
  renderizarPedidos() { return this.renderPedidos(); }
};

window.VentasModule = VentasModule;
