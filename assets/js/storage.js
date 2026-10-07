/**
 * ERP Aplication - Storage Service (Client-Side Relational Database Engine)
 * Manages LocalStorage persistence, CRUD operations, relational joins, and event notifications.
 */
const G_STORAGE_KEY_ERP = 'erp_relational_data_v1';

class StorageService {
  constructor() {
    this.STORAGE_KEY = G_STORAGE_KEY_ERP;
    this.listeners = [];
    this.data = this.init();
  }

  init() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Error leyendo localStorage, inicializando con mockData inicial", e);
    }
    const cloned = JSON.parse(JSON.stringify(window.initialMockData || {}));
    this.save(cloned);
    return cloned;
  }

  save(data = this.data) {
    try {
      this.data = data;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error("Error guardando en localStorage", e);
    }
  }

  resetToDefault() {
    const cloned = JSON.parse(JSON.stringify(window.initialMockData || {}));
    this.save(cloned);
    this.notify('all', 'reset', null);
    return this.data;
  }

  /**
   * Subscribe to data changes
   * @param {Function} callback (table, action, record)
   */
  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify(table, action, record) {
    this.listeners.forEach(cb => {
      try {
        cb(table, action, record);
      } catch (err) {
        console.error("Error en subscriber de StorageService", err);
      }
    });
  }

  getAll(table) {
    return this.data[table] ? [...this.data[table]] : [];
  }

  getById(table, keyField, id) {
    const items = this.getAll(table);
    return items.find(item => String(item[keyField]) === String(id)) || null;
  }

  insert(table, record, keyField = null) {
    if (!this.data[table]) {
      this.data[table] = [];
    }

    // Determine auto-increment ID if keyField provided
    if (keyField && !record[keyField]) {
      const maxId = this.data[table].reduce((max, item) => {
        const val = parseInt(item[keyField], 10);
        return !isNaN(val) && val > max ? val : max;
      }, 0);
      record[keyField] = maxId + 1;
    }

    this.data[table].unshift(record);
    this.save();
    this.notify(table, 'insert', record);
    return record;
  }

  update(table, keyField, id, fields) {
    if (!this.data[table]) return null;
    const index = this.data[table].findIndex(item => String(item[keyField]) === String(id));
    if (index === -1) return null;

    const updated = { ...this.data[table][index], ...fields };
    this.data[table][index] = updated;
    this.save();
    this.notify(table, 'update', updated);
    return updated;
  }

  delete(table, keyField, id) {
    if (!this.data[table]) return false;
    const prevLength = this.data[table].length;
    this.data[table] = this.data[table].filter(item => String(item[keyField]) !== String(id));
    const deleted = this.data[table].length < prevLength;
    if (deleted) {
      this.save();
      this.notify(table, 'delete', { [keyField]: id });
    }
    return deleted;
  }

  query(table, predicate) {
    return this.getAll(table).filter(predicate);
  }

  // ==========================================
  // Relational Joins & Business Logic Helpers
  // ==========================================

  getClientWithFiscal(clientId) {
    const client = this.getById('clientes', 'id_cliente', clientId);
    if (!client) return null;
    const fiscal = this.getAll('clientes_datos_fiscales').find(f => String(f.id_cliente) === String(clientId)) || null;
    return { ...client, fiscal };
  }

  getAllClientsWithFiscal() {
    const clients = this.getAll('clientes');
    const fiscals = this.getAll('clientes_datos_fiscales');
    return clients.map(c => {
      const fiscal = fiscals.find(f => String(f.id_cliente) === String(c.id_cliente)) || null;
      return { ...c, fiscal };
    });
  }

  getQuoteWithDetails(quoteId) {
    const quote = this.getById('cotizaciones', 'id_cotizacion', quoteId);
    if (!quote) return null;
    const client = this.getClientWithFiscal(quote.id_cliente);
    const propuestas = this.query('propuestas_diseno', p => String(p.id_cotizacion) === String(quoteId));
    const aprobacion = this.query('aprobaciones_cotizaciones', a => String(a.id_cotizacion) === String(quoteId))[0] || null;
    return { ...quote, client, propuestas, aprobacion };
  }

  getAllQuotesWithDetails() {
    const quotes = this.getAll('cotizaciones');
    return quotes.map(q => this.getQuoteWithDetails(q.id_cotizacion));
  }

  getOrderWithDetails(orderId) {
    const order = this.getById('pedidos', 'id_pedido', orderId);
    if (!order) return null;
    const client = this.getClientWithFiscal(order.id_cliente);
    const quote = this.getById('cotizaciones', 'id_cotizacion', order.id_cotizacion);
    const ordenesTrabajo = this.query('ordenes_trabajo', ot => String(ot.id_pedido) === String(orderId));
    return { ...order, client, quote, ordenesTrabajo };
  }

  getAllOrdersWithDetails() {
    const orders = this.getAll('pedidos');
    return orders.map(o => this.getOrderWithDetails(o.id_pedido));
  }

  getWorkOrderWithLogistics(otId) {
    const ot = this.getById('ordenes_trabajo', 'id_orden', otId);
    if (!ot) return null;
    const order = this.getById('pedidos', 'id_pedido', ot.id_pedido);
    const client = order ? this.getById('clientes', 'id_cliente', order.id_cliente) : null;
    const suministros = this.query('compras_logistica', cl => String(cl.id_orden) === String(otId));
    return { ...ot, order, client, suministros };
  }

  getAllWorkOrdersWithDetails() {
    const ots = this.getAll('ordenes_trabajo');
    return ots.map(ot => this.getWorkOrderWithLogistics(ot.id_orden));
  }

  getInvoiceWithDetails(invoiceId) {
    const invoice = this.getById('facturas', 'id_factura', invoiceId);
    if (!invoice) return null;
    const client = this.getClientWithFiscal(invoice.id_cliente);
    const order = invoice.id_pedido ? this.getById('pedidos', 'id_pedido', invoice.id_pedido) : null;
    const partidas = this.query('factura_detalle', d => String(d.id_factura) === String(invoiceId));
    return { ...invoice, client, order, partidas };
  }

  getAllInvoicesWithDetails() {
    const invoices = this.getAll('facturas');
    return invoices.map(i => this.getInvoiceWithDetails(i.id_factura));
  }

  getInventoryWithProducts() {
    const inventory = this.getAll('inventario');
    const products = this.getAll('productos');
    return inventory.map(inv => {
      const product = products.find(p => String(p.id_producto) === String(inv.id_producto)) || {};
      const statusLevel = inv.existencias <= inv.stock_minimo ? 'critical' : 
                          inv.existencias <= (inv.stock_minimo * 1.5) ? 'warning' : 'optimal';
      return { ...inv, product, statusLevel };
    });
  }

  getSupplierWithFiscal(supplierId) {
    const supplier = this.getById('proveedores', 'id_proveedor', supplierId);
    if (!supplier) return null;
    const fiscal = this.getAll('proveedores_datos_fiscales').find(f => String(f.id_proveedor) === String(supplierId)) || null;
    const pedidos = this.query('proveedores_pedidos', p => String(p.id_proveedor) === String(supplierId));
    const facturas = this.query('proveedores_facturas', f => String(f.id_proveedor) === String(supplierId));
    return { ...supplier, fiscal, pedidos, facturas };
  }

  getAllSuppliersWithFiscal() {
    const suppliers = this.getAll('proveedores');
    return suppliers.map(s => this.getSupplierWithFiscal(s.id_proveedor));
  }

  // ==========================================
  // Métodos en Infinitivo (Estándar Nomenclatura)
  // ==========================================
  guardar(datos) { return this.save(datos); }
  restablecerPorDefecto() { return this.resetToDefault(); }
  obtenerTodos(tabla) { return this.getAll(tabla); }
  obtenerPorId(tabla, campoClave, id) { return this.getById(tabla, campoClave, id); }
  insertar(tabla, registro, campoClave = null) { return this.insert(tabla, registro, campoClave); }
  actualizar(tabla, campoClave, id, campos) { return this.update(tabla, campoClave, id, campos); }
  eliminar(tabla, campoClave, id) { return this.delete(tabla, campoClave, id); }
  consultar(tabla, predicado) { return this.query(tabla, predicado); }
  obtenerClienteConFiscal(idCliente) { return this.getClientWithFiscal(idCliente); }
  obtenerTodosClientesConFiscal() { return this.getAllClientsWithFiscal(); }
  obtenerCotizacionConDetalles(idCotizacion) { return this.getQuoteWithDetails(idCotizacion); }
  obtenerTodasCotizacionesConDetalles() { return this.getAllQuotesWithDetails(); }
}

window.DB = new StorageService();
window.G_STORAGE_KEY_ERP = G_STORAGE_KEY_ERP;
