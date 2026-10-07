-- ========================================================
-- Base de Datos: erp_sistema
-- Vistas estándar en snake_case y sustantivos plurales
-- Conforme a la Sección 1 de estandaresYnomenclatura.md
-- ========================================================

USE erp_sistema;

-- 1. Clientes y datos fiscales
CREATE OR REPLACE VIEW clientes AS SELECT * FROM Clientes;
CREATE OR REPLACE VIEW clientes_datos_fiscales AS SELECT * FROM Clientes_datos_fiscales;

-- 2. Ventas y cotizaciones
CREATE OR REPLACE VIEW cotizaciones AS SELECT * FROM Cotizaciones;
CREATE OR REPLACE VIEW aprobaciones AS SELECT * FROM Aprobaciones;
CREATE OR REPLACE VIEW propuestas_diseno AS SELECT * FROM Propuestas_Diseno;
CREATE OR REPLACE VIEW pedidos AS SELECT * FROM Pedidos;

-- 3. Producción y logística
CREATE OR REPLACE VIEW ordenes_trabajo AS SELECT * FROM Ordenes_Trabajo;
CREATE OR REPLACE VIEW produccion AS SELECT * FROM Produccion;
CREATE OR REPLACE VIEW compras_logistica AS SELECT * FROM Compras_Logistica;

-- 4. Catálogo e inventario
CREATE OR REPLACE VIEW productos AS SELECT * FROM Productos;
CREATE OR REPLACE VIEW productos_inventario AS SELECT * FROM Productos_inventario;

-- 5. Proveedores
CREATE OR REPLACE VIEW proveedores AS SELECT * FROM Proveedores;
CREATE OR REPLACE VIEW proveedores_datos_fiscales AS SELECT * FROM Proveedores_datos_fiscales;
CREATE OR REPLACE VIEW proveedores_pedidos AS SELECT * FROM Proveedores_pedidos;
CREATE OR REPLACE VIEW proveedores_facturas AS SELECT * FROM Proveedores_facturas;

-- 6. Facturación CFDI
CREATE OR REPLACE VIEW facturas_cabecero AS SELECT * FROM Factura_cabecero;
CREATE OR REPLACE VIEW facturas_detalle AS SELECT * FROM Factura_detalle;
