/**
 * ERP Aplication - Producción y Logística Module (Verde - 100% MySQL Live)
 * Handles Work Orders (OT), Interactive Kanban Board, and Logistics Supplies tracking.
 */
const ProduccionModule = {
  kanbanCache: [],
  comprasCache: [],

  // ==========================================
  // 1. Órdenes de Trabajo (OT)
  // ==========================================
  async renderOrdenes() {
    const workOrders = await API.ordenes.obtenerTodas();
    const list = Array.isArray(workOrders) ? workOrders : [];
    const esc = (v) => App.escapeHtml(v);

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Órdenes de Trabajo Técnicas (OT)</h1>
            <p class="text-sm text-slate-500">Programación técnica de taller e instrucciones de fabricación conectadas a MySQL.</p>
          </div>
          <div class="flex items-center gap-3">
            <a href="#produccion/kanban" class="btn btn-secondary shadow-sm">
              ${Icons.get('kanban', 'w-4 h-4 text-emerald-600', 16)} Tablero Kanban
            </a>
            <button onclick="ProduccionModule.openNuevaOTModal()" class="btn btn-success shadow-sm">
              ${Icons.get('plus', 'w-4 h-4', 16)} Nueva OT
            </button>
          </div>
        </div>

        <!-- OT Table -->
        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>No. Orden</th>
                  <th>Pedido / Cliente</th>
                  <th>Fecha Emisión</th>
                  <th>Instrucciones Técnicas</th>
                  <th>Estado de Avance</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `
                  <tr>
                    <td colspan="6" class="text-center py-8 text-slate-400">No hay órdenes de trabajo registradas en la base de datos.</td>
                  </tr>
                ` : list.map(ot => {
                  const estado = ot.estado_avance || 'Pendiente';
                  return `
                    <tr>
                      <td class="font-mono font-bold text-emerald-700">OT-${ot.id_orden}</td>
                      <td>
                        <span class="font-mono text-xs font-semibold text-blue-700">PED-${ot.id_pedido}</span>
                        <div class="font-bold text-slate-800 text-xs">${esc(ot.cliente_nombre || 'Cliente')}</div>
                      </td>
                      <td class="text-xs text-slate-700 font-mono">${esc(ot.fecha_emision)}</td>
                      <td>
                        <div class="text-xs text-slate-600 truncate max-w-md" title="${esc(ot.instrucciones || '')}">
                          ${esc(ot.instrucciones || 'Sin instrucciones')}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-0.5">
                          ${Number(ot.total_suministros || 0)} insumo(s) requerido(s)
                        </div>
                      </td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          estado === 'Listo' ? 'bg-emerald-100 text-emerald-800' :
                          estado === 'Control de Calidad' ? 'bg-amber-100 text-amber-800' :
                          estado === 'En Proceso' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
                        }">
                          ${esc(estado)}
                        </span>
                        ${ot.fecha_actualizacion ? `<div class="text-[10px] text-slate-400 font-mono mt-0.5">${esc(ot.fecha_actualizacion)}</div>` : ''}
                      </td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="ProduccionModule.viewOTDetalle(${ot.id_orden})" class="btn btn-secondary btn-sm" title="Ver Detalle Técnico">
                          ${Icons.get('eye', 'w-3.5 h-3.5', 14)} Detalle
                        </button>
                        <button onclick="ProduccionModule.openNuevaOTModal(${ot.id_pedido}, ${ot.id_orden})" class="btn btn-secondary btn-sm ml-1" title="Editar OT">
                          ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
                        </button>
                        <button onclick="ProduccionModule.deleteOT(${ot.id_orden})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Eliminar OT">
                          ${Icons.get('trash-2', 'w-3.5 h-3.5', 14)}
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

  async viewOTDetalle(otId) {
    try {
      const ot = await API.ordenes.obtenerPorId(otId);
      const esc = (v) => App.escapeHtml(v);
      const estado = ot.estado_avance || 'Pendiente';
      const suministros = Array.isArray(ot.suministros) ? ot.suministros : [];

      const bodyHtml = `
        <div class="space-y-6">
          <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <span class="text-xs font-bold text-emerald-800 uppercase tracking-wider">Orden de Trabajo Técnica OT-${ot.id_orden}</span>
              <h4 class="text-base font-bold text-slate-800 mt-1">Pedido PED-${ot.id_pedido} • ${esc(ot.cliente_nombre || 'Cliente')}</h4>
              <div class="text-xs text-slate-600 mt-1">
                Fecha de Emisión: <strong class="font-mono">${esc(ot.fecha_emision)}</strong>
              </div>
            </div>
            <div class="text-right">
              <span class="text-xs text-slate-500 block">Fase de Producción:</span>
              <span class="inline-block px-3 py-1 rounded-full text-xs font-bold ${
                estado === 'Listo' ? 'bg-emerald-200 text-emerald-900' :
                estado === 'Control de Calidad' ? 'bg-amber-200 text-amber-900' :
                estado === 'En Proceso' ? 'bg-blue-200 text-blue-900' : 'bg-slate-200 text-slate-800'
              }">
                ${esc(estado)}
              </span>
              ${ot.fecha_actualizacion ? `<div class="text-[11px] text-slate-500 mt-1 font-mono">Act: ${esc(ot.fecha_actualizacion)}</div>` : ''}
            </div>
          </div>

          <div>
            <h5 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Instrucciones Técnicas y Especificaciones de Fabricación:</h5>
            <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">${esc(ot.instrucciones || '')}</div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <h5 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                Suministros e Insumos Vinculados (Compras_Logistica):
              </h5>
              <button onclick="ProduccionModule.openNuevoSuministroModal(${ot.id_orden})" class="btn btn-secondary btn-sm text-xs">
                ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Insumo
              </button>
            </div>

            <div class="space-y-2">
              ${suministros.length === 0 ? `
                <div class="p-3 text-center border border-dashed border-slate-300 rounded text-xs text-slate-400">
                  No hay compras de insumos asignadas a esta orden.
                </div>
              ` : suministros.map(s => `
                <div class="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs gap-2">
                  <div>
                    <div class="font-bold text-slate-800">${esc(s.descripcion)}</div>
                    <div class="text-slate-400 text-[11px] font-mono">SUM-${s.id_suministro}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded text-[11px] font-bold ${
                      s.estado_entrega === 'Recibido' ? 'bg-emerald-100 text-emerald-800' :
                      s.estado_entrega === 'En Tránsito' ? 'bg-blue-100 text-blue-800' :
                      s.estado_entrega === 'Retrasado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }">
                      ${esc(s.estado_entrega)}
                    </span>
                    ${s.estado_entrega !== 'Recibido' ? `
                      <button onclick="ProduccionModule.marcarInsumoRecibido(${s.id_suministro}, ${ot.id_orden})" class="btn btn-secondary btn-sm text-[11px] py-1" title="Marcar Recibido">
                        Recibir
                      </button>
                    ` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-between items-center">
            <div class="flex items-center gap-2">
              <span class="text-xs text-slate-500">Cambiar fase:</span>
              <select onchange="ProduccionModule.actualizarEstadoOT(${ot.id_orden}, this.value)" class="form-select text-xs w-auto">
                <option value="Pendiente" ${estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                <option value="En Proceso" ${estado === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
                <option value="Control de Calidad" ${estado === 'Control de Calidad' ? 'selected' : ''}>Control de Calidad</option>
                <option value="Listo" ${estado === 'Listo' ? 'selected' : ''}>Listo</option>
              </select>
            </div>
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cerrar</button>
          </div>
        </div>
      `;

      Modal.open({
        title: `Ficha Técnica: Orden de Trabajo OT-${ot.id_orden}`,
        body: bodyHtml,
        size: 'lg'
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async openNuevaOTModal(pedidoId = null, otId = null) {
    try {
      const [orders, existingOT] = await Promise.all([
        API.pedidos.obtenerTodos(),
        otId ? API.ordenes.obtenerPorId(otId) : Promise.resolve(null)
      ]);

      const orderList = Array.isArray(orders) ? orders : [];
      if (orderList.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Primero formaliza un pedido antes de emitir una Orden de Trabajo.');
        return;
      }

      const isEdit = !!existingOT;
      const esc = (v) => App.escapeHtml(v);
      const estadoActual = existingOT ? (existingOT.estado_avance || 'Pendiente') : 'Pendiente';

      const bodyHtml = `
        <form id="form-ot" class="space-y-4" onsubmit="event.preventDefault(); ProduccionModule.saveOT(${otId || 'null'});">
          <div>
            <label class="form-label">Pedido Comercial Asociado *</label>
            <select id="ot-pedido" required class="form-select">
              ${orderList.map(o => {
                const isSelected = (pedidoId && String(o.id_pedido) === String(pedidoId)) || (existingOT && String(existingOT.id_pedido) === String(o.id_pedido));
                return `<option value="${o.id_pedido}" ${isSelected ? 'selected' : ''}>PED-${o.id_pedido} - ${esc(o.cliente_nombre || 'Cliente')} (${esc(o.estado)})</option>`;
              }).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Fecha de Emisión *</label>
              <input type="date" id="ot-emision" required class="form-control" value="${existingOT ? esc(existingOT.fecha_emision) : new Date().toISOString().split('T')[0]}" />
            </div>
            <div>
              <label class="form-label">Estado de Avance (Produccion)</label>
              <select id="ot-estado" class="form-select">
                <option value="Pendiente" ${estadoActual === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                <option value="En Proceso" ${estadoActual === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
                <option value="Control de Calidad" ${estadoActual === 'Control de Calidad' ? 'selected' : ''}>Control de Calidad</option>
                <option value="Listo" ${estadoActual === 'Listo' ? 'selected' : ''}>Listo</option>
              </select>
            </div>
          </div>

          <div>
            <label class="form-label">Instrucciones Técnicas de Taller *</label>
            <textarea id="ot-instrucciones" required rows="4" class="form-control font-mono text-xs" placeholder="Detalla cortes, tolerancias, materiales, soldadura, acabados o especificaciones CNC...">${existingOT ? esc(existingOT.instrucciones || '') : ''}</textarea>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-ot" class="btn btn-success">${isEdit ? 'Actualizar OT' : 'Emitir Orden de Trabajo'}</button>
          </div>
        </form>
      `;

      Modal.open({
        title: isEdit ? `Editar Orden OT-${existingOT.id_orden}` : 'Emitir Nueva Orden de Trabajo (OT)',
        body: bodyHtml,
        size: 'lg'
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async saveOT(otId) {
    const pedidoId = parseInt(document.getElementById('ot-pedido')?.value || '0', 10);
    const emision = document.getElementById('ot-emision')?.value || '';
    const estado = document.getElementById('ot-estado')?.value || 'Pendiente';
    const instrucciones = (document.getElementById('ot-instrucciones')?.value || '').trim();

    if (!pedidoId || !emision || !instrucciones) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Selecciona el pedido, fecha de emisión e instrucciones técnicas.');
      return;
    }

    const btn = document.getElementById('btn-save-ot');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      if (otId) {
        await API.ordenes.actualizar(otId, {
          id_pedido: pedidoId,
          fecha_emision: emision,
          instrucciones,
          estado_avance: estado
        });
        Toast.success(`Orden OT-${otId} actualizada en MySQL.`);
      } else {
        const res = await API.ordenes.crear({
          id_pedido: pedidoId,
          fecha_emision: emision,
          instrucciones,
          estado_avance: estado
        });
        Toast.success(`Orden de Trabajo OT-${res.id_orden} emitida en MySQL.`);
      }
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = otId ? 'Actualizar OT' : 'Emitir Orden de Trabajo'; }
    }
  },

  async actualizarEstadoOT(otId, nuevoEstado) {
    try {
      await API.produccion.actualizarFase(otId, nuevoEstado);
      Toast.success(`Orden OT-${otId} movida a fase "${nuevoEstado}" en MySQL.`);
      await this.viewOTDetalle(otId);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async deleteOT(otId) {
    if (!confirm(`¿Eliminar la Orden de Trabajo OT-${otId} y sus registros de producción/logística asociados en MySQL?`)) {
      return;
    }

    try {
      await API.ordenes.eliminar(otId);
      Toast.info(`Orden OT-${otId} eliminada de MySQL.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // 2. Tablero Kanban de Producción
  // ==========================================
  async renderKanban() {
    const workOrders = await API.produccion.obtenerKanban();
    this.kanbanCache = Array.isArray(workOrders) ? workOrders : [];
    const esc = (v) => App.escapeHtml(v);

    const columns = [
      { key: 'Pendiente', label: 'Pendiente', color: 'slate' },
      { key: 'En Proceso', label: 'En Proceso / Fabricación', color: 'blue' },
      { key: 'Control de Calidad', label: 'Control de Calidad', color: 'amber' },
      { key: 'Listo', label: 'Listo / Terminado', color: 'emerald' }
    ];

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Tablero Kanban de Estado de Avance</h1>
            <p class="text-sm text-slate-500">Arrastra o avanza tarjetas entre fases operativas para actualizar MySQL en tiempo real.</p>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="ProduccionModule.openNuevaOTModal()" class="btn btn-success shadow-sm">
              ${Icons.get('plus', 'w-4 h-4', 16)} Nueva OT
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          ${columns.map(col => {
            const colCards = this.kanbanCache.filter(ot => (ot.estado_avance || 'Pendiente') === col.key);

            return `
              <div class="kanban-col" id="kanban-col-${col.key.replace(/\s+/g, '')}"
                   ondragover="ProduccionModule.onDragOver(event)"
                   ondragleave="ProduccionModule.onDragLeave(event)"
                   ondrop="ProduccionModule.onDrop(event, '${col.key}')">

                <div class="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full ${
                      col.color === 'emerald' ? 'bg-emerald-500' :
                      col.color === 'blue' ? 'bg-blue-500' :
                      col.color === 'amber' ? 'bg-amber-500' : 'bg-slate-400'
                    }"></span>
                    <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">${col.label}</h3>
                  </div>
                  <span class="w-6 h-6 rounded-full bg-white text-slate-700 font-bold text-xs flex items-center justify-center shadow-sm">
                    ${colCards.length}
                  </span>
                </div>

                <div class="space-y-3 pt-1">
                  ${colCards.length === 0 ? `
                    <div class="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg">
                      Sin órdenes en esta fase
                    </div>
                  ` : colCards.map(ot => `
                    <div class="kanban-card group" draggable="true"
                         id="kanban-card-${ot.id_orden}"
                         ondragstart="ProduccionModule.onDragStart(event, ${ot.id_orden})">

                      <div class="flex items-center justify-between">
                        <span class="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          OT-${ot.id_orden}
                        </span>
                        <span class="font-mono text-[11px] text-blue-600">PED-${ot.id_pedido}</span>
                      </div>

                      <div class="font-bold text-xs text-slate-800 mt-2">${esc(ot.cliente_nombre || 'Cliente')}</div>
                      <p class="text-[11px] text-slate-600 mt-1 line-clamp-2">${esc(ot.instrucciones || '')}</p>

                      <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span class="flex items-center gap-1 font-mono">
                          ${Icons.get('clock', 'w-3 h-3 text-slate-400', 12)}
                          ${esc(ot.fecha_emision || '')}
                        </span>
                        <span class="font-mono text-[10px] text-slate-400 truncate max-w-[120px]">${esc(ot.fecha_actualizacion || '')}</span>
                      </div>

                      <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <button onclick="ProduccionModule.viewOTDetalle(${ot.id_orden})" class="text-[11px] text-blue-600 font-semibold hover:underline">
                          Ver detalles
                        </button>
                        <div class="flex items-center gap-1">
                          ${col.key !== 'Pendiente' ? `
                            <button onclick="ProduccionModule.moverOT(${ot.id_orden}, 'prev')" class="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600" title="Mover a fase previa">
                              ←
                            </button>
                          ` : ''}
                          ${col.key !== 'Listo' ? `
                            <button onclick="ProduccionModule.moverOT(${ot.id_orden}, 'next')" class="p-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold" title="Avanzar de fase">
                              →
                            </button>
                          ` : ''}
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  onDragStart(event, otId) {
    event.dataTransfer.setData('text/plain', otId);
    event.currentTarget.classList.add('dragging');
  },

  onDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
  },

  onDragLeave(event) {
    event.currentTarget.classList.remove('drag-over');
  },

  async onDrop(event, targetState) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    const otId = event.dataTransfer.getData('text/plain');
    if (!otId) return;

    try {
      await API.produccion.actualizarFase(otId, targetState);
      Toast.success(`Orden OT-${otId} guardada en MySQL en fase "${targetState}".`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async moverOT(otId, direction) {
    const states = ['Pendiente', 'En Proceso', 'Control de Calidad', 'Listo'];
    const ot = this.kanbanCache.find(item => String(item.id_orden) === String(otId));
    if (!ot) return;

    const currentIndex = states.indexOf(ot.estado_avance || 'Pendiente');
    const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (targetIndex >= 0 && targetIndex < states.length) {
      const nextState = states[targetIndex];
      try {
        await API.produccion.actualizarFase(otId, nextState);
        Toast.success(`OT-${otId} actualizada en MySQL a "${nextState}".`);
        Router.refresh();
      } catch (err) {
        GestorErrores.procesarErrorApi(err);
      }
    }
  },

  // ==========================================
  // 3. Compras y Logística (Suministros)
  // ==========================================
  async renderCompras() {
    const compras = await API.compras.obtenerTodos();
    this.comprasCache = Array.isArray(compras) ? compras : [];
    const esc = (v) => App.escapeHtml(v);
    const estadosEntrega = ['Pendiente', 'En Tránsito', 'Retrasado', 'Recibido'];

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Compras y Logística de Insumos</h1>
            <p class="text-sm text-slate-500">Monitoreo de suministros registrados en <code>Compras_Logistica</code> por Orden de Trabajo.</p>
          </div>
          <button onclick="ProduccionModule.openNuevoSuministroModal()" class="btn btn-success shadow-sm">
            ${Icons.get('plus', 'w-4 h-4', 16)} Registrar Requisición
          </button>
        </div>

        <div class="erp-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Descripción del Insumo</th>
                  <th>Orden de Trabajo / Cliente</th>
                  <th>Estado de Entrega</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${this.comprasCache.length === 0 ? `
                  <tr>
                    <td colspan="5" class="text-center py-8 text-slate-400">No hay requisiciones de insumos registradas en la base de datos.</td>
                  </tr>
                ` : this.comprasCache.map(c => `
                  <tr>
                    <td class="font-mono font-bold text-slate-700">SUM-${c.id_suministro}</td>
                    <td>
                      <div class="font-bold text-slate-800 text-xs">${esc(c.descripcion)}</div>
                    </td>
                    <td>
                      <span class="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        OT-${c.id_orden}
                      </span>
                      <span class="font-mono text-[11px] text-blue-700 ml-1">PED-${c.id_pedido}</span>
                      <div class="text-[11px] text-slate-500 mt-0.5">${esc(c.cliente_nombre || '')}</div>
                    </td>
                    <td>
                      <select onchange="ProduccionModule.cambiarEstadoSuministro(${c.id_suministro}, this.value)"
                        class="form-select text-xs font-bold w-auto py-1 ${
                          c.estado_entrega === 'Recibido' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                          c.estado_entrega === 'En Tránsito' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                          c.estado_entrega === 'Retrasado' ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }">
                        ${estadosEntrega.map(est => `<option value="${est}" ${c.estado_entrega === est ? 'selected' : ''}>${est}</option>`).join('')}
                      </select>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      ${c.estado_entrega !== 'Recibido' ? `
                        <button onclick="ProduccionModule.marcarInsumoRecibido(${c.id_suministro})" class="btn btn-success btn-sm text-xs">
                          ${Icons.get('check', 'w-3.5 h-3.5', 14)} Recibir
                        </button>
                      ` : `
                        <span class="text-xs text-emerald-600 font-semibold mr-2">Recibido</span>
                      `}
                      <button onclick="ProduccionModule.eliminarSuministro(${c.id_suministro})" class="btn btn-secondary btn-sm p-1.5 text-slate-600 hover:text-red-600 ml-1" title="Eliminar Insumo">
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

  async openNuevoSuministroModal(otIdDefault = null) {
    try {
      const ots = await API.ordenes.obtenerTodas();
      const otList = Array.isArray(ots) ? ots : [];
      if (otList.length === 0) {
        GestorErrores.notificarErrorFuncional('USR-VAL-002', 'Primero crea una Orden de Trabajo antes de registrar suministros.');
        return;
      }

      const esc = (v) => App.escapeHtml(v);
      const bodyHtml = `
        <form id="form-suministro" class="space-y-4" onsubmit="event.preventDefault(); ProduccionModule.saveSuministro();">
          <div>
            <label class="form-label">Orden de Trabajo Destino *</label>
            <select id="sum-ot" required class="form-select">
              ${otList.map(ot => `
                <option value="${ot.id_orden}" ${otIdDefault && String(ot.id_orden) === String(otIdDefault) ? 'selected' : ''}>
                  OT-${ot.id_orden} (${esc(ot.estado_avance || 'Pendiente')}) - ${esc(ot.cliente_nombre || '')}
                </option>
              `).join('')}
            </select>
          </div>

          <div>
            <label class="form-label">Descripción del Insumo / Material *</label>
            <textarea id="sum-desc" required rows="3" class="form-control text-xs" placeholder="Ej. Tubo estructural PTR 2x2 Calibre 14 - 45 Pzas"></textarea>
          </div>

          <div>
            <label class="form-label">Estado de Entrega</label>
            <select id="sum-estado" class="form-select">
              <option value="Pendiente">Pendiente</option>
              <option value="En Tránsito">En Tránsito</option>
              <option value="Retrasado">Retrasado</option>
              <option value="Recibido">Recibido</option>
            </select>
          </div>

          <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
            <button type="submit" id="btn-save-sum" class="btn btn-success">Registrar Suministro</button>
          </div>
        </form>
      `;

      Modal.open({
        title: 'Registrar Requisición de Insumo / Material',
        body: bodyHtml
      });
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async saveSuministro() {
    const otId = parseInt(document.getElementById('sum-ot')?.value || '0', 10);
    const desc = (document.getElementById('sum-desc')?.value || '').trim();
    const estadoEntrega = document.getElementById('sum-estado')?.value || 'Pendiente';

    if (!otId || !desc) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor selecciona la orden de trabajo y describe el insumo.');
      return;
    }

    const btn = document.getElementById('btn-save-sum');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    try {
      await API.compras.crear({
        id_orden: otId,
        descripcion: desc,
        estado_entrega: estadoEntrega
      });
      Toast.success('Insumo registrado en MySQL.');
      Modal.close();
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Registrar Suministro'; }
    }
  },

  async cambiarEstadoSuministro(idSuministro, nuevoEstado) {
    try {
      await API.compras.actualizarEstado(idSuministro, nuevoEstado);
      Toast.success(`Suministro SUM-${idSuministro} actualizado a "${nuevoEstado}".`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
      Router.refresh();
    }
  },

  async marcarInsumoRecibido(compraId, otIdCallback = null) {
    try {
      await API.compras.actualizarEstado(compraId, 'Recibido');
      Toast.success(`Suministro SUM-${compraId} marcado como Recibido en MySQL.`);
      if (otIdCallback) {
        await this.viewOTDetalle(otIdCallback);
      }
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  async eliminarSuministro(idSuministro) {
    if (!confirm(`¿Eliminar el suministro SUM-${idSuministro} de la base de datos MySQL?`)) {
      return;
    }

    try {
      await API.compras.eliminar(idSuministro);
      Toast.info(`Suministro SUM-${idSuministro} eliminado.`);
      Router.refresh();
    } catch (err) {
      GestorErrores.procesarErrorApi(err);
    }
  },

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  renderizarOrdenes() { return this.renderOrdenes(); },
  abrirModalOT(idPedido = null, idOT = null) { return this.openNuevaOTModal(idPedido, idOT); },
  guardarOT(idOT) { return this.saveOT(idOT); },
  actualizarEstadoOrden(idOT, nuevoEstado) { return this.actualizarEstadoOT(idOT, nuevoEstado); },
  renderizarKanban() { return this.renderKanban(); },
  renderizarCompras() { return this.renderCompras(); },
  abrirModalSuministro(idOT = null) { return this.openNuevoSuministroModal(idOT); },
  guardarSuministro() { return this.saveSuministro(); },
  marcarSuministroRecibido(idCompra, idOT = null) { return this.marcarInsumoRecibido(idCompra, idOT); }
};

window.ProduccionModule = ProduccionModule;
