/**
 * ERP Aplication - Relational Initial Mock Data (Seeders)
 * Complete interconnected fixtures representing all 16 tables from the database diagram.
 */
const initialMockData = {
  clientes: [
    {
      id_cliente: 1,
      nombre_comercial: "Industrias Metálicas del Norte",
      razon_social: "Industrias Metálicas del Norte S.A. de C.V.",
      email: "contacto@metalnorte.mx",
      telefono: "+52 (81) 8345-8900",
      tipo_cliente: "Corporativo",
      prioridad: "Alta",
      fecha_registro: "2026-01-15",
      estado: "Activo"
    },
    {
      id_cliente: 2,
      nombre_comercial: "Comercializadora San Ángel",
      razon_social: "Comercializadora San Ángel S. de R.L. de C.V.",
      email: "ventas@sanangel.com.mx",
      telefono: "+52 (55) 5543-1289",
      tipo_cliente: "Mayorista",
      prioridad: "Media",
      fecha_registro: "2026-02-10",
      estado: "Activo"
    },
    {
      id_cliente: 3,
      nombre_comercial: "Distribuidora Bajío Express",
      razon_social: "Distribuidora Bajío Express S.A. de C.V.",
      email: "logistica@bajioexpress.com",
      telefono: "+52 (477) 712-4455",
      tipo_cliente: "Mayorista",
      prioridad: "Alta",
      fecha_registro: "2026-02-28",
      estado: "Activo"
    },
    {
      id_cliente: 4,
      nombre_comercial: "Diseños Creativos Prisma",
      razon_social: "Prisma Publicidad y Diseño S.C.",
      email: "administracion@prismadiseno.com",
      telefono: "+52 (33) 3615-9920",
      tipo_cliente: "Minorista",
      prioridad: "Baja",
      fecha_registro: "2026-03-05",
      estado: "Activo"
    },
    {
      id_cliente: 5,
      nombre_comercial: "Grupo Constructor Vanguardia",
      razon_social: "Vanguardia Estructural S.A. de C.V.",
      email: "proyectos@vanguardiaconst.mx",
      telefono: "+52 (55) 5280-3344",
      tipo_cliente: "Corporativo",
      prioridad: "Alta",
      fecha_registro: "2026-03-12",
      estado: "Activo"
    },
    {
      id_cliente: 6,
      nombre_comercial: "Empaques Ecológicos de México",
      razon_social: "Empaques Verdes Sustentables S.A.P.I.",
      email: "info@empaquesverdes.mx",
      telefono: "+52 (222) 249-8800",
      tipo_cliente: "Mayorista",
      prioridad: "Media",
      fecha_registro: "2026-03-20",
      estado: "Activo"
    }
  ],

  clientes_datos_fiscales: [
    {
      id_fiscal: 1,
      id_cliente: 1,
      rfc: "IMN890514AA2",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "64000",
      direccion_fiscal: "Av. Constitución 1450, Col. Centro, Monterrey, N.L.",
      uso_cfdi: "G01 - Adquisición de mercancías"
    },
    {
      id_fiscal: 2,
      id_cliente: 2,
      rfc: "CSA150820KL4",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "01000",
      direccion_fiscal: "Av. Insurgentes Sur 2453, San Ángel, CDMX",
      uso_cfdi: "G03 - Gastos en general"
    },
    {
      id_fiscal: 3,
      id_cliente: 3,
      rfc: "DBE200115RT8",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "37000",
      direccion_fiscal: "Blvd. Adolfo López Mateos 1802, León, Gto.",
      uso_cfdi: "G01 - Adquisición de mercancías"
    },
    {
      id_fiscal: 4,
      id_cliente: 4,
      rfc: "PPD180410HJ1",
      regimen_fiscal: "603 - Personas Morales con Fines no Lucrativos",
      codigo_postal: "44100",
      direccion_fiscal: "Calle López Cotilla 820, Col. Americana, Guadalajara, Jal.",
      uso_cfdi: "G03 - Gastos en general"
    },
    {
      id_fiscal: 5,
      id_cliente: 5,
      rfc: "VES120930MN5",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "11560",
      direccion_fiscal: "Campos Elíseos 400, Polanco, CDMX",
      uso_cfdi: "I01 - Construcciones"
    },
    {
      id_fiscal: 6,
      id_cliente: 6,
      rfc: "EVS2202029B3",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "72000",
      direccion_fiscal: "Parque Industrial FINSA Lote 12, Puebla, Pue.",
      uso_cfdi: "G01 - Adquisición de mercancías"
    }
  ],

  cotizaciones: [
    {
      id_cotizacion: 101,
      id_cliente: 1,
      fecha_emision: "2026-09-01",
      fecha_vencimiento: "2026-10-01",
      subtotal: 125000.00,
      iva: 20000.00,
      total: 145000.00,
      estado: "Aprobada",
      notas: "Estructuras de soporte metálico calibre 14 con pintura horneada."
    },
    {
      id_cotizacion: 102,
      id_cliente: 2,
      fecha_emision: "2026-09-08",
      fecha_vencimiento: "2026-10-08",
      subtotal: 48500.00,
      iva: 7760.00,
      total: 56260.00,
      estado: "Aprobada",
      notas: "Lote de exhibidores modulares de acrílico reforzado."
    },
    {
      id_cotizacion: 103,
      id_cliente: 3,
      fecha_emision: "2026-09-15",
      fecha_vencimiento: "2026-10-15",
      subtotal: 82000.00,
      iva: 13120.00,
      total: 95120.00,
      estado: "Enviada",
      notas: "Cajas reforzadas con recubrimiento hidrofóbico personalizado."
    },
    {
      id_cotizacion: 104,
      id_cliente: 4,
      fecha_emision: "2026-09-20",
      fecha_vencimiento: "2026-10-20",
      subtotal: 18200.00,
      iva: 2912.00,
      total: 21112.00,
      estado: "Borrador",
      notas: "Material promocional de lanzamiento edición primavera."
    },
    {
      id_cotizacion: 105,
      id_cliente: 5,
      fecha_emision: "2026-09-22",
      fecha_vencimiento: "2026-10-22",
      subtotal: 210000.00,
      iva: 33600.00,
      total: 243600.00,
      estado: "Rechazada",
      notas: "Requiere ajuste en los tiempos de entrega pactados."
    },
    {
      id_cotizacion: 106,
      id_cliente: 6,
      fecha_emision: "2026-09-25",
      fecha_vencimiento: "2026-10-25",
      subtotal: 64000.00,
      iva: 10240.00,
      total: 74240.00,
      estado: "Enviada",
      notas: "Pallets biodegradables de pulpa moldeada."
    }
  ],

  propuestas_diseno: [
    {
      id_propuesta: 201,
      id_cotizacion: 101,
      version: "v1.0",
      archivo_diseno: "planos_estructura_v1.pdf",
      descripcion_cambios: "Propuesta base: Perfil estructural estándar 2x2 pulg.",
      costo_adicional: 0.00,
      fecha_creacion: "2026-09-02"
    },
    {
      id_propuesta: 202,
      id_cotizacion: 101,
      version: "v2.0 Final",
      archivo_diseno: "planos_estructura_v2_reforzada.pdf",
      descripcion_cambios: "Refuerzo angular interior en esquinas solicitado por cliente.",
      costo_adicional: 5000.00,
      fecha_creacion: "2026-09-04"
    },
    {
      id_propuesta: 203,
      id_cotizacion: 102,
      version: "v1.1",
      archivo_diseno: "render_exhibidor_acrilico.pdf",
      descripcion_cambios: "Biselado perimetral y ranura frontal para etiquetas de precio.",
      costo_adicional: 1200.00,
      fecha_creacion: "2026-09-10"
    },
    {
      id_propuesta: 204,
      id_cotizacion: 103,
      version: "v1.0",
      archivo_diseno: "troquel_caja_hidrofobica.pdf",
      descripcion_cambios: "Diseño de suaje autoarmable de fondo automático.",
      costo_adicional: 0.00,
      fecha_creacion: "2026-09-16"
    },
    {
      id_propuesta: 205,
      id_cotizacion: 105,
      version: "v1.0",
      archivo_diseno: "memoria_calculo_vanguardia.dwg",
      descripcion_cambios: "Cálculo de cargas estáticas y dimensionamiento.",
      costo_adicional: 15000.00,
      fecha_creacion: "2026-09-22"
    }
  ],

  aprobaciones_cotizaciones: [
    {
      id_aprobacion: 301,
      id_cotizacion: 101,
      supervisor: "Ing. Roberto Garza",
      estado_aprobacion: "Aprobada",
      observaciones: "Propuesta v2.0 aprobada técnica y financieramente. Margen del 38%.",
      fecha_evaluacion: "2026-09-05"
    },
    {
      id_aprobacion: 302,
      id_cotizacion: 102,
      supervisor: "Lic. Mariana Valdés",
      estado_aprobacion: "Aprobada",
      observaciones: "Condiciones de crédito a 30 días autorizadas por gerencia.",
      fecha_evaluacion: "2026-09-11"
    },
    {
      id_aprobacion: 303,
      id_cotizacion: 103,
      supervisor: "Ing. Roberto Garza",
      estado_aprobacion: "Pendiente",
      observaciones: "Esperando confirmación de disponibilidad de resina hidrofóbica con proveedor.",
      fecha_evaluacion: "2026-09-18"
    },
    {
      id_aprobacion: 304,
      id_cotizacion: 105,
      supervisor: "Lic. Mariana Valdés",
      estado_aprobacion: "Rechazada",
      observaciones: "El cliente solicitó entrega en 5 días naturales, capacidad no disponible en taller.",
      fecha_evaluacion: "2026-09-23"
    },
    {
      id_aprobacion: 305,
      id_cotizacion: 106,
      supervisor: "Ing. Roberto Garza",
      estado_aprobacion: "Pendiente",
      observaciones: "En revisión de costos de flete foráneo.",
      fecha_evaluacion: "2026-09-26"
    }
  ],

  pedidos: [
    {
      id_pedido: 401,
      id_cotizacion: 101,
      id_cliente: 1,
      fecha_pedido: "2026-09-06",
      fecha_compromiso: "2026-10-15",
      total: 145000.00,
      estado: "En Producción",
      notas: "Entrega en planta Apodaca con maniobra incluida."
    },
    {
      id_pedido: 402,
      id_cotizacion: 102,
      id_cliente: 2,
      fecha_pedido: "2026-09-12",
      fecha_compromiso: "2026-10-05",
      total: 56260.00,
      estado: "Terminado",
      notas: "Embalaje individual con película protectora estirable."
    },
    {
      id_pedido: 403,
      id_cotizacion: 101,
      id_cliente: 1,
      fecha_pedido: "2026-09-20",
      fecha_compromiso: "2026-10-25",
      total: 78500.00,
      estado: "En Espera",
      notas: "Segunda fase de soportes para nave industrial C."
    }
  ],

  ordenes_trabajo: [
    {
      id_orden: 501,
      id_pedido: 401,
      fecha_emision: "2026-09-07",
      fecha_inicio: "2026-09-10",
      fecha_estimada_fin: "2026-10-10",
      instrucciones_tecnicas: "Corte láser de perfiles tubulares, soldadura MIG según plano v2.0, desengrase y aplicación de pintura horneada electrostática RAL 7016.",
      estado_avance: "En Proceso",
      operario_asignado: "Carlos Domínguez (Maestro Soldador)",
      porcentaje_avance: 65
    },
    {
      id_orden: 502,
      id_pedido: 402,
      fecha_emision: "2026-09-13",
      fecha_inicio: "2026-09-14",
      fecha_estimada_fin: "2026-09-28",
      instrucciones_tecnicas: "Termoformado de lámina acrílica de 4mm, pulido de cantos a la flama y ensamble de bisagras de policarbonato.",
      estado_avance: "Listo",
      operario_asignado: "Eduardo Mendoza (Técnico CNC)",
      porcentaje_avance: 100
    },
    {
      id_orden: 503,
      id_pedido: 401,
      fecha_emision: "2026-09-21",
      fecha_inicio: "2026-09-25",
      fecha_estimada_fin: "2026-10-18",
      instrucciones_tecnicas: "Maquinado de placas base de anclaje de 1/2 pulgada con perforaciones avellanadas de 3/4 pulg.",
      estado_avance: "Control de Calidad",
      operario_asignado: "Carlos Domínguez (Maestro Soldador)",
      porcentaje_avance: 85
    },
    {
      id_orden: 504,
      id_pedido: 403,
      fecha_emision: "2026-09-26",
      fecha_inicio: "2026-10-01",
      fecha_estimada_fin: "2026-10-22",
      instrucciones_tecnicas: "Corte y habilitado de vigas IPR 8x4 para rigidización transversal.",
      estado_avance: "Pendiente",
      operario_asignado: "Sin Asignar",
      porcentaje_avance: 0
    }
  ],

  compras_logistica: [
    {
      id_compra: 601,
      id_orden: 501,
      insumo_descripcion: "Tubo estructural PTR 2x2 pulg Calibre 14 (Tramos de 6m)",
      proveedor: "Aceros y Perfiles Monterrey",
      cantidad: 45,
      unidad_medida: "Piezas",
      estado_entrega: "Recibido",
      fecha_esperada: "2026-09-09",
      notas_entrega: "Ingresado en Almacén General con remisión REM-4491."
    },
    {
      id_compra: 602,
      id_orden: 501,
      insumo_descripcion: "Pintura en polvo electrostática Gris Grafito RAL 7016",
      proveedor: "Recubrimientos Químicos del Norte",
      cantidad: 120,
      unidad_medida: "Kilogramos",
      estado_entrega: "Recibido",
      fecha_esperada: "2026-09-12",
      notas_entrega: "Almacenado en cuarto climatizado de polvos."
    },
    {
      id_compra: 603,
      id_orden: 503,
      insumo_descripcion: "Placa de acero A-36 espesor 1/2 pulgada",
      proveedor: "Aceros y Perfiles Monterrey",
      cantidad: 8,
      unidad_medida: "Hojas",
      estado_entrega: "En Tránsito",
      fecha_esperada: "2026-10-02",
      notas_entrega: "En ruta de entrega con fletera Castores."
    },
    {
      id_compra: 604,
      id_orden: 504,
      insumo_descripcion: "Viga estructural IPR 8x4 tramos 12m",
      proveedor: "Metales Industriales del Centro",
      cantidad: 6,
      unidad_medida: "Tramos",
      estado_entrega: "Pendiente",
      fecha_esperada: "2026-10-06",
      notas_entrega: "Orden de compra enviada, pendiente pago de anticipo."
    },
    {
      id_compra: 605,
      id_orden: 501,
      insumo_descripcion: "Soldadura microalambre ER70S-6 rollo 15kg",
      proveedor: "Gases y Soldaduras Peninsulares",
      cantidad: 10,
      unidad_medida: "Rollos",
      estado_entrega: "Retrasado",
      fecha_esperada: "2026-09-24",
      notas_entrega: "El proveedor reporta desabasto nacional, fecha reprogramada al 03 de octubre."
    }
  ],

  facturas: [
    {
      id_factura: 701,
      id_pedido: 402,
      id_cliente: 2,
      folio_fiscal: "FAC-2026-0089",
      uuid_sat: "8A4B3C2D-1E0F-4A9B-8C7D-6E5F4A3B2C1D",
      fecha_emision: "2026-09-29",
      metodo_pago: "PUE - Pago en una sola exhibición",
      forma_pago: "03 - Transferencia electrónica de fondos",
      subtotal: 48500.00,
      descuento: 0.00,
      iva: 7760.00,
      monto_total: 56260.00,
      estado: "Emitida",
      notas: "Facturación por lote completo de exhibidores modulares."
    },
    {
      id_factura: 702,
      id_pedido: 401,
      id_cliente: 1,
      folio_fiscal: "FAC-2026-0085",
      uuid_sat: "3F2E1D0C-9B8A-4A7C-6D5E-4F3A2B1C0D9E",
      fecha_emision: "2026-09-08",
      metodo_pago: "PPD - Pago en parcialidades o diferido",
      forma_pago: "99 - Por definir",
      subtotal: 62500.00,
      descuento: 0.00,
      iva: 10000.00,
      monto_total: 72500.00,
      estado: "Pagada",
      notas: "Anticipo 50% correspondiente al pedido 401."
    }
  ],

  factura_detalle: [
    {
      id_detalle: 801,
      id_factura: 701,
      id_producto: 1,
      codigo: "PRD-EXH-01",
      descripcion: "Exhibidor Modular de Acrílico Reforzado 4mm termoformado",
      cantidad: 25,
      precio_unitario: 1940.00,
      descuento: 0.00,
      importe: 48500.00
    },
    {
      id_detalle: 802,
      id_factura: 702,
      id_producto: 3,
      codigo: "PRD-EST-03",
      descripcion: "Anticipo 50% de Fabricación Estructuras Metálicas Nave Industrial",
      cantidad: 1,
      precio_unitario: 62500.00,
      descuento: 0.00,
      importe: 62500.00
    }
  ],

  productos: [
    {
      id_producto: 1,
      codigo: "PRD-EXH-01",
      descripcion: "Exhibidor Modular Acrílico 4mm",
      tipo: "Producto Terminado",
      unidad_medida: "Pieza",
      precio_unitario: 1940.00,
      categoria: "Exhibición Comercial"
    },
    {
      id_producto: 2,
      codigo: "INS-PTR-14",
      descripcion: "Perfil Tubular PTR 2x2 pulg Cal. 14",
      tipo: "Materia Prima",
      unidad_medida: "Pieza",
      precio_unitario: 680.00,
      categoria: "Metales y Estructuras"
    },
    {
      id_producto: 3,
      codigo: "PRD-EST-03",
      descripcion: "Estructura de Soporte Metálico Especial",
      tipo: "Producto Terminado",
      unidad_medida: "Lote",
      precio_unitario: 125000.00,
      categoria: "Estructuras Pesadas"
    },
    {
      id_producto: 4,
      codigo: "INS-PIN-7016",
      descripcion: "Pintura Electrostática RAL 7016 Gris",
      tipo: "Insumo",
      unidad_medida: "Kg",
      precio_unitario: 145.00,
      categoria: "Acabados y Pinturas"
    },
    {
      id_producto: 5,
      codigo: "INS-LAM-ACR",
      descripcion: "Lámina Acrílica Cristal 1.20 x 2.40m 4mm",
      tipo: "Materia Prima",
      unidad_medida: "Hoja",
      precio_unitario: 1280.00,
      categoria: "Plásticos y Polímeros"
    },
    {
      id_producto: 6,
      codigo: "INS-MIC-06",
      descripcion: "Rollo Microalambre ER70S-6 15Kg",
      tipo: "Insumo",
      unidad_medida: "Rollo",
      precio_unitario: 890.00,
      categoria: "Consumibles de Taller"
    },
    {
      id_producto: 7,
      codigo: "SRV-CRT-LSR",
      descripcion: "Servicio de Corte Láser CNC por hora",
      tipo: "Servicio",
      unidad_medida: "Hora",
      precio_unitario: 950.00,
      categoria: "Maquinado"
    },
    {
      id_producto: 8,
      codigo: "INS-PLC-A36",
      descripcion: "Placa Acero A-36 1/2 pulgada 4x8 pies",
      tipo: "Materia Prima",
      unidad_medida: "Hoja",
      precio_unitario: 4200.00,
      categoria: "Metales y Estructuras"
    }
  ],

  inventario: [
    {
      id_inventario: 901,
      id_producto: 1,
      existencias: 8,
      stock_minimo: 5,
      stock_maximo: 30,
      merma: 1,
      ubicacion: "Pasillo B - Rack 03",
      ultima_actualizacion: "2026-09-29 14:30"
    },
    {
      id_inventario: 902,
      id_producto: 2,
      existencias: 14,
      stock_minimo: 20,
      stock_maximo: 80,
      merma: 3,
      ubicacion: "Patio Metales - Casilla 01",
      ultima_actualizacion: "2026-09-28 10:15"
    },
    {
      id_inventario: 903,
      id_producto: 3,
      existencias: 2,
      stock_minimo: 1,
      stock_maximo: 5,
      merma: 0,
      ubicacion: "Área de Embarque - Bahía 2",
      ultima_actualizacion: "2026-09-25 16:45"
    },
    {
      id_inventario: 904,
      id_producto: 4,
      existencias: 15,
      stock_minimo: 40,
      stock_maximo: 200,
      merma: 5,
      ubicacion: "Almacén Químicos - Estante 4",
      ultima_actualizacion: "2026-09-27 11:20"
    },
    {
      id_inventario: 905,
      id_producto: 5,
      existencias: 28,
      stock_minimo: 10,
      stock_maximo: 50,
      merma: 2,
      ubicacion: "Pasillo C - Estante 08",
      ultima_actualizacion: "2026-09-29 09:00"
    },
    {
      id_inventario: 906,
      id_producto: 6,
      existencias: 3,
      stock_minimo: 8,
      stock_maximo: 30,
      merma: 0,
      ubicacion: "Cuarto Herramientas - Gaveta 12",
      ultima_actualizacion: "2026-09-24 18:00"
    },
    {
      id_inventario: 907,
      id_producto: 8,
      existencias: 4,
      stock_minimo: 5,
      stock_maximo: 25,
      merma: 1,
      ubicacion: "Patio Metales - Plataforma A",
      ultima_actualizacion: "2026-09-26 12:40"
    }
  ],

  proveedores: [
    {
      id_proveedor: 1001,
      nombre_comercial: "Aceros y Perfiles Monterrey",
      razon_social: "Comercializadora de Aceros Monterrey S.A. de C.V.",
      contacto_nombre: "Ing. Jorge Salinas Garza",
      email: "jsalinas@acerosmonterrey.com",
      telefono: "+52 (81) 8192-3000",
      direccion: "Av. Félix U. Gómez 3200, Monterrey, N.L.",
      categoria: "Metales y Siderurgia"
    },
    {
      id_proveedor: 1002,
      nombre_comercial: "Recubrimientos Químicos del Norte",
      razon_social: "Pinturas y Polvos Industriales S.A. de C.V.",
      contacto_nombre: "Lic. Laura Escamilla",
      email: "lescamilla@recubrimientosnorte.mx",
      telefono: "+52 (844) 438-1200",
      direccion: "Parque Industrial Ramos Arizpe Lote 4, Coah.",
      categoria: "Pinturas y Acabados"
    },
    {
      id_proveedor: 1003,
      nombre_comercial: "Metales Industriales del Centro",
      razon_social: "Metales del Centro Distribuciones S.A.",
      contacto_nombre: "Ing. Fernando Morales",
      email: "fmorales@metalescentro.com",
      telefono: "+52 (442) 211-9870",
      direccion: "Acceso III No. 14, Zona Industrial Benito Juárez, Qro.",
      categoria: "Metales y Siderurgia"
    },
    {
      id_proveedor: 1004,
      nombre_comercial: "Gases y Soldaduras Peninsulares",
      razon_social: "Suministros Técnicos de Soldadura S. de R.L.",
      contacto_nombre: "C.P. Daniela Fuentes",
      email: "ventas@gasessoldaduras.mx",
      telefono: "+52 (999) 940-5522",
      direccion: "Periférico Poniente Km 34, Mérida, Yuc.",
      categoria: "Consumibles Industriales"
    }
  ],

  proveedores_datos_fiscales: [
    {
      id_fiscal_prov: 1,
      id_proveedor: 1001,
      rfc: "CAM920311K90",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "64500",
      banco: "BBVA Bancomer",
      clabe_interbancaria: "012580001928374651"
    },
    {
      id_fiscal_prov: 2,
      id_proveedor: 1002,
      rfc: "PPI040815AB3",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "25900",
      banco: "Santander",
      clabe_interbancaria: "014580002819384756"
    },
    {
      id_fiscal_prov: 3,
      id_proveedor: 1003,
      rfc: "MCD110520TH8",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "76120",
      banco: "Banorte",
      clabe_interbancaria: "072580009988776655"
    },
    {
      id_fiscal_prov: 4,
      id_proveedor: 1004,
      rfc: "STS160910PR7",
      regimen_fiscal: "601 - General de Ley Personas Morales",
      codigo_postal: "97115",
      banco: "Citibanamex",
      clabe_interbancaria: "002580003344556677"
    }
  ],

  proveedores_pedidos: [
    {
      id_pedido_prov: 2001,
      id_proveedor: 1001,
      id_producto: 2,
      folio_oc: "OC-2026-0045",
      fecha_orden: "2026-09-02",
      cantidad_solicitada: 45,
      cantidad_recibida: 45,
      precio_unitario: 520.00,
      total_compra: 23400.00,
      estado: "Completo"
    },
    {
      id_pedido_prov: 2002,
      id_proveedor: 1002,
      id_producto: 4,
      folio_oc: "OC-2026-0046",
      fecha_orden: "2026-09-08",
      cantidad_solicitada: 120,
      cantidad_recibida: 120,
      precio_unitario: 110.00,
      total_compra: 13200.00,
      estado: "Completo"
    },
    {
      id_pedido_prov: 2003,
      id_proveedor: 1001,
      id_producto: 8,
      folio_oc: "OC-2026-0050",
      fecha_orden: "2026-09-22",
      cantidad_solicitada: 8,
      cantidad_recibida: 4,
      precio_unitario: 3500.00,
      total_compra: 28000.00,
      estado: "Parcial"
    },
    {
      id_pedido_prov: 2004,
      id_proveedor: 1004,
      id_producto: 6,
      folio_oc: "OC-2026-0053",
      fecha_orden: "2026-09-23",
      cantidad_solicitada: 10,
      cantidad_recibida: 0,
      precio_unitario: 720.00,
      total_compra: 7200.00,
      estado: "Pendiente"
    }
  ],

  proveedores_facturas: [
    {
      id_factura_prov: 3001,
      id_proveedor: 1001,
      id_pedido_prov: 2001,
      folio: "F-ACM-9982",
      fecha_emision: "2026-09-04",
      monto_total: 27144.00,
      estado: "Pagada",
      fecha_pago: "2026-09-18"
    },
    {
      id_factura_prov: 3002,
      id_proveedor: 1002,
      id_pedido_prov: 2002,
      folio: "A-54120",
      fecha_emision: "2026-09-10",
      monto_total: 15312.00,
      estado: "Pagada",
      fecha_pago: "2026-09-24"
    },
    {
      id_factura_prov: 3003,
      id_proveedor: 1001,
      id_pedido_prov: 2003,
      folio: "F-ACM-10115",
      fecha_emision: "2026-09-25",
      monto_total: 32480.00,
      estado: "Pendiente de Pago",
      fecha_pago: null
    }
  ]
};

window.initialMockData = initialMockData;
