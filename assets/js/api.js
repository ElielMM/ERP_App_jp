/**
 * ERP Aplication - Client-Side API Connector (Fetch Client)
 * Conexión HTTP asíncrona hacia el backend PHP y base de datos MySQL (erp_sistema).
 * Cumple con estándares de nomenclatura y gestión de errores.
 */

// ========================================================
// Constantes Globales (G_UPPER_SNAKE_CASE)
// ========================================================
const G_API_BASE_URL = 'api';
const G_CABECERAS_POR_DEFECTO = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
};

const API = {
  baseUrl: G_API_BASE_URL,

  async request(endpoint, opciones = {}) {
    const url = `${this.baseUrl}/${endpoint}`;
    const configuracion = {
      ...opciones,
      headers: { ...G_CABECERAS_POR_DEFECTO, ...(opciones.headers || {}) }
    };

    if (configuracion.body && typeof configuracion.body === 'object') {
      configuracion.body = JSON.stringify(configuracion.body);
    }

    try {
      const respuesta = await fetch(url, configuracion);
      const texto = await respuesta.text();
      let json = null;
      try {
        json = texto ? JSON.parse(texto) : null;
      } catch (parseErr) {
        const errorParse = new Error(`Respuesta inválida del servidor (HTTP ${respuesta.status})`);
        errorParse.codigo_error = 'ERR-INT-6002';
        errorParse.status = respuesta.status;
        errorParse.raw = texto;
        throw errorParse;
      }

      if (!respuesta.ok || !json || !json.success) {
        const errorApi = new Error((json && (json.message || json.error)) || `Error HTTP ${respuesta.status}`);
        errorApi.codigo_error = (json && json.codigo_error) || (respuesta.status >= 500 ? 'ERR-SYS-7002' : 'USR-VAL-001');
        errorApi.status = respuesta.status;
        throw errorApi;
      }
      return json.data;
    } catch (err) {
      if (!err.codigo_error) {
        if (err.name === 'AbortError' || err.name === 'TypeError' || (err.message && err.message.includes('fetch'))) {
          err.codigo_error = 'ERR-INT-6001';
        } else {
          err.codigo_error = 'ERR-SYS-7002';
        }
      }
      console.warn(`[ERP API Error] en ${endpoint}:`, err.message);
      throw err;
    }
  },

  // 1. Clientes & Datos Fiscales
  clientes: {
    obtenerTodos: () => API.request('clientes.php'),
    obtenerPorId: (idCliente) => API.request(`clientes.php?id=${idCliente}`),
    crear: (datos) => API.request('clientes.php', { method: 'POST', body: datos }),
    actualizar: (idCliente, datos) => API.request(`clientes.php?id=${idCliente}`, { method: 'PUT', body: { ...datos, id_cliente: idCliente } }),
    eliminar: (idCliente) => API.request(`clientes.php?id=${idCliente}`, { method: 'DELETE' }),

    // Alias para compatibilidad:
    getAll: () => API.clientes.obtenerTodos(),
    getById: (id) => API.clientes.obtenerPorId(id),
    create: (data) => API.clientes.crear(data),
    update: (id, data) => API.clientes.actualizar(id, data),
    delete: (id) => API.clientes.eliminar(id)
  },

  // 2. Cotizaciones & Propuestas de Diseño
  cotizaciones: {
    obtenerTodas: () => API.request('cotizaciones.php'),
    obtenerPorId: (idCotizacion) => API.request(`cotizaciones.php?id=${idCotizacion}`),
    crear: (datos) => API.request('cotizaciones.php', { method: 'POST', body: datos }),
    agregarPropuesta: (idCotizacion, datos) => API.request('cotizaciones.php', {
      method: 'POST',
      body: { ...datos, id_cotizacion: idCotizacion, action: 'propuesta' }
    }),
    actualizar: (idCotizacion, datos) => API.request(`cotizaciones.php?id=${idCotizacion}`, { method: 'PUT', body: datos }),
    eliminar: (idCotizacion) => API.request(`cotizaciones.php?id=${idCotizacion}`, { method: 'DELETE' }),

    // Alias:
    getAll: () => API.cotizaciones.obtenerTodas(),
    getById: (id) => API.cotizaciones.obtenerPorId(id),
    create: (data) => API.cotizaciones.crear(data),
    addPropuesta: (idCot, data) => API.cotizaciones.agregarPropuesta(idCot, data),
    update: (id, data) => API.cotizaciones.actualizar(id, data),
    delete: (id) => API.cotizaciones.eliminar(id)
  },

  // 3. Aprobaciones
  aprobaciones: {
    obtenerTodas: () => API.request('aprobaciones.php'),
    dictaminar: (datos) => API.request('aprobaciones.php', { method: 'POST', body: datos }),

    // Alias:
    getAll: () => API.aprobaciones.obtenerTodas()
  },

  // 4. Pedidos
  pedidos: {
    obtenerTodos: () => API.request('pedidos.php'),
    obtenerPorId: (idPedido) => API.request(`pedidos.php?id=${idPedido}`),
    crearDesdeCotizacion: (idCotizacion, datos = {}) => API.request('pedidos.php', {
      method: 'POST',
      body: { id_cotizacion: idCotizacion, ...datos }
    }),
    actualizar: (idPedido, datos) => API.request(`pedidos.php?id=${idPedido}`, { method: 'PUT', body: datos }),

    // Alias:
    getAll: () => API.pedidos.obtenerTodos(),
    getById: (id) => API.pedidos.obtenerPorId(id),
    createFromQuote: (idCot, data) => API.pedidos.crearDesdeCotizacion(idCot, data),
    update: (id, data) => API.pedidos.actualizar(id, data)
  },

  // 5. Órdenes de Trabajo (OT)
  ordenes: {
    obtenerTodas: () => API.request('ordenes.php'),
    obtenerPorId: (idOrden) => API.request(`ordenes.php?id=${idOrden}`),
    crear: (datos) => API.request('ordenes.php', { method: 'POST', body: datos }),
    actualizar: (idOrden, datos) => API.request(`ordenes.php?id=${idOrden}`, { method: 'PUT', body: { ...datos, id_orden: idOrden } }),
    eliminar: (idOrden) => API.request(`ordenes.php?id=${idOrden}`, { method: 'DELETE' }),

    // Alias:
    getAll: () => API.ordenes.obtenerTodas(),
    getById: (id) => API.ordenes.obtenerPorId(id),
    create: (data) => API.ordenes.crear(data),
    update: (id, data) => API.ordenes.actualizar(id, data),
    delete: (id) => API.ordenes.eliminar(id)
  },

  // 6. Tablero Kanban de Producción
  produccion: {
    obtenerKanban: () => API.request('produccion.php'),
    actualizarFase: (idOrden, estadoAvance) => API.request('produccion.php', {
      method: 'POST',
      body: { id_orden: idOrden, estado_avance: estadoAvance }
    }),

    // Alias:
    getKanban: () => API.produccion.obtenerKanban(),
    updateFase: (id, fase) => API.produccion.actualizarFase(id, fase)
  },

  // 7. Compras y Logística
  compras: {
    obtenerTodos: () => API.request('compras.php'),
    crear: (datos) => API.request('compras.php', { method: 'POST', body: datos }),
    actualizarEstado: (idSuministro, estadoEntrega) => API.request('compras.php', {
      method: 'PUT',
      body: { id_suministro: idSuministro, estado_entrega: estadoEntrega }
    }),
    eliminar: (idSuministro) => API.request(`compras.php?id=${idSuministro}`, { method: 'DELETE' }),

    // Alias:
    getAll: () => API.compras.obtenerTodos(),
    create: (data) => API.compras.crear(data),
    updateEstado: (id, estado) => API.compras.actualizarEstado(id, estado),
    delete: (id) => API.compras.eliminar(id)
  },

  // 8. Catálogo de Productos
  productos: {
    obtenerTodos: () => API.request('productos.php'),
    obtenerPorId: (idCodigo) => API.request(`productos.php?id=${idCodigo}`),
    crear: (datos) => API.request('productos.php', { method: 'POST', body: datos }),
    actualizar: (idCodigo, datos) => API.request(`productos.php?id=${idCodigo}`, { method: 'PUT', body: { ...datos, id_codigo: idCodigo } }),
    eliminar: (idCodigo) => API.request(`productos.php?id=${idCodigo}`, { method: 'DELETE' }),

    // Alias:
    getAll: () => API.productos.obtenerTodos(),
    getById: (id) => API.productos.obtenerPorId(id),
    create: (data) => API.productos.crear(data),
    update: (id, data) => API.productos.actualizar(id, data),
    delete: (id) => API.productos.eliminar(id)
  },

  // 9. Inventario & Merma
  inventario: {
    obtenerTodos: () => API.request('inventario.php'),
    ajustar: (idCodigo, tipoMovimiento, cantidad) => API.request('inventario.php', {
      method: 'POST',
      body: { id_codigo: idCodigo, tipo_movimiento: tipoMovimiento, cantidad }
    }),

    // Alias:
    getAll: () => API.inventario.obtenerTodos(),
    ajuste: (id, tipo, cant) => API.inventario.ajustar(id, tipo, cant)
  },

  // 10. Proveedores
  proveedores: {
    obtenerDirectorio: () => API.request('proveedores.php?type=directorio'),
    crear: (datos) => API.request('proveedores.php', { method: 'POST', body: datos }),
    actualizar: (idProveedor, datos) => API.request(`proveedores.php?id=${idProveedor}`, { method: 'PUT', body: { ...datos, id_proveedor: idProveedor } }),
    eliminar: (idProveedor) => API.request(`proveedores.php?id=${idProveedor}`, { method: 'DELETE' }),

    obtenerPedidos: () => API.request('proveedores.php?type=pedidos'),
    crearPedido: (datos) => API.request('proveedores.php?action=pedido', { method: 'POST', body: datos }),
    registrarRecepcion: (idFolio, cantidad) => API.request('proveedores.php?action=recepcion', {
      method: 'POST',
      body: { id_folio: idFolio, cantidad }
    }),
    obtenerFacturas: () => API.request('proveedores.php?type=facturas'),
    crearFactura: (datos) => API.request('proveedores.php?action=factura', { method: 'POST', body: datos }),
    actualizarFactura: (idFacturaProveedor, datos) => API.request('proveedores.php?action=factura', {
      method: 'PUT',
      body: { ...datos, action: 'factura', id_factura_proveedor: idFacturaProveedor }
    }),

    // Alias:
    getDirectorio: () => API.proveedores.obtenerDirectorio(),
    getPedidos: () => API.proveedores.obtenerPedidos(),
    createPedido: (data) => API.proveedores.crearPedido(data),
    recepcion: (id, cant) => API.proveedores.registrarRecepcion(id, cant),
    getFacturas: () => API.proveedores.obtenerFacturas(),
    createFactura: (data) => API.proveedores.crearFactura(data),
    updateFactura: (id, data) => API.proveedores.actualizarFactura(id, data)
  },

  // 11. Facturación CFDI
  facturas: {
    obtenerTodas: () => API.request('facturas.php'),
    obtenerPorId: (idFactura) => API.request(`facturas.php?id=${idFactura}`),
    crear: (datos) => API.request('facturas.php', { method: 'POST', body: datos }),
    eliminar: (idFactura) => API.request(`facturas.php?id=${idFactura}`, { method: 'DELETE' }),

    // Alias:
    getAll: () => API.facturas.obtenerTodas(),
    getById: (id) => API.facturas.obtenerPorId(id),
    create: (data) => API.facturas.crear(data),
    delete: (id) => API.facturas.eliminar(id)
  },

  // 12. Dashboard en Vivo
  dashboard: {
    obtenerMetricas: () => API.request('dashboard.php'),
    getMetrics: () => API.dashboard.obtenerMetricas()
  },

  // 13. Restaurar Base de Datos MySQL
  seed: {
    restablecer: () => API.request('seed.php'),
    reset: () => API.seed.restablecer()
  }
};

window.API = API;
window.G_API_BASE_URL = G_API_BASE_URL;
