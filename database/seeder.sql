-- ========================================================
-- Seeder inicial de datos para erp_sistema
-- Poblado completo con relaciones íntegras
-- ========================================================

USE erp_sistema;

-- 1. Clientes
INSERT INTO Clientes (id_cliente, nombre, email, telefono, tipo_cliente, prioridad, activo) VALUES
(1, 'Industrias Metálicas del Norte S.A. de C.V.', 'contacto@metalnorte.mx', '+52 (81) 8345-8900', 'Corporativo', 'Alta', 1),
(2, 'Comercializadora San Ángel S. de R.L.', 'ventas@sanangel.com.mx', '+52 (55) 5543-1289', 'Mayorista', 'Media', 1),
(3, 'Distribuidora Bajío Express S.A. de C.V.', 'logistica@bajioexpress.com', '+52 (477) 712-4455', 'Mayorista', 'Alta', 1),
(4, 'Arq. Carlos Eduardo Méndez Soto', 'carlos.mendez.arq@gmail.com', '+52 (33) 3615-9920', 'Minorista', 'Baja', 1),
(5, 'Grupo Constructor Vanguardia S.A.', 'proyectos@vanguardiaconst.mx', '+52 (55) 5280-3344', 'Corporativo', 'Alta', 1),
(6, 'Lic. Ana Sofía Ramírez Garza', 'asofia.ramirez@consultoria.mx', '+52 (81) 8122-3344', 'Minorista', 'Media', 1);

-- 2. Clientes_datos_fiscales (Con campo tipo_persona y tipo 0: Física / 1: Moral)
INSERT INTO Clientes_datos_fiscales (id_dato_fiscal, id_cliente, tipo_persona, tipo, rfc, nombre_fiscal, regimen_fiscal, uso_cfdi, direccion_fiscal, codigo_postal, email_facturacion) VALUES
(1, 1, 'Moral', 1, 'IMN890514AA2', 'Industrias Metálicas del Norte S.A. de C.V.', '601 - General de Ley Personas Morales', 'G01 - Adquisición de mercancías', 'Av. Constitución 1450, Col. Centro, Monterrey, N.L.', '64000', 'facturas@metalnorte.mx'),
(2, 2, 'Moral', 1, 'CSA150820KL4', 'Comercializadora San Ángel S. de R.L. de C.V.', '601 - General de Ley Personas Morales', 'G03 - Gastos en general', 'Av. Insurgentes Sur 2453, San Ángel, CDMX', '01000', 'contabilidad@sanangel.com.mx'),
(3, 3, 'Moral', 1, 'DBE200115RT8', 'Distribuidora Bajío Express S.A. de C.V.', '601 - General de Ley Personas Morales', 'G01 - Adquisición de mercancías', 'Blvd. Adolfo López Mateos 1802, León, Gto.', '37000', 'facturas@bajioexpress.com'),
(4, 4, 'Fisica', 0, 'MESC850714HN9', 'Carlos Eduardo Méndez Soto', '612 - Personas Físicas con Actividades Empresariales', 'G03 - Gastos en general', 'Calle López Cotilla 820, Col. Americana, Guadalajara, Jal.', '44100', 'carlos.mendez.arq@gmail.com'),
(5, 5, 'Moral', 1, 'VES120930MN5', 'Vanguardia Estructural S.A. de C.V.', '601 - General de Ley Personas Morales', 'I01 - Construcciones', 'Campos Elíseos 400, Polanco, CDMX', '11560', 'finanzas@vanguardiaconst.mx'),
(6, 6, 'Fisica', 0, 'RAGA920315KJ8', 'Ana Sofía Ramírez Garza', '626 - Régimen Simplificado de Confianza (RESICO)', 'G03 - Gastos en general', 'Av. Batallón de San Patricio 111, San Pedro Garza García, N.L.', '66269', 'asofia.ramirez@consultoria.mx');

-- 3. Cotizaciones
INSERT INTO Cotizaciones (id_cotizacion, id_cliente, fecha_solicitud, estado) VALUES
(101, 1, '2026-09-01', 'Aprobada'),
(102, 2, '2026-09-08', 'Aprobada'),
(103, 3, '2026-09-15', 'Enviada'),
(104, 4, '2026-09-20', 'Borrador'),
(105, 5, '2026-09-22', 'Rechazada'),
(106, 6, '2026-09-25', 'Enviada');

-- 4. Aprobaciones
INSERT INTO Aprobaciones (id_aprobacion, id_cotizacion, resultado, observaciones, fecha_evaluacion) VALUES
(301, 101, 'Aprobada', 'Propuesta v2.0 autorizada técnica y financieramente por Dirección de Operaciones.', '2026-09-05'),
(302, 102, 'Aprobada', 'Condiciones comerciales pactadas a crédito 30 días.', '2026-09-11'),
(303, 103, 'Pendiente', 'En revisión de disponibilidad de resinas con proveedor especializado.', '2026-09-18'),
(304, 105, 'Rechazada', 'Plazo de entrega solicitado de 5 días supera la capacidad instalada actual.', '2026-09-23'),
(305, 106, 'Pendiente', 'Pendiente de confirmación de flete foráneo.', '2026-09-26');

-- 5. Propuestas_Diseno
INSERT INTO Propuestas_Diseno (id_diseno, id_cotizacion, version, detalles) VALUES
(201, 101, 'v1.0', 'Propuesta base: Estructura modular estándar con perfil estructural 2x2 calibre 14.'),
(202, 101, 'v2.0 Final', 'Propuesta reforzada con cartabones interiores soldados y acabado electrostático RAL 7016.'),
(203, 102, 'v1.1', 'Exhibidor modular en acrílico cristal 4mm con bisel perimetral y portaetiquetas.'),
(204, 103, 'v1.0', 'Caja autoarmable con recubrimiento hidrofóbico personalizado.'),
(205, 105, 'v1.0', 'Memoria de cálculo estructural con soporte para 2.5 toneladas.');

-- 6. Pedidos
INSERT INTO Pedidos (id_pedido, id_cotizacion, id_cliente, fecha_aprobacion, estado) VALUES
(401, 101, 1, '2026-09-06', 'En Producción'),
(402, 102, 2, '2026-09-12', 'Terminado');

-- 7. Ordenes_Trabajo
INSERT INTO Ordenes_Trabajo (id_orden, id_pedido, fecha_emision, instrucciones) VALUES
(501, 401, '2026-09-07', 'Corte láser de perfiles tubulares, armado en mesa escuadra, soldadura MIG según plano v2.0 y pintura horneada gris grafito.'),
(502, 402, '2026-09-13', 'Termoformado de lámina acrílica de 4mm, flameado de cantos y ensamble de bisagras de policarbonato.'),
(503, 401, '2026-09-21', 'Maquinado de placas base de anclaje de 1/2 pulgada con perforaciones avellanadas.');

-- 8. Produccion
INSERT INTO Produccion (id_produccion, id_orden, estado_avance, fecha_actualizacion) VALUES
(1, 501, 'En Proceso', '2026-09-28 10:30:00'),
(2, 502, 'Listo', '2026-09-25 18:00:00'),
(3, 503, 'Control de Calidad', '2026-09-29 14:15:00');

-- 9. Compras_Logistica
INSERT INTO Compras_Logistica (id_suministro, id_orden, descripcion, estado_entrega) VALUES
(601, 501, 'Tubo estructural PTR 2x2 pulg Calibre 14 (Tramos de 6m) - 45 Pzas', 'Recibido'),
(602, 501, 'Pintura electrostática RAL 7016 Gris Grafito - 120 Kg', 'Recibido'),
(603, 503, 'Placa de acero A-36 espesor 1/2 pulgada - 8 Hojas', 'En Tránsito'),
(604, 501, 'Microalambre ER70S-6 rollo 15kg - 10 Rollos', 'Retrasado');

-- 10. Productos
INSERT INTO Productos (id_codigo, descripcion, tipo, unidad_medida, precio_unitario) VALUES
(1, 'Exhibidor Modular de Acrílico Reforzado 4mm', 'Producto Terminado', 'Pieza', 1940.00),
(2, 'Perfil Tubular PTR 2x2 pulg Calibre 14 (6m)', 'Materia Prima', 'Pieza', 680.00),
(3, 'Estructura Metálica para Nave Industrial', 'Producto Terminado', 'Lote', 125000.00),
(4, 'Pintura Electrostática RAL 7016 Gris', 'Insumo', 'Kg', 145.00),
(5, 'Lámina Acrílica Cristal 1.20 x 2.40m 4mm', 'Materia Prima', 'Hoja', 1280.00),
(6, 'Rollo Microalambre Soldadura ER70S-6 15Kg', 'Insumo', 'Rollo', 890.00),
(7, 'Servicio Especializado de Corte Láser CNC', 'Servicio', 'Hora', 950.00),
(8, 'Placa de Acero Estructural A-36 1/2 pulg', 'Materia Prima', 'Hoja', 4200.00);

-- 11. Productos_inventario
INSERT INTO Productos_inventario (id_codigo, existencias, merma, fecha_actualizacion) VALUES
(1, 8, 1, '2026-09-29 14:30:00'),
(2, 14, 3, '2026-09-28 10:15:00'),
(3, 2, 0, '2026-09-25 16:45:00'),
(4, 15, 5, '2026-09-27 11:20:00'),
(5, 28, 2, '2026-09-29 09:00:00'),
(6, 3, 0, '2026-09-24 18:00:00'),
(7, 0, 0, '2026-09-20 08:00:00'),
(8, 4, 1, '2026-09-26 12:40:00');

-- 12. Proveedores
INSERT INTO Proveedores (id_proveedor, nombre_comercial, telefono, email, activo, fecha_alta, fecha_ult_actualizacion) VALUES
(1001, 'Aceros y Perfiles Monterrey', '+52 (81) 8192-3000', 'ventas@acerosmonterrey.com', 1, '2026-01-10', '2026-09-20 11:00:00'),
(1002, 'Recubrimientos Químicos del Norte', '+52 (844) 438-1200', 'lescamilla@recubrimientosnorte.mx', 1, '2026-02-15', '2026-09-18 16:30:00'),
(1003, 'Metales Industriales del Centro', '+52 (442) 211-9870', 'fmorales@metalescentro.com', 1, '2026-03-01', '2026-09-22 09:15:00'),
(1004, 'Gases y Soldaduras Peninsulares', '+52 (999) 940-5522', 'ventas@gasessoldaduras.mx', 1, '2026-03-12', '2026-09-24 14:20:00');

-- 13. Proveedores_datos_fiscales
INSERT INTO Proveedores_datos_fiscales (id_dato_fiscal, id_proveedor, rfc, nombre_fiscal, regimen_fiscal, direccion_fiscal, codigo_postal, email_facturacion) VALUES
(1, 1001, 'CAM920311K90', 'Comercializadora de Aceros Monterrey S.A. de C.V.', '601 - General de Ley Personas Morales', 'Av. Félix U. Gómez 3200, Monterrey, N.L.', '64500', 'facturas@acerosmonterrey.com'),
(2, 1002, 'PPI040815AB3', 'Pinturas y Polvos Industriales S.A. de C.V.', '601 - General de Ley Personas Morales', 'Parque Industrial Ramos Arizpe Lote 4, Coah.', '25900', 'cfdi@recubrimientosnorte.mx'),
(3, 1003, 'MCD110520TH8', 'Metales del Centro Distribuciones S.A.', '601 - General de Ley Personas Morales', 'Acceso III No. 14, Zona Industrial Benito Juárez, Qro.', '76120', 'pagos@metalescentro.com'),
(4, 1004, 'STS160910PR7', 'Suministros Técnicos de Soldadura S. de R.L.', '601 - General de Ley Personas Morales', 'Periférico Poniente Km 34, Mérida, Yuc.', '97115', 'cobranza@gasessoldaduras.mx');

-- 14. Proveedores_pedidos
INSERT INTO Proveedores_pedidos (id_folio, id_proveedor, id_codigo, id_pedido, cantidad_solicitada, cantidad_recibida, fecha_recepcion) VALUES
(2001, 1001, 2, 401, 45.00, 45.00, '2026-09-09'),
(2002, 1002, 4, 401, 120.00, 120.00, '2026-09-12'),
(2003, 1001, 8, 401, 8.00, 4.00, '2026-09-25'),
(2004, 1004, 6, 401, 10.00, 0.00, NULL);

-- 15. Proveedores_facturas
INSERT INTO Proveedores_facturas (id_factura_proveedor, id_folio, detalle_factura) VALUES
(3001, 2001, 'Factura F-ACM-9982 por 45 tramos de perfil PTR 2x2. Monto: $27,144.00 MXN. Pagada.'),
(3002, 2002, 'Factura A-54120 por 120 kg de polvo electrostático gris. Monto: $15,312.00 MXN. Pagada.'),
(3003, 2003, 'Factura F-ACM-10115 por 8 placas de acero A-36. Monto: $32,480.00 MXN. Pendiente de Pago.');

-- 16. Factura_cabecero
INSERT INTO Factura_cabecero (id_factura, id_pedido, id_dato_fiscal, monto_total, fecha_emision) VALUES
(701, 402, 2, 56260.00, '2026-09-29 11:30:00'),
(702, 401, 1, 72500.00, '2026-09-08 09:45:00');

-- 17. Factura_detalle
INSERT INTO Factura_detalle (id_factura_detalle, id_factura, id_codigo, precio_unitario, descuento) VALUES
(801, 701, 1, 1940.00, 0.00),
(802, 702, 3, 62500.00, 0.00);
