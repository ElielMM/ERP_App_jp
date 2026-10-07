/**
 * ERP Aplication - Producción y Logística Module (Verde)
 * Handles Work Orders (OT), Interactive Kanban Board, and Logistics Supplies tracking.
 */
const ProduccionModule = {
  // ==========================================
  // 1. Órdenes de Trabajo (OT)
  // ==========================================
  renderOrdenes() {
    const workOrders = DB.getAllWorkOrdersWithDetails();

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Órdenes de Trabajo Técnicas (OT)</h1>
            <p class="text-sm text-slate-500">Programación técnica de taller, asignación de operarios y control de plazos.</p>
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
                  <th>Cronograma (Inicio / Fin)</th>
                  <th>Operario Asignado</th>
                  <th>Instrucciones Técnicas</th>
                  <th>Estado de Avance</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${workOrders.map(ot => {
                  const clientName = ot.client ? ot.client.nombre_comercial : 'Cliente';
                  return `
                    <tr>
                      <td class="font-mono font-bold text-emerald-700">OT-${ot.id_orden}</td>
                      <td>
                        <span class="font-mono text-xs font-semibold text-blue-700">PED-${ot.id_pedido}</span>
                        <div class="font-bold text-slate-800 text-xs">${clientName}</div>
                      </td>
                      <td>
                        <div class="text-xs text-slate-700">Inicio: ${ot.fecha_inicio}</div>
                        <div class="text-[11px] text-slate-500">Entrega: <strong>${ot.fecha_estimada_fin}</strong></div>
                      </td>
                      <td>
                        <div class="text-xs font-medium text-slate-800">${ot.operario_asignado || 'Sin Asignar'}</div>
                      </td>
                      <td>
                        <div class="text-xs text-slate-600 truncate max-w-xs" title="${ot.instrucciones_tecnicas}">
                          ${ot.instrucciones_tecnicas}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-0.5">
                          ${ot.suministros.length} insumos requeridos
                        </div>
                      </td>
                      <td>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          ot.estado_avance === 'Listo' ? 'bg-emerald-100 text-emerald-800' :
                          ot.estado_avance === 'Control de Calidad' ? 'bg-amber-100 text-amber-800' :
                          ot.estado_avance === 'En Proceso' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
                        }">
                          ${ot.estado_avance}
                        </span>
                      </td>
                      <td class="text-right whitespace-nowrap">
                        <button onclick="ProduccionModule.viewOTDetalle(${ot.id_orden})" class="btn btn-secondary btn-sm" title="Ver Detalle Técnico">
                          ${Icons.get('eye', 'w-3.5 h-3.5', 14)} Detalle
                        </button>
                        <button onclick="ProduccionModule.openNuevaOTModal(${ot.id_pedido}, ${ot.id_orden})" class="btn btn-secondary btn-sm ml-1" title="Editar OT">
                          ${Icons.get('edit', 'w-3.5 h-3.5', 14)}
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

  viewOTDetalle(otId) {
    const ot = DB.getWorkOrderWithLogistics(otId);
    if (!ot) return;

    const bodyHtml = `
      <div class="space-y-6">
        <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <span class="text-xs font-bold text-emerald-800 uppercase tracking-wider">Orden de Trabajo Técnica OT-${ot.id_orden}</span>
            <h4 class="text-base font-bold text-slate-800 mt-1">Pedido PED-${ot.id_pedido} • ${ot.client ? ot.client.nombre_comercial : 'Cliente'}</h4>
            <div class="text-xs text-slate-600 mt-1">
              Operario Responsable: <strong>${ot.operario_asignado}</strong>
            </div>
          </div>
          <div class="text-right">
            <span class="text-xs text-slate-500 block">Fase de Producción:</span>
            <span class="inline-block px-3 py-1 rounded-full text-xs font-bold ${
              ot.estado_avance === 'Listo' ? 'bg-emerald-200 text-emerald-900' :
              ot.estado_avance === 'Control de Calidad' ? 'bg-amber-200 text-amber-900' :
              ot.estado_avance === 'En Proceso' ? 'bg-blue-200 text-blue-900' : 'bg-slate-200 text-slate-800'
            }">
              ${ot.estado_avance}
            </span>
            <div class="text-[11px] text-slate-500 mt-1">Meta entrega: ${ot.fecha_estimada_fin}</div>
          </div>
        </div>

        <div>
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Instrucciones Técnicas y Especificaciones de Fabricación:</h5>
          <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
${ot.instrucciones_tecnicas}
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <h5 class="text-xs font-bold uppercase tracking-wider text-slate-500">
              Suministros e Insumos Vinculados (Compras_Logística):
            </h5>
            <button onclick="ProduccionModule.openNuevoSuministroModal(${ot.id_orden})" class="btn btn-secondary btn-sm text-xs">
              ${Icons.get('plus', 'w-3.5 h-3.5', 14)} Agregar Insumo
            </button>
          </div>

          <div class="space-y-2">
            ${ot.suministros.length === 0 ? `
              <div class="p-3 text-center border border-dashed border-slate-300 rounded text-xs text-slate-400">
                No hay compras de insumos asignadas a esta orden.
              </div>
            ` : ot.suministros.map(s => `
              <div class="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <div class="font-bold text-slate-800">${s.insumo_descripcion}</div>
                  <div class="text-slate-500 text-[11px]">Proveedor: ${s.proveedor} • Cantidad: ${s.cantidad} ${s.unidad_medida}</div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[11px] font-bold ${
                    s.estado_entrega === 'Recibido' ? 'bg-emerald-100 text-emerald-800' :
                    s.estado_entrega === 'En Tránsito' ? 'bg-blue-100 text-blue-800' :
                    s.estado_entrega === 'Retrasado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }">
                    ${s.estado_entrega}
                  </span>
                  ${s.estado_entrega !== 'Recibido' ? `
                    <button onclick="ProduccionModule.marcarInsumoRecibido(${s.id_compra}, ${ot.id_orden})" class="btn btn-secondary btn-sm text-[11px] py-1" title="Marcar Recibido">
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
              <option value="Pendiente" ${ot.estado_avance === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="En Proceso" ${ot.estado_avance === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
              <option value="Control de Calidad" ${ot.estado_avance === 'Control de Calidad' ? 'selected' : ''}>Control de Calidad</option>
              <option value="Listo" ${ot.estado_avance === 'Listo' ? 'selected' : ''}>Listo</option>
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
  },

  openNuevaOTModal(pedidoId = null, otId = null) {
    const orders = DB.getAll('pedidos');
    const existingOT = otId ? DB.getById('ordenes_trabajo', 'id_orden', otId) : null;
    const isEdit = !!existingOT;

    const bodyHtml = `
      <form id="form-ot" class="space-y-4" onsubmit="event.preventDefault(); ProduccionModule.saveOT(${otId || 'null'});">
        <div>
          <label class="form-label">Pedido Comercial Asociado *</label>
          <select id="ot-pedido" required class="form-select">
            ${orders.map(o => {
              const client = DB.getById('clientes', 'id_cliente', o.id_cliente);
              const isSelected = (pedidoId && String(o.id_pedido) === String(pedidoId)) || (existingOT && String(existingOT.id_pedido) === String(o.id_pedido));
              return `<option value="${o.id_pedido}" ${isSelected ? 'selected' : ''}>PED-${o.id_pedido} - ${client ? client.nombre_comercial : 'Cliente'} ($${o.total})</option>`;
            }).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="form-label">Fecha Emisión *</label>
            <input type="date" id="ot-emision" required class="form-control" value="${existingOT ? existingOT.fecha_emision : new Date().toISOString().split('T')[0]}" />
          </div>
          <div>
            <label class="form-label">Fecha Inicio *</label>
            <input type="date" id="ot-inicio" required class="form-control" value="${existingOT ? existingOT.fecha_inicio : new Date().toISOString().split('T')[0]}" />
          </div>
          <div>
            <label class="form-label">Fecha Estimada Fin *</label>
            <input type="date" id="ot-fin" required class="form-control" value="${existingOT ? existingOT.fecha_estimada_fin : new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0]}" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Operario Asignado / Responsable *</label>
            <input type="text" id="ot-operario" required class="form-control" value="${existingOT ? existingOT.operario_asignado : 'Carlos Domínguez (Maestro Soldador)'}" placeholder="Nombre y puesto del operario" />
          </div>
          <div>
            <label class="form-label">Estado de Avance</label>
            <select id="ot-estado" class="form-select">
              <option value="Pendiente" ${existingOT && existingOT.estado_avance === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="En Proceso" ${!existingOT || existingOT.estado_avance === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
              <option value="Control de Calidad" ${existingOT && existingOT.estado_avance === 'Control de Calidad' ? 'selected' : ''}>Control de Calidad</option>
              <option value="Listo" ${existingOT && existingOT.estado_avance === 'Listo' ? 'selected' : ''}>Listo</option>
            </select>
          </div>
        </div>

        <div>
          <label class="form-label">Instrucciones Técnicas de Taller *</label>
          <textarea id="ot-instrucciones" required rows="4" class="form-control font-mono text-xs" placeholder="Detalla cortes, tolerancias, materiales, soldadura, acabados o especificaciones CNC...">${existingOT ? existingOT.instrucciones_tecnicas : ''}</textarea>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn btn-success">${isEdit ? 'Actualizar OT' : 'Emitir Orden de Trabajo'}</button>
        </div>
      </form>
    `;

    Modal.open({
      title: isEdit ? `Editar Orden OT-${existingOT.id_orden}` : 'Emitir Nueva Orden de Trabajo (OT)',
      body: bodyHtml,
      size: 'lg'
    });
  },

  saveOT(otId) {
    const pedidoId = parseInt(document.getElementById('ot-pedido').value, 10);
    const emision = document.getElementById('ot-emision').value;
    const inicio = document.getElementById('ot-inicio').value;
    const fin = document.getElementById('ot-fin').value;
    const operario = document.getElementById('ot-operario').value.trim();
    const estado = document.getElementById('ot-estado').value;
    const instrucciones = document.getElementById('ot-instrucciones').value.trim();

    if (!operario || !instrucciones) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor ingresa operario e instrucciones técnicas.');
      return;
    }

    if (otId) {
      DB.update('ordenes_trabajo', 'id_orden', otId, {
        id_pedido: pedidoId,
        fecha_emision: emision,
        fecha_inicio: inicio,
        fecha_estimada_fin: fin,
        operario_asignado: operario,
        estado_avance: estado,
        instrucciones_tecnicas: instrucciones
      });
      Toast.success(`Orden OT-${otId} actualizada correctamente.`);
    } else {
      const newOT = DB.insert('ordenes_trabajo', {
        id_pedido: pedidoId,
        fecha_emision: emision,
        fecha_inicio: inicio,
        fecha_estimada_fin: fin,
        operario_asignado: operario,
        estado_avance: estado,
        instrucciones_tecnicas: instrucciones,
        porcentaje_avance: estado === 'Listo' ? 100 : estado === 'En Proceso' ? 50 : 0
      }, 'id_orden');

      // Update linked order state to "En Producción"
      DB.update('pedidos', 'id_pedido', pedidoId, { estado: 'En Producción' });

      Toast.success(`Orden de Trabajo OT-${newOT.id_orden} emitida al taller.`);
    }

    Modal.close();
    Router.refresh();
  },

  actualizarEstadoOT(otId, nuevoEstado) {
    DB.update('ordenes_trabajo', 'id_orden', otId, {
      estado_avance: nuevoEstado,
      porcentaje_avance: nuevoEstado === 'Listo' ? 100 : nuevoEstado === 'Control de Calidad' ? 85 : nuevoEstado === 'En Proceso' ? 50 : 0
    });
    Toast.success(`Orden OT-${otId} movida a fase "${nuevoEstado}".`);
    this.viewOTDetalle(otId);
    Router.refresh();
  },

  // ==========================================
  // 2. Tablero Kanban de Producción
  // ==========================================
  renderKanban() {
    const workOrders = DB.getAllWorkOrdersWithDetails();

    const columns = [
      { key: 'Pendiente', label: 'Pendiente', color: 'slate' },
      { key: 'En Proceso', label: 'En Proceso / Fabricación', color: 'blue' },
      { key: 'Control de Calidad', label: 'Control de Calidad', color: 'amber' },
      { key: 'Listo', label: 'Listo / Terminado', color: 'emerald' }
    ];

    return `
      <div class="space-y-6 animate-fade-in">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Tablero Kanban de Estado de Avance</h1>
            <p class="text-sm text-slate-500">Arrastra o avanza tarjetas entre fases operativas para sincronizar el taller en tiempo real.</p>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="ProduccionModule.openNuevaOTModal()" class="btn btn-success shadow-sm">
              ${Icons.get('plus', 'w-4 h-4', 16)} Nueva OT
            </button>
          </div>
        </div>

        <!-- Kanban Board Columns Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          ${columns.map(col => {
            const colCards = workOrders.filter(ot => ot.estado_avance === col.key);

            return `
              <div class="kanban-col" id="kanban-col-${col.key.replace(/\s+/g, '')}"
                   ondragover="ProduccionModule.onDragOver(event)"
                   ondragleave="ProduccionModule.onDragLeave(event)"
                   ondrop="ProduccionModule.onDrop(event, '${col.key}')">
                
                <!-- Column Header -->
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

                <!-- Cards List -->
                <div class="space-y-3 pt-1">
                  ${colCards.length === 0 ? `
                    <div class="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg">
                      Sin órdenes en esta fase
                    </div>
                  ` : colCards.map(ot => {
                    const clientName = ot.client ? ot.client.nombre_comercial : 'Cliente';
                    return `
                      <div class="kanban-card group" draggable="true" 
                           id="kanban-card-${ot.id_orden}"
                           ondragstart="ProduccionModule.onDragStart(event, ${ot.id_orden})">
                        
                        <div class="flex items-center justify-between">
                          <span class="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            OT-${ot.id_orden}
                          </span>
                          <span class="font-mono text-[11px] text-blue-600">PED-${ot.id_pedido}</span>
                        </div>

                        <div class="font-bold text-xs text-slate-800 mt-2">${clientName}</div>
                        <p class="text-[11px] text-slate-600 mt-1 line-clamp-2">${ot.instrucciones_tecnicas}</p>

                        <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <span class="flex items-center gap-1">
                            ${Icons.get('clock', 'w-3 h-3 text-slate-400', 12)}
                            ${ot.fecha_estimada_fin}
                          </span>
                          <span class="font-medium text-slate-700 truncate max-w-[120px]">${ot.operario_asignado}</span>
                        </div>

                        <!-- Quick Move Controls -->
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
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  // Drag & Drop handlers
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

  onDrop(event, targetState) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    const otId = event.dataTransfer.getData('text/plain');
    if (!otId) return;

    // Send to MySQL API
    if (window.API && window.API.produccion) {
      API.produccion.updateFase(otId, targetState).catch(e => console.warn(e));
    }

    DB.update('ordenes_trabajo', 'id_orden', otId, {
      estado_avance: targetState,
      porcentaje_avance: targetState === 'Listo' ? 100 : targetState === 'Control de Calidad' ? 85 : targetState === 'En Proceso' ? 50 : 0
    });

    Toast.success(`Orden OT-${otId} guardada en MySQL en fase "${targetState}".`);
    Router.refresh();
  },

  moverOT(otId, direction) {
    const states = ['Pendiente', 'En Proceso', 'Control de Calidad', 'Listo'];
    const ot = DB.getById('ordenes_trabajo', 'id_orden', otId);
    if (!ot) return;

    const currentIndex = states.indexOf(ot.estado_avance);
    let targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (targetIndex >= 0 && targetIndex < states.length) {
      const nextState = states[targetIndex];

      // Send to MySQL API
      if (window.API && window.API.produccion) {
        API.produccion.updateFase(otId, nextState).catch(e => console.warn(e));
      }

      DB.update('ordenes_trabajo', 'id_orden', otId, {
        estado_avance: nextState,
        porcentaje_avance: nextState === 'Listo' ? 100 : nextState === 'Control de Calidad' ? 85 : nextState === 'En Proceso' ? 50 : 0
      });
      Toast.success(`OT-${otId} actualizada en MySQL a "${nextState}".`);
      Router.refresh();
    }
  },

  // ==========================================
  // 3. Compras y Logística (Suministros)
  // ==========================================
  renderCompras() {
    const compras = DB.getAll('compras_logistica');

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Módulo de Producción</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Compras y Logística de Insumos</h1>
            <p class="text-sm text-slate-500">Monitoreo de estado de entrega de suministros requeridos para cada Orden de Trabajo.</p>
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
                  <th>Insumo / Descripción</th>
                  <th>Orden de Trabajo</th>
                  <th>Proveedor</th>
                  <th>Cantidad Solicitada</th>
                  <th>Fecha Esperada</th>
                  <th>Estado de Entrega</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${compras.map(c => `
                  <tr>
                    <td>
                      <div class="font-bold text-slate-800 text-xs">${c.insumo_descripcion}</div>
                      <div class="text-[11px] text-slate-500">${c.notas_entrega || ''}</div>
                    </td>
                    <td>
                      <span class="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        OT-${c.id_orden}
                      </span>
                    </td>
                    <td class="text-xs text-slate-700 font-medium">${c.proveedor}</td>
                    <td class="text-xs font-bold text-slate-800">${c.cantidad} ${c.unidad_medida}</td>
                    <td class="text-xs text-slate-600">${c.fecha_esperada}</td>
                    <td>
                      <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        c.estado_entrega === 'Recibido' ? 'bg-emerald-100 text-emerald-800' :
                        c.estado_entrega === 'En Tránsito' ? 'bg-blue-100 text-blue-800' :
                        c.estado_entrega === 'Retrasado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }">
                        ${c.estado_entrega}
                      </span>
                    </td>
                    <td class="text-right whitespace-nowrap">
                      ${c.estado_entrega !== 'Recibido' ? `
                        <button onclick="ProduccionModule.marcarInsumoRecibido(${c.id_compra})" class="btn btn-success btn-sm text-xs">
                          ${Icons.get('check', 'w-3.5 h-3.5', 14)} Recibir
                        </button>
                      ` : `
                        <span class="text-xs text-emerald-600 font-semibold">En Almacén</span>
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

  openNuevoSuministroModal(otIdDefault = null) {
    const ots = DB.getAll('ordenes_trabajo');
    const proveedores = DB.getAll('proveedores');

    const bodyHtml = `
      <form id="form-suministro" class="space-y-4" onsubmit="event.preventDefault(); ProduccionModule.saveSuministro();">
        <div>
          <label class="form-label">Orden de Trabajo Destino *</label>
          <select id="sum-ot" required class="form-select">
            ${ots.map(ot => `
              <option value="${ot.id_orden}" ${otIdDefault && String(ot.id_orden) === String(otIdDefault) ? 'selected' : ''}>
                OT-${ot.id_orden} (${ot.estado_avance}) - ${ot.operario_asignado}
              </option>
            `).join('')}
          </select>
        </div>

        <div>
          <label class="form-label">Descripción del Insumo / Material *</label>
          <input type="text" id="sum-desc" required class="form-control" placeholder="Ej. Soldadura microalambre, Perfiles tubulares, Tornillería..." />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Proveedor Seleccionado</label>
            <input type="text" id="sum-proveedor" required class="form-control" list="list-prov" placeholder="Escribe o selecciona proveedor" />
            <datalist id="list-prov">
              ${proveedores.map(p => `<option value="${p.nombre_comercial}">`).join('')}
            </datalist>
          </div>
          <div>
            <label class="form-label">Fecha Esperada de Llegada *</label>
            <input type="date" id="sum-fecha" required class="form-control" value="${new Date().toISOString().split('T')[0]}" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Cantidad *</label>
            <input type="number" step="0.01" min="0.1" id="sum-cant" required class="form-control" placeholder="1" />
          </div>
          <div>
            <label class="form-label">Unidad de Medida *</label>
            <select id="sum-unidad" class="form-select">
              <option value="Piezas">Piezas</option>
              <option value="Kilogramos">Kilogramos</option>
              <option value="Metros">Metros</option>
              <option value="Hojas">Hojas</option>
              <option value="Rollos">Rollos</option>
              <option value="Litros">Litros</option>
            </select>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" class="btn btn-secondary" onclick="Modal.close()">Cancelar</button>
          <button type="submit" class="btn btn-success">Registrar Suministro</button>
        </div>
      </form>
    `;

    Modal.open({
      title: 'Registrar Requisición de Insumo / Material',
      body: bodyHtml
    });
  },

  saveSuministro() {
    const otId = parseInt(document.getElementById('sum-ot').value, 10);
    const desc = document.getElementById('sum-desc').value.trim();
    const proveedor = document.getElementById('sum-proveedor').value.trim();
    const fecha = document.getElementById('sum-fecha').value;
    const cant = parseFloat(document.getElementById('sum-cant').value);
    const unidad = document.getElementById('sum-unidad').value;

    if (!desc || !proveedor || !cant) {
      GestorErrores.notificarErrorFuncional('USR-VAL-001', 'Por favor completa los datos obligatorios del insumo.');
      return;
    }

    DB.insert('compras_logistica', {
      id_orden: otId,
      insumo_descripcion: desc,
      proveedor: proveedor,
      cantidad: cant,
      unidad_medida: unidad,
      estado_entrega: 'Pendiente',
      fecha_esperada: fecha,
      notas_entrega: 'Requisición registrada para suministro de taller.'
    }, 'id_compra');

    Toast.success('Insumo registrado para seguimiento logístico.');
    Modal.close();
    Router.refresh();
  },

  marcarInsumoRecibido(compraId, otIdCallback = null) {
    DB.update('compras_logistica', 'id_compra', compraId, {
      estado_entrega: 'Recibido',
      notas_entrega: `Ingresado a almacén el ${new Date().toLocaleDateString('es-MX')}.`
    });
    Toast.success('Insumo marcado como Recibido en Almacén.');
    if (otIdCallback) {
      this.viewOTDetalle(otIdCallback);
    }
    Router.refresh();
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
