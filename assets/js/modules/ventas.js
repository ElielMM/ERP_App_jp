/**
 * ERP Aplication - Ventas y Clientes Module (Azul)
 * Handles Clients (with Persona Física / Moral support), Quotes, Design Proposals, Approvals, and Orders.
 */
const VentasModule = {
  // Global filter state
  clientFilters: { search: '', tipo: 'ALL', prioridad: 'ALL', tipoPersona: 'ALL' },

  // ==========================================
  // 1. Clientes & Datos Fiscales
  // ==========================================
  renderClientes() {
    const clientsWithFiscal = DB.getAllClientsWithFiscal();
    
    // Apply filters
    const filtered = clientsWithFiscal.filter(c => {
      const matchSearch = !this.clientFilters.search || 
        (c.nombre || c.nombre_comercial || '').toLowerCase().includes(this.clientFilters.search.toLowerCase()) ||
        (c.razon_social || '').toLowerCase().includes(this.clientFilters.search.toLowerCase()) ||
        (c.fiscal && c.fiscal.rfc.toLowerCase().includes(this.clientFilters.search.toLowerCase()));
      
      const matchTipo = this.clientFilters.tipo === 'ALL' || c.tipo_cliente === this.clientFilters.tipo;
      const matchPrioridad = this.clientFilters.prioridad === 'ALL' || c.prioridad === this.clientFilters.prioridad;

      const clientTipoPersona = c.fiscal ? (c.fiscal.tipo_persona || (c.fiscal.tipo == 0 ? 'Fisica' : 'Moral')) : 'ALL';
      const matchTipoPersona = this.clientFilters.tipoPersona === 'ALL' || clientTipoPersona === this.clientFilters.tipoPersona;

      return matchSearch && matchTipo && matchPrioridad && matchTipoPersona;
    });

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
            <button onclick="VentasModule.syncFromDatabase()" class="btn btn-secondary shadow-sm text-xs" title="Sincronizar con MySQL">
              ${Icons.get('refresh-cw', 'w-3.5 h-3.5', 14)} Sincronizar BD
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
              <input type="text" id="client-search" value="${this.clientFilters.search}" placeholder="Buscar por nombre, razón social o RFC..." 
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
              <tbody>
                ${filtered.length === 0 ? `
                  <tr>
                    <td colspan="7" class="text-center py-8 text-slate-400">
                      No se encontraron clientes con los filtros seleccionados.
                    </td>
                  </tr>
                ` : filtered.map(c => {
                  const nombreDisplay = c.nombre || c.nombre_comercial || 'Cliente';
                  const razonDisplay = c.nombre_fiscal || c.razon_social || '';
                  const tipoPers = c.fiscal ? (c.fiscal.tipo_persona || (c.fiscal.tipo == 0 ? 'Fisica' : 'Moral')) : 'Moral';

                  return `
                    <tr>
                      <td>
                        <div class="font-bold text-slate-800">${nombreDisplay}</div>
                        ${razonDisplay && razonDisplay !== nombreDisplay ? `<div class="text-xs text-slate-500">${razonDisplay}</div>` : ''}
                      </td>
                      <td>
                        <span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                          tipoPers === 'Moral' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }">
                          <span class="w-1.5 h-1.5 rounded-full ${tipoPers === 'Moral' ? 'bg-indigo-600' : 'bg-emerald-600'}"></span>
                          ${tipoPers === 'Moral' ? 'Persona Moral' : 'Persona Física'}
                        </span>
                      </td>
                      <td>
                        ${c.fiscal && c.fiscal.rfc ? `
                          <div class="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded inline-block">
                            ${c.fiscal.rfc}
                          </div>
                          <div class="text-[11px] text-slate-500 truncate max-w-xs mt-0.5" title="${c.fiscal.regimen_fiscal || ''}">
                            ${c.fiscal.regimen_fiscal || 'Régimen no especificado'}
                          </div>
                        ` : `
                          <span class="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Sin datos fiscales</span>
                        `}
                      </td>
                      <td>
                        <div class="text-xs text-slate-800 font-medium">${c.email || 'Sin correo'}</div>
                        <div class="text-xs text-slate-500">${c.telefono || 'Sin teléfono'}</div>
                      </td>
                      <td>
                        <span class="inline-block text-xs font-semibold px-2 py-0.5 rounded ${
                          c.tipo_cliente === 'Corporativo' ? 'bg-purple-100 text-purple-700' :
                          c.tipo_cliente === 'Mayorista' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                        }">
                          ${c.tipo_cliente || 'General'}
                        </span>
                        <span class="ml-1 inline-block text-[11px] px-1.5 py-0.5 rounded font-bold ${
                          c.prioridad === 'Alta' ? 'bg-rose-100 text-rose-700' :
                          c.prioridad === 'Media' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }">
                          ${c.prioridad || 'Media'}
                        </span>
                      </td>
                      <td>
                        <span class="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ${c.activo == 0 ? 'Inactivo' : 'Activo'}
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
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
            <span>Total clientes registrados: <strong>${filtered.length}</strong></span>
            <span class="text-blue-600 font-semibold flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-blue-500"></span> Base de datos MySQL: erp_sistema
            </span>
          </div>
        </div>
      </div>
    `;
  },

  filterClients(key, value) {
    this.clientFilters[key] = value;
    Router.refresh();
  },

  async syncFromDatabase() {
    try {
      if (window.API && window.API.clientes) {
        const clients = await API.clientes.getAll();
        if (Array.isArray(clients)) {
          // Re-populate DB local storage with real MySQL data
          const formattedClients = clients.map(c => ({
            id_cliente: c.id_cliente,
            nombre_comercial: c.nombre,
            nombre: c.nombre,
            razon_social: c.nombre_fiscal || c.nombre,
            email: c.email,
            telefono: c.telefono,
            tipo_cliente: c.tipo_cliente,
            prioridad: c.prioridad,
            activo: c.activo,
            estado: c.activo == 0 ? 'Inactivo' : 'Activo'
          }));

          const formattedFiscal = clients.filter(c => c.rfc).map(c => ({
            id_dato_fiscal: c.id_dato_fiscal,
            id_fiscal: c.id_dato_fiscal,
            id_cliente: c.id_cliente,
            tipo_persona: c.tipo_persona || (c.tipo == 0 ? 'Fisica' : 'Moral'),
            tipo: c.tipo !== undefined ? c.tipo : (c.tipo_persona === 'Fisica' ? 0 : 1),
            rfc: c.rfc,
            nombre_fiscal: c.nombre_fiscal || c.nombre,
            regimen_fiscal: c.regimen_fiscal,
            uso_cfdi: c.uso_cfdi,
            direccion_fiscal: c.direccion_fiscal,
            codigo_postal: c.codigo_postal,
            email_facturacion: c.email_facturacion
          }));

          DB.data.clientes = formattedClients;
          DB.data.clientes_datos_fiscales = formattedFiscal;
          DB.save();
          Toast.success(`Sincronizados ${clients.length} clientes desde MySQL.`);
          Router.refresh();
        }
      }
    } catch (err) {
      console.warn("Error al sincronizar con MySQL, usando datos locales:", err);
    }
  },

  openClienteModal(clientId = null) {
    const isEdit = !!clientId;
    let client = null;
    let fiscal = null;

    if (isEdit) {
      client = DB.getById('clientes', 'id_cliente', clientId);
      fiscal = DB.getAll('clientes_datos_fiscales').find(f => String(f.id_cliente) === String(clientId));
    }

    const tipoPersonaActual = fiscal ? (fiscal.tipo_persona || (fiscal.tipo == 0 ? 'Fisica' : 'Moral')) : 'Moral';

    const title = isEdit ? `Editar Cliente: ${client.nombre || client.nombre_comercial}` : 'Registrar Nuevo Cliente';

    const bodyHtml = `
      <form id="form-cliente" novalidate class="space-y-5" onsubmit="event.preventDefault(); VentasModule.saveCliente(${clientId || 'null'});">
        <!-- Tab Navigation for General vs Fiscal -->
        <div class="border-b border-slate-200 flex gap-4 text-xs font-bold">
          <button type="button" class="pb-2 border-b-2 border-blue-600 text-blue-600 font-bold" id="tab-btn-general" onclick="VentasModule.toggleClienteTab('general')">
            1. Datos Comerciales
          </button>
          <button type="button" class="pb-2 border-b-2 border-transparent text-slate-500 hover:text-slate-700" id="tab-btn-fiscal" onclick="VentasModule.toggleClienteTab('fiscal')">
            2. Clientes_datos_fiscales (SAT & Persona Física / Moral)
          </button>
        </div>

        <!-- Section 1: General Info -->
        <div id="tab-content-general" class="space-y-4">
          <div>
            <label class="form-label font-medium text-slate-700">Nombre del Cliente o Razón Social <span class="text-rose-500">*</span></label>
            <input type="text" id="cli-nombre" class="form-control" value="${client ? (client.nombre || client.nombre_comercial) : ''}" placeholder="Ej. Industrias Metálicas del Norte o Juan Pérez Gómez" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Correo Electrónico</label>
              <input type="email" id="cli-email" class="form-control" value="${client ? client.email : ''}" placeholder="correo@empresa.com" />
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Teléfono</label>
              <input type="tel" id="cli-tel" class="form-control" value="${client ? client.telefono : ''}" placeholder="+52 (55) 0000-0000" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <option value="Media" ${client && client.prioridad === 'Media' ? 'selected' : ''}>Media</option>
                <option value="Baja" ${client && client.prioridad === 'Baja' ? 'selected' : ''}>Baja</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Section 2: Fiscal Info with Persona Física / Moral -->
        <div id="tab-content-fiscal" class="space-y-4 hidden">
          <!-- Persona Física vs Moral Selector Banner -->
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
                class="form-control font-mono uppercase" value="${fiscal ? fiscal.rfc : ''}" 
                placeholder="${tipoPersonaActual === 'Moral' ? 'ABC890101XY1 (12 caracteres)' : 'ABCD890101XY1 (13 caracteres)'}" 
                maxlength="${tipoPersonaActual === 'Moral' ? '12' : '13'}" />
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Nombre o Razón Social Fiscal</label>
              <input type="text" id="cli-nombre-fiscal" class="form-control" 
                value="${fiscal ? (fiscal.nombre_fiscal || fiscal.razon_social) : ''}" placeholder="Nombre fiscal ante el SAT" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Régimen Fiscal (SAT)</label>
              <select id="cli-regimen" class="form-select text-xs">
                <optgroup label="Personas Morales" id="optgroup-moral">
                  <option value="601 - General de Ley Personas Morales" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.startsWith('601') ? 'selected' : ''}>601 - General de Ley Personas Morales</option>
                  <option value="603 - Personas Morales con Fines no Lucrativos" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.startsWith('603') ? 'selected' : ''}>603 - Personas Morales con Fines no Lucrativos</option>
                  <option value="626 - Régimen Simplificado de Confianza (RESICO Moral)" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.includes('RESICO Moral') ? 'selected' : ''}>626 - RESICO Moral</option>
                </optgroup>
                <optgroup label="Personas Físicas" id="optgroup-fisica">
                  <option value="605 - Sueldos y Salarios e Ingresos Asimilados" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.startsWith('605') ? 'selected' : ''}>605 - Sueldos y Salarios</option>
                  <option value="612 - Personas Físicas con Actividades Empresariales" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.startsWith('612') ? 'selected' : ''}>612 - Actividades Empresariales y Profesionales</option>
                  <option value="626 - Régimen Simplificado de Confianza (RESICO Física)" ${fiscal && fiscal.regimen_fiscal && fiscal.regimen_fiscal.includes('RESICO Física') ? 'selected' : ''}>626 - RESICO Física</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Código Postal Fiscal</label>
              <input type="text" id="cli-cp" class="form-control font-mono" 
                value="${fiscal ? fiscal.codigo_postal : ''}" placeholder="64000" maxlength="5" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label font-medium text-slate-700">Uso de CFDI por Defecto</label>
              <select id="cli-uso-cfdi" class="form-select text-xs">
                <option value="G01 - Adquisición de mercancías" ${fiscal && fiscal.uso_cfdi && fiscal.uso_cfdi.startsWith('G01') ? 'selected' : ''}>G01 - Adquisición de mercancías</option>
                <option value="G03 - Gastos en general" ${!fiscal || (fiscal.uso_cfdi && fiscal.uso_cfdi.startsWith('G03')) ? 'selected' : ''}>G03 - Gastos en general</option>
                <option value="I01 - Construcciones" ${fiscal && fiscal.uso_cfdi && fiscal.uso_cfdi.startsWith('I01') ? 'selected' : ''}>I01 - Construcciones</option>
                <option value="P01 - Por definir" ${fiscal && fiscal.uso_cfdi && fiscal.uso_cfdi.startsWith('P01') ? 'selected' : ''}>P01 - Por definir</option>
              </select>
            </div>
            <div>
              <label class="form-label font-medium text-slate-700">Correo de Facturación</label>
              <input type="email" id="cli-email-facturacion" class="form-control" 
                value="${fiscal ? fiscal.email_facturacion : ''}" placeholder="facturas@empresa.com" />
            </div>
          </div>

          <div>
            <label class="form-label font-medium text-slate-700">Dirección Fiscal Completa</label>
            <textarea id="cli-direccion" rows="2" class="form-control text-xs" placeholder="Calle, Número, Colonia, Municipio, Estado">${fiscal ? fiscal.direccion_fiscal : ''}</textarea>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="button" id="btn-save-cliente" onclick="VentasModule.saveCliente(${clientId || 'null'})" class="btn btn-primary">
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

      // Auto-copy commercial name to fiscal name if empty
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

    // Validación 1: Nombre es obligatorio (USR-VAL-001)
    if (!nombre) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'El nombre comercial o razón social es obligatorio');
      VentasModule.toggleClienteTab('general');
      document.getElementById('cli-nombre')?.focus();
      return;
    }

    // Validación 2: Formato de correo si se ingresó (USR-VAL-003)
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'Ingresa un formato de correo electrónico válido (ej. usuario@dominio.com)');
      VentasModule.toggleClienteTab('general');
      document.getElementById('cli-email')?.focus();
      return;
    }

    // Validación 3: Formato RFC SAT México si se ingresó (USR-VAL-003)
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

    // Validación 4: Código Postal si se ingresó (USR-VAL-003)
    if (cp && !/^\d{5}$/.test(cp)) {
      GestorErrores.notificarErrorFuncional('USR-VAL-003', 'El código postal fiscal debe contener 5 dígitos numéricos (ej. 64000)');
      VentasModule.toggleClienteTab('fiscal');
      document.getElementById('cli-cp')?.focus();
      return;
    }

    // Activar estado de carga en el botón
    if (btnSave) {
      btnSave.disabled = true;
      btnSave.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg> Guardando...
      `;
    }

    const payload = {
      nombre,
      email,
      telefono: tel,
      tipo_cliente: tipo,
      prioridad,
      tipo_persona: tipoPersona,
      tipo: tipoNum,
      rfc,
      nombre_fiscal: nombreFiscal,
      regimen_fiscal: regimen,
      uso_cfdi: usoCfdi,
      direccion_fiscal: direccion,
      codigo_postal: cp,
      email_facturacion: emailFacturacion,
      activo: 1
    };

    let backendId = null;

    try {
      // 1. Enviar a backend MySQL (API PHP)
      if (window.API && window.API.clientes) {
        if (clientId) {
          await API.clientes.update(clientId, payload);
        } else {
          const res = await API.clientes.create(payload);
          if (res && res.id_cliente) {
            backendId = res.id_cliente;
          }
        }
      }
    } catch (err) {
      console.warn("API de MySQL no respondió directamente o arrojó advertencia, guardando en capa local:", err);
    } finally {
      if (btnSave) {
        btnSave.disabled = false;
        btnSave.innerHTML = originalText;
      }
    }

    // 2. Actualizar almacenamiento reactivo (LocalStorage)
    if (clientId) {
      DB.update('clientes', 'id_cliente', clientId, {
        nombre,
        nombre_comercial: nombre,
        razon_social: nombreFiscal,
        email,
        telefono: tel,
        tipo_cliente: tipo,
        prioridad
      });

      const existingFiscal = DB.getAll('clientes_datos_fiscales').find(f => String(f.id_cliente) === String(clientId));
      if (existingFiscal) {
        DB.update('clientes_datos_fiscales', 'id_fiscal', existingFiscal.id_fiscal || existingFiscal.id_dato_fiscal, {
          tipo_persona: tipoPersona,
          tipo: tipoNum,
          rfc,
          nombre_fiscal: nombreFiscal,
          codigo_postal: cp,
          regimen_fiscal: regimen,
          direccion_fiscal: direccion,
          uso_cfdi: usoCfdi,
          email_facturacion: emailFacturacion
        });
      } else if (rfc) {
        DB.insert('clientes_datos_fiscales', {
          id_cliente: clientId,
          tipo_persona: tipoPersona,
          tipo: tipoNum,
          rfc,
          nombre_fiscal: nombreFiscal,
          codigo_postal: cp,
          regimen_fiscal: regimen,
          direccion_fiscal: direccion,
          uso_cfdi: usoCfdi,
          email_facturacion: emailFacturacion
        }, 'id_fiscal');
      }

      Toast.success(`Cliente "${nombre}" actualizado correctamente.`);
    } else {
      const newClientRecord = {
        nombre,
        nombre_comercial: nombre,
        razon_social: nombreFiscal,
        email,
        telefono: tel,
        tipo_cliente: tipo,
        prioridad,
        fecha_registro: new Date().toISOString().split('T')[0],
        estado: 'Activo',
        activo: 1
      };
      if (backendId) {
        newClientRecord.id_cliente = backendId;
      }

      const newClient = DB.insert('clientes', newClientRecord, 'id_cliente');
      const finalClientId = backendId || newClient.id_cliente;

      if (rfc || direccion || cp) {
        DB.insert('clientes_datos_fiscales', {
          id_cliente: finalClientId,
          tipo_persona: tipoPersona,
          tipo: tipoNum,
          rfc,
          nombre_fiscal: nombreFiscal,
          codigo_postal: cp,
          regimen_fiscal: regimen,
          direccion_fiscal: direccion,
          uso_cfdi: usoCfdi,
          email_facturacion: emailFacturacion
        }, 'id_fiscal');
      }

      Toast.success(`Cliente "${nombre}" registrado exitosamente ${rfc ? `(${tipoPersona === 'Moral' ? 'Persona Moral' : 'Persona Física'})` : ''}.`);
    }

    Modal.close();
    Router.refresh();
  },

  async deleteCliente(clientId) {
    const client = DB.getById('clientes', 'id_cliente', clientId);
    if (!client) return;

    if (confirm(`¿Estás seguro de eliminar el cliente "${client.nombre || client.nombre_comercial}"? Se eliminará de la base de datos MySQL.`)) {
      try {
        if (window.API && window.API.clientes) {
          await API.clientes.delete(clientId);
        }
      } catch (err) {
        console.warn("Error eliminando en API:", err);
      }

      DB.delete('clientes', 'id_cliente', clientId);
      const fiscal = DB.getAll('clientes_datos_fiscales').find(f => String(f.id_cliente) === String(clientId));
      if (fiscal) {
        DB.delete('clientes_datos_fiscales', 'id_fiscal', fiscal.id_fiscal || fiscal.id_dato_fiscal);
      }
      Toast.info(`Cliente eliminado de la base de datos.`);
      Router.refresh();
    }
  },

  // ==========================================
  // 2. Cotizaciones & Propuestas de Diseño
  // ==========================================
  renderCotizaciones() {
    const quotesWithDetails = DB.getAllQuotesWithDetails();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Cotizaciones & Propuestas de Diseño</h1>
            <p class="text-sm text-slate-500">Elaboración de presupuestos, control de versiones de diseño y flujo de aprobación.</p>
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
                  <th>Solicitud / Vence</th>
                  <th>Propuestas Diseño</th>
                  <th>Monto Total</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${quotesWithDetails.map(q => {
                  const clientName = q.client ? (q.client.nombre || q.client.nombre_comercial) : 'Cliente no asignado';
                  return `
                    <tr>
                      <td class="font-mono font-bold text-blue-700">COT-${q.id_cotizacion}</td>
                      <td>
                        <div class="font-bold text-slate-800">${clientName}</div>
                        <div class="text-xs text-slate-500 truncate max-w-xs">${q.notas || 'Sin notas'}</div>
                      </td>
                      <td>
                        <div class="text-xs text-slate-700">${q.fecha_solicitud || q.fecha_emision}</div>
                        <div class="text-[11px] text-slate-500">Vence: ${q.fecha_vencimiento || '30 días'}</div>
                      </td>
                      <td>
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          ${Icons.get('layers', 'w-3.5 h-3.5 text-blue-600', 14)}
                          ${q.propuestas ? q.propuestas.length : 0} versión(es)
                        </span>
                      </td>
                      <td>
                        <div class="font-bold text-slate-900">$${Number(q.total || q.subtotal || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                      </td>
                      <td>
                        <span class="inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                          q.estado === 'Aprobada' ? 'bg-emerald-100 text-emerald-800' :
                          q.estado === 'Enviada' ? 'bg-blue-100 text-blue-800' :
                          q.estado === 'Rechazada' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }">
                          ${q.estado}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="VentasModule.viewCotizacionDetalle(${q.id_cotizacion})" class="btn btn-secondary btn-sm" title="Ver Detalle y Diseños">
                          ${Icons.get('eye', 'w-4 h-4', 16)} Detalle
                        </button>
                        ${q.estado !== 'Aprobada' ? `
                          <button onclick="VentasModule.enviarAAprobacion(${q.id_cotizacion})" class="btn btn-primary btn-sm ml-1" title="Evaluar">
                            ${Icons.get('shield', 'w-4 h-4', 16)} Evaluar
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

  viewCotizacionDetalle(quoteId) {
    const q = DB.getQuoteWithDetails(quoteId);
    if (!q) return;

    const bodyHtml = `
      <div class="space-y-6">
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <span class="text-xs font-bold text-blue-600 uppercase tracking-wider">Detalle de Cotización COT-${q.id_cotizacion}</span>
            <h4 class="text-lg font-bold text-slate-800 mt-0.5">${q.client ? (q.client.nombre || q.client.nombre_comercial) : 'Cliente'}</h4>
            <p class="text-xs text-slate-600 mt-1">${q.notas || 'Sin especificaciones complementarias'}</p>
          </div>
          <div class="text-right">
            <span class="text-xs text-slate-500 block">Estado Actual:</span>
            <span class="inline-block px-3 py-1 rounded text-xs font-bold ${
              q.estado === 'Aprobada' ? 'bg-emerald-100 text-emerald-800' :
              q.estado === 'Enviada' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
            }">
              ${q.estado}
            </span>
          </div>
        </div>

        <!-- Propuestas de Diseño Section -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h5 class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              ${Icons.get('layers', 'w-4 h-4 text-blue-600', 16)}
              Propuestas_Diseño Asociadas (${q.propuestas ? q.propuestas.length : 0})
            </h5>
            <button onclick="VentasModule.openNuevaPropuestaModal(${q.id_cotizacion})" class="btn btn-secondary btn-sm text-xs">
              ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Versión
            </button>
          </div>

          <div class="space-y-3">
            ${!q.propuestas || q.propuestas.length === 0 ? `
              <div class="p-4 text-center border border-dashed border-slate-300 rounded-lg text-xs text-slate-500">
                No hay propuestas técnicas de diseño ligadas a esta cotización.
              </div>
            ` : q.propuestas.map(p => `
              <div class="erp-card p-4 flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-center">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">${p.version}</span>
                    <span class="text-xs font-bold text-slate-800">${p.archivo_diseno || 'diseño_tecnico.pdf'}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-1.5">${p.detalles || p.descripcion_cambios || ''}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-between items-center">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cerrar</button>
          ${q.estado !== 'Aprobada' ? `
            <button type="button" class="btn btn-primary" onclick="VentasModule.enviarAAprobacion(${q.id_cotizacion})">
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
  },

  openCotizacionModal() {
    const clients = DB.getAll('clientes');

    const bodyHtml = `
      <form id="form-cotizacion" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.saveCotizacion();">
        <div>
          <label class="form-label">Cliente Asociado *</label>
          <select id="cot-cliente" required class="form-select">
            ${clients.map(c => `<option value="${c.id_cliente}">${c.nombre || c.nombre_comercial}</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
        </div>

        <div class="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
          <span class="text-xs font-bold text-blue-800 block">Propuesta Técnica Inicial (v1.0)</span>
          <textarea id="cot-diseno-desc" required rows="2" class="form-control text-xs" placeholder="Detalles técnicos y especificaciones preliminares...">Propuesta preliminar de especificaciones técnicas para evaluación.</textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Crear Cotización en MySQL</button>
        </div>
      </form>
    `;

    Modal.open({
      title: 'Crear Nueva Cotización Comercial',
      body: bodyHtml,
      size: 'lg'
    });
  },

  async saveCotizacion() {
    const clienteId = parseInt(document.getElementById('cot-cliente').value, 10);
    const fecha = document.getElementById('cot-fecha').value;
    const estado = document.getElementById('cot-estado').value;
    const detalles = document.getElementById('cot-diseno-desc').value.trim();

    try {
      if (window.API && window.API.cotizaciones) {
        await API.cotizaciones.create({
          id_cliente: clienteId,
          fecha_solicitud: fecha,
          estado,
          version: 'v1.0',
          detalles
        });
      }
    } catch (err) {
      console.warn("API de cotizaciones:", err);
    }

    const newQuote = DB.insert('cotizaciones', {
      id_cliente: clienteId,
      fecha_solicitud: fecha,
      fecha_emision: fecha,
      fecha_vencimiento: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      subtotal: 50000,
      iva: 8000,
      total: 58000,
      estado: estado,
      notas: detalles
    }, 'id_cotizacion');

    DB.insert('propuestas_diseno', {
      id_cotizacion: newQuote.id_cotizacion,
      version: 'v1.0',
      archivo_diseno: 'plano_v1.pdf',
      detalles: detalles,
      descripcion_cambios: detalles,
      costo_adicional: 0,
      fecha_creacion: fecha
    }, 'id_propuesta');

    DB.insert('aprobaciones_cotizaciones', {
      id_cotizacion: newQuote.id_cotizacion,
      supervisor: 'Sin Asignar',
      estado_aprobacion: 'Pendiente',
      resultado: 'Pendiente',
      observaciones: 'Recién ingresada para revisión de costos y viabilidad.',
      fecha_evaluacion: fecha
    }, 'id_aprobacion');

    Toast.success(`Cotización COT-${newQuote.id_cotizacion} guardada en MySQL.`);
    Modal.close();
    Router.refresh();
  },

  openNuevaPropuestaModal(quoteId) {
    const existing = DB.query('propuestas_diseno', p => String(p.id_cotizacion) === String(quoteId));
    const nextVer = `v${existing.length + 1}.0`;

    const bodyHtml = `
      <form id="form-propuesta" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.savePropuesta(${quoteId});">
        <div>
          <label class="form-label">Versión de Diseño *</label>
          <input type="text" id="prop-version" required class="form-control font-mono" value="${nextVer}" />
        </div>

        <div>
          <label class="form-label">Detalles de la Propuesta / Cambios *</label>
          <textarea id="prop-desc" required rows="3" class="form-control text-xs" placeholder="Describe los ajustes técnicos realizados..."></textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="VentasModule.viewCotizacionDetalle(${quoteId})">Regresar</button>
          <button type="submit" class="btn btn-primary">Registrar en BD</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Nueva Propuesta de Diseño para COT-${quoteId}`,
      body: bodyHtml
    });
  },

  async savePropuesta(quoteId) {
    const version = document.getElementById('prop-version').value.trim();
    const desc = document.getElementById('prop-desc').value.trim();

    try {
      if (window.API && window.API.cotizaciones) {
        await API.cotizaciones.addPropuesta(quoteId, {
          version,
          detalles: desc
        });
      }
    } catch (err) {
      console.warn("API propuestas:", err);
    }

    DB.insert('propuestas_diseno', {
      id_cotizacion: quoteId,
      version: version,
      archivo_diseno: `diseno_${version}.pdf`,
      detalles: desc,
      descripcion_cambios: desc,
      costo_adicional: 0,
      fecha_creacion: new Date().toISOString().split('T')[0]
    }, 'id_propuesta');

    Toast.success(`Versión ${version} guardada.`);
    this.viewCotizacionDetalle(quoteId);
  },

  enviarAAprobacion(quoteId) {
    Router.navigate('ventas/aprobaciones');
  },

  // ==========================================
  // 3. Panel de Aprobaciones
  // ==========================================
  renderAprobaciones() {
    const approvals = DB.getAll('aprobaciones_cotizaciones');
    const quotesWithDetails = DB.getAllQuotesWithDetails();

    const items = approvals.map(app => {
      const quote = quotesWithDetails.find(q => String(q.id_cotizacion) === String(app.id_cotizacion));
      return { ...app, quote };
    });

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-blue-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-blue-600">Módulo de Ventas</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Panel de Aprobaciones de Supervisión</h1>
            <p class="text-sm text-slate-500">Evaluación técnica y financiera conectada a la tabla <code>Aprobaciones</code> en MySQL.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${items.map(item => {
            const q = item.quote;
            if (!q) return '';
            const res = item.resultado || item.estado_aprobacion || 'Pendiente';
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
                    <span class="font-mono text-xs font-bold text-blue-700">COT-${q.id_cotizacion}</span>
                    <h3 class="text-base font-bold text-slate-800 mt-0.5">${q.client ? (q.client.nombre || q.client.nombre_comercial) : 'Cliente'}</h3>
                    <span class="text-xs text-slate-500 block">Fecha evaluación: ${item.fecha_evaluacion}</span>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold ${
                    isApproved ? 'bg-emerald-100 text-emerald-800' :
                    isRejected ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }">
                    ${res}
                  </span>
                </div>

                <div class="mt-4 p-3 bg-slate-50 rounded-lg text-xs space-y-1.5 border border-slate-200">
                  <div class="flex justify-between">
                    <span class="text-slate-500">Versiones de diseño:</span>
                    <span class="font-semibold text-slate-700">${q.propuestas ? q.propuestas.length : 0} propuestas</span>
                  </div>
                  <div class="pt-1">
                    <span class="text-slate-500 block">Observaciones del dictamen:</span>
                    <span class="text-slate-700 italic">"${item.observaciones || 'Pendiente de dictamen'}"</span>
                  </div>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button onclick="VentasModule.viewCotizacionDetalle(${q.id_cotizacion})" class="btn btn-secondary btn-sm text-xs">
                    ${Icons.get('eye', 'w-3.5 h-3.5', 14)} Ver Diseños
                  </button>

                  <div class="flex items-center gap-2">
                    ${isPending ? `
                      <button onclick="VentasModule.openDictamenModal(${q.id_cotizacion}, 'Rechazada')" class="btn btn-danger btn-sm text-xs">
                        Rechazar
                      </button>
                      <button onclick="VentasModule.openDictamenModal(${q.id_cotizacion}, 'Aprobada')" class="btn btn-success btn-sm text-xs">
                        Aprobar
                      </button>
                    ` : isApproved ? `
                      <button onclick="VentasModule.generarPedido(${q.id_cotizacion})" class="btn btn-primary btn-sm text-xs">
                        ${Icons.get('shopping-bag', 'w-3.5 h-3.5', 14)} Generar Pedido
                      </button>
                    ` : `
                      <button onclick="VentasModule.openDictamenModal(${q.id_cotizacion}, 'Pendiente')" class="btn btn-secondary btn-sm text-xs">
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

    const bodyHtml = `
      <form id="form-dictamen" class="space-y-4" onsubmit="event.preventDefault(); VentasModule.saveDictamen(${cotizacionId}, '${decision}');">
        <div class="p-3 rounded-lg text-xs ${isApprove ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
          Dictamen para COT-${cotizacionId}: <strong>${decision}</strong>. Se actualizará en la base de datos MySQL.
        </div>

        <div>
          <label class="form-label">Fecha de Evaluación *</label>
          <input type="date" id="dict-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
        </div>

        <div>
          <label class="form-label">Observaciones y Justificación Técnica *</label>
          <textarea id="dict-obs" required rows="3" class="form-control text-xs" placeholder="Ingresa los comentarios técnicos y de costo...">${
            isApprove ? 'Propuesta técnica y financiera viable. Autorizado para iniciar fabricación.' : 'Tiempos o costos incompatibles con requerimiento.'
          }</textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn ${isApprove ? 'btn-success' : 'btn-danger'}">Guardar en MySQL</button>
        </div>
      </form>
    `;

    Modal.open({
      title: `Dictamen de Cotización: ${decision}`,
      body: bodyHtml
    });
  },

  async saveDictamen(cotizacionId, decision) {
    const fecha = document.getElementById('dict-fecha').value;
    const obs = document.getElementById('dict-obs').value.trim();

    try {
      if (window.API && window.API.aprobaciones) {
        await API.aprobaciones.dictaminar({
          id_cotizacion: cotizacionId,
          resultado: decision,
          observaciones: obs,
          fecha_evaluacion: fecha
        });
      }
    } catch (err) {
      console.warn("API aprobaciones:", err);
    }

    // Update local state
    const app = DB.query('aprobaciones_cotizaciones', a => String(a.id_cotizacion) === String(cotizacionId))[0];
    if (app) {
      DB.update('aprobaciones_cotizaciones', 'id_aprobacion', app.id_aprobacion, {
        resultado: decision,
        estado_aprobacion: decision,
        observaciones: obs,
        fecha_evaluacion: fecha
      });
    }

    DB.update('cotizaciones', 'id_cotizacion', cotizacionId, { estado: decision });

    Toast.success(`Dictamen guardado: Cotización ${decision}.`);
    Modal.close();
    Router.refresh();
  },

  async generarPedido(quoteId) {
    try {
      if (window.API && window.API.pedidos) {
        await API.pedidos.createFromQuote(quoteId, {
          fecha_aprobacion: new Date().toISOString().split('T')[0],
          estado: 'En Producción'
        });
      }
    } catch (err) {
      console.warn("API pedidos:", err);
    }

    const quote = DB.getById('cotizaciones', 'id_cotizacion', quoteId);
    if (!quote) return;

    const existing = DB.query('pedidos', o => String(o.id_cotizacion) === String(quoteId))[0];
    if (existing) {
      Toast.info(`El Pedido PED-${existing.id_pedido} ya existe.`);
      Router.navigate('ventas/pedidos');
      return;
    }

    const newOrder = DB.insert('pedidos', {
      id_cotizacion: quote.id_cotizacion,
      id_cliente: quote.id_cliente,
      fecha_aprobacion: new Date().toISOString().split('T')[0],
      fecha_pedido: new Date().toISOString().split('T')[0],
      fecha_compromiso: quote.fecha_vencimiento || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      total: quote.total || 58000,
      estado: 'En Producción',
      notas: `Pedido originado de COT-${quote.id_cotizacion}`
    }, 'id_pedido');

    Toast.success(`¡Pedido PED-${newOrder.id_pedido} generado en MySQL!`);
    Router.navigate('ventas/pedidos');
  },

  // ==========================================
  // 4. Pedidos Originados
  // ==========================================
  renderPedidos() {
    const orders = DB.getAllOrdersWithDetails();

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
                ${orders.map(o => `
                  <tr>
                    <td class="font-mono font-bold text-blue-800">PED-${o.id_pedido}</td>
                    <td class="font-mono text-xs text-slate-600">COT-${o.id_cotizacion}</td>
                    <td>
                      <div class="font-bold text-slate-800">${o.client ? (o.client.nombre || o.client.nombre_comercial) : 'Cliente'}</div>
                    </td>
                    <td class="text-xs text-slate-700">${o.fecha_aprobacion || o.fecha_pedido}</td>
                    <td>
                      <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        o.estado === 'Terminado' ? 'bg-emerald-100 text-emerald-800' :
                        o.estado === 'En Producción' ? 'bg-blue-100 text-blue-800' :
                        o.estado === 'En Espera' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }">
                        ${o.estado}
                      </span>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      ${o.ordenesTrabajo && o.ordenesTrabajo.length > 0 ? `
                        <a href="#produccion/ordenes" class="btn btn-secondary btn-sm" title="Ver OTs asociadas">
                          ${Icons.get('kanban', 'w-3.5 h-3.5 text-emerald-600', 14)} ${o.ordenesTrabajo.length} OT(s)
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

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarClientes() { return this.renderClientes(); },
  abrirModalCliente(idCliente = null) { return this.openClienteModal(idCliente); },
  guardarCliente(idCliente = null) { return this.saveCliente(idCliente); },
  eliminarCliente(idCliente) { return this.deleteCliente(idCliente); },
  conmutarPestanaCliente(pestana) { return this.toggleClienteTab(pestana); },
  cambiarTipoPersona(tipo) { return this.onTipoPersonaChange(tipo); },
  sincronizarBaseDatos() { return this.syncFromDatabase(); },
  renderizarCotizaciones() { return this.renderCotizaciones(); },
  abrirModalCotizacion() { return this.openCotizacionModal(); },
  guardarCotizacion() { return this.saveCotizacion(); },
  abrirModalPropuesta(idCotizacion) { return this.openPropuestaModal(idCotizacion); },
  guardarPropuesta(idCotizacion) { return this.savePropuesta(idCotizacion); },
  renderizarAprobaciones() { return this.renderAprobaciones(); },
  abrirModalDictamen(idCotizacion, decision) { return this.openDictamenModal(idCotizacion, decision); },
  guardarDictamen(idCotizacion, decision) { return this.saveDictamen(idCotizacion, decision); },
  renderizarPedidos() { return this.renderPedidos(); }
};

window.VentasModule = VentasModule;
