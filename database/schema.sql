-- ========================================================
-- Base de Datos: erp_sistema
-- Esquema relacional estructurado para ERP Industrial & Comercial
-- ========================================================

CREATE DATABASE IF NOT EXISTS erp_sistema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE erp_sistema;

-- Desactivar temporalmente revisión de claves foráneas para recreación limpia
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS Factura_detalle;
DROP TABLE IF EXISTS Factura_cabecero;
DROP TABLE IF EXISTS Proveedores_facturas;
DROP TABLE IF EXISTS Proveedores_pedidos;
DROP TABLE IF EXISTS Proveedores_datos_fiscales;
DROP TABLE IF EXISTS Proveedores;
DROP TABLE IF EXISTS Productos_inventario;
DROP TABLE IF EXISTS Productos;
DROP TABLE IF EXISTS Compras_Logistica;
DROP TABLE IF EXISTS Produccion;
DROP TABLE IF EXISTS Ordenes_Trabajo;
DROP TABLE IF EXISTS Pedidos;
DROP TABLE IF EXISTS Propuestas_Diseno;
DROP TABLE IF EXISTS Aprobaciones;
DROP TABLE IF EXISTS Cotizaciones;
DROP TABLE IF EXISTS Clientes_datos_fiscales;
DROP TABLE IF EXISTS Clientes;

SET FOREIGN_KEY_CHECKS = 1;

-- --------------------------------------------------------
-- Módulo: Ventas y clientes
-- --------------------------------------------------------

CREATE TABLE Clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    telefono VARCHAR(20),
    tipo_cliente VARCHAR(50),
    prioridad VARCHAR(50),
    activo TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Clientes_datos_fiscales (
    id_dato_fiscal INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    tipo_persona ENUM('Fisica', 'Moral') NOT NULL DEFAULT 'Moral' COMMENT 'Fisica (13 caracteres RFC) o Moral (12 caracteres RFC)',
    tipo TINYINT(1) NOT NULL DEFAULT 1 COMMENT '0 es para Fisica y 1 es para Moral',
    rfc VARCHAR(13) NOT NULL,
    nombre_fiscal VARCHAR(200) NOT NULL,
    regimen_fiscal VARCHAR(100),
    uso_cfdi VARCHAR(50),
    direccion_fiscal TEXT,
    codigo_postal VARCHAR(10),
    email_facturacion VARCHAR(150),
    CONSTRAINT fk_clientes_fiscales FOREIGN KEY (id_cliente) REFERENCES Clientes(id_cliente) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Cotizaciones (
    id_cotizacion INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    fecha_solicitud DATE NOT NULL,
    estado VARCHAR(50),
    CONSTRAINT fk_cotizaciones_cliente FOREIGN KEY (id_cliente) REFERENCES Clientes(id_cliente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Aprobaciones (
    id_aprobacion INT AUTO_INCREMENT PRIMARY KEY,
    id_cotizacion INT NOT NULL UNIQUE,
    resultado VARCHAR(50),
    observaciones TEXT,
    fecha_evaluacion DATE,
    CONSTRAINT fk_aprobaciones_cotizacion FOREIGN KEY (id_cotizacion) REFERENCES Cotizaciones(id_cotizacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Propuestas_Diseno (
    id_diseno INT AUTO_INCREMENT PRIMARY KEY,
    id_cotizacion INT NOT NULL,
    version VARCHAR(20),
    detalles TEXT,
    CONSTRAINT fk_propuestas_cotizacion FOREIGN KEY (id_cotizacion) REFERENCES Cotizaciones(id_cotizacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_cotizacion INT NOT NULL UNIQUE,
    id_cliente INT NOT NULL,
    fecha_aprobacion DATE,
    estado VARCHAR(50),
    CONSTRAINT fk_pedidos_cotizacion FOREIGN KEY (id_cotizacion) REFERENCES Cotizaciones(id_cotizacion),
    CONSTRAINT fk_pedidos_cliente FOREIGN KEY (id_cliente) REFERENCES Clientes(id_cliente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Módulo: Producción y logística
-- --------------------------------------------------------

CREATE TABLE Ordenes_Trabajo (
    id_orden INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    fecha_emision DATE NOT NULL,
    instrucciones TEXT,
    CONSTRAINT fk_ordenes_pedido FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Produccion (
    id_produccion INT AUTO_INCREMENT PRIMARY KEY,
    id_orden INT NOT NULL,
    estado_avance VARCHAR(100),
    fecha_actualizacion DATETIME,
    CONSTRAINT fk_produccion_orden FOREIGN KEY (id_orden) REFERENCES Ordenes_Trabajo(id_orden)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Compras_Logistica (
    id_suministro INT AUTO_INCREMENT PRIMARY KEY,
    id_orden INT NOT NULL,
    descripcion TEXT,
    estado_entrega VARCHAR(50),
    CONSTRAINT fk_compras_orden FOREIGN KEY (id_orden) REFERENCES Ordenes_Trabajo(id_orden)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Módulo: Catálogo e inventario
-- --------------------------------------------------------

CREATE TABLE Productos (
    id_codigo INT AUTO_INCREMENT PRIMARY KEY,
    descripcion VARCHAR(255) NOT NULL,
    tipo VARCHAR(50),
    unidad_medida VARCHAR(20),
    precio_unitario DECIMAL(12, 2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Productos_inventario (
    id_codigo INT PRIMARY KEY,
    existencias INT DEFAULT 0,
    merma INT DEFAULT 0,
    fecha_actualizacion DATETIME,
    CONSTRAINT fk_inventario_producto FOREIGN KEY (id_codigo) REFERENCES Productos(id_codigo) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Módulo: Proveedores
-- --------------------------------------------------------

CREATE TABLE Proveedores (
    id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
    nombre_comercial VARCHAR(150) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(150),
    activo TINYINT(1) DEFAULT 1,
    fecha_alta DATE,
    fecha_ult_actualizacion DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Proveedores_datos_fiscales (
    id_dato_fiscal INT AUTO_INCREMENT PRIMARY KEY,
    id_proveedor INT NOT NULL,
    rfc VARCHAR(13) NOT NULL,
    nombre_fiscal VARCHAR(200) NOT NULL,
    regimen_fiscal VARCHAR(100),
    direccion_fiscal TEXT,
    codigo_postal VARCHAR(10),
    email_facturacion VARCHAR(150),
    CONSTRAINT fk_proveedores_fiscales FOREIGN KEY (id_proveedor) REFERENCES Proveedores(id_proveedor) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Proveedores_pedidos (
    id_folio INT AUTO_INCREMENT PRIMARY KEY,
    id_proveedor INT NOT NULL,
    id_codigo INT NOT NULL,
    id_pedido INT NOT NULL,
    cantidad_solicitada DECIMAL(10, 2) NOT NULL,
    cantidad_recibida DECIMAL(10, 2) DEFAULT 0.00,
    fecha_recepcion DATE,
    CONSTRAINT fk_provpedidos_proveedor FOREIGN KEY (id_proveedor) REFERENCES Proveedores(id_proveedor),
    CONSTRAINT fk_provpedidos_producto FOREIGN KEY (id_codigo) REFERENCES Productos(id_codigo),
    CONSTRAINT fk_provpedidos_pedido FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Proveedores_facturas (
    id_factura_proveedor INT AUTO_INCREMENT PRIMARY KEY,
    id_folio INT NOT NULL UNIQUE,
    detalle_factura TEXT,
    CONSTRAINT fk_facturas_folio FOREIGN KEY (id_folio) REFERENCES Proveedores_pedidos(id_folio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Módulo: Facturación
-- --------------------------------------------------------

CREATE TABLE Factura_cabecero (
    id_factura INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_dato_fiscal INT NOT NULL,
    monto_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    fecha_emision DATETIME NOT NULL,
    CONSTRAINT fk_factura_pedido FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido),
    CONSTRAINT fk_factura_datos_fiscales FOREIGN KEY (id_dato_fiscal) REFERENCES Clientes_datos_fiscales(id_dato_fiscal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Factura_detalle (
    id_factura_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_factura INT NOT NULL,
    id_codigo INT NOT NULL,
    precio_unitario DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    descuento DECIMAL(12, 2) DEFAULT 0.00,
    CONSTRAINT fk_detalle_factura FOREIGN KEY (id_factura) REFERENCES Factura_cabecero(id_factura) ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto FOREIGN KEY (id_codigo) REFERENCES Productos(id_codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
