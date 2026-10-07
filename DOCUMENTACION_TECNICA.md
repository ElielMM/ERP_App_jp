# Documentación Técnica del Sistema ERP Industrial y Comercial

> **Versión:** 2.0.0  
> **Arquitectura:** Híbrida (PHP Backend RESTful + Vanilla JS Modular SPA + MariaDB Relacional)  
> **Fecha de Actualización:** Octubre 2026  
> **Estado:** Conectado a Base de Datos en Producción / Local  

---

## 1. Visión General del Proyecto

El **Sistema ERP** es una plataforma integral de gestión empresarial diseñada para industrias manufactureras, talleres de producción y empresas comerciales. Su arquitectura unificada permite administrar todo el ciclo de vida del negocio: desde la prospección y cotización con clientes, pasando por diseño técnico, aprobación de supervisión, formalización de pedidos, fabricación en taller (Kanban), gestión de compras de insumos, recepción en almacén, hasta la facturación fiscal (CFDI) y monitoreo ejecutivo en tiempo real.

### Objetivos Clave
1. **Trazabilidad de Punta a Punta**: Conectar comercialización (Ventas) con ejecución operativa (Producción) y control financiero (Facturación y Proveedores).
2. **Arquitectura Ligera y Autónoma**: Cero dependencias pesadas en frontend (sin React/Angular/Vue compilados obligatorios); utiliza Vanilla JS moderno (ES6+), Tailwind CSS vía CDN y un motor de enrutamiento hash reactivo.
3. **Resiliencia de Datos Dual**: Capacidad para operar conectado directamente a la base de datos MariaDB/MySQL mediante APIs RESTful en PHP, manteniendo un espejo reactivo local (`localStorage` / Mock DB) para tolerancia a fallas de red.
4. **Cumplimiento Estricto de Estándares**: Gobernanza técnica basada en [`estandaresYnomenclatura.md`](./estandaresYnomenclatura.md), garantizando código limpio, nomenclatura homogénea y máxima privacidad y seguridad en el manejo de errores.

---

## 2. Arquitectura del Sistema

```mermaid
graph TD
    subgraph Cliente ["Capa Cliente (Navegador Web)"]
        UI["Interfaz SPA (HTML5 + Tailwind CSS)"]
        Router["Hash Router (Router.js)"]
        Modules["Módulos JS (Ventas, Producción, Facturación, Inventario, Proveedores, Dashboard)"]
        ErrorFront["GestorErrores.js (Toasts & Alertas)"]
        Storage["Storage.js (LocalStorage Cache)"]
        ClientAPI["API Client (assets/js/api.js)"]
    end

    subgraph ServidorWeb ["Capa Backend (Servidor Web & PHP)"]
        Entry["index.php / includes/*"]
        APIs["Micro-Controladores REST (/api/*.php)"]
        CORS["CORS & JSON Helpers (config/cors.php)"]
        ErrorBack["GestorErrores.php (Manejo de Errores & Logging)"]
        DBConn["Database Singleton (config/database.php)"]
    end

    subgraph Persistencia ["Capa de Persistencia"]
        MariaDB[("MariaDB / MySQL\n(erp_sistema)")]
        Vistas[("Vistas Estandarizadas\n(snake_case plural)")]
        ServerLogs[("error_log del Servidor")]
    end

    UI --> Router
    Router --> Modules
    Modules --> ErrorFront
    Modules --> Storage
    Modules --> ClientAPI

    ClientAPI -->|HTTP REST JSON| APIs
    APIs --> CORS
    APIs --> ErrorBack
    APIs --> DBConn
    DBConn -->|PDO Unix Socket / TCP| MariaDB
    MariaDB --> Vistas
    ErrorBack -->|Registro Privado| ServerLogs
```

### Componentes Principales:
- **Frontend SPA (Single Page Application)**: El archivo raíz `index.php` (o `index.html`) inicializa el contenedor `<div id="app-content">`. El enrutador [`assets/js/router.js`](./assets/js/router.js) escucha los cambios de hash en la URL (ej. `#ventas/clientes`, `#produccion/kanban`) e inyecta dinámicamente las vistas sin recargar la página.
- **Backend Micro-APIs**: Ubicados en el directorio `/api/`. Cada archivo PHP actúa como un controlador RESTful autónomo para una entidad (`clientes.php`, `pedidos.php`, `ordenes.php`, etc.), respondiendo exclusivamente en JSON estructurado.
- **Conector de Base de Datos PDO Singleton**: [`config/database.php`](./config/database.php) mantiene una sola instancia de conexión activa, optimizando el uso de descriptores de conexión y soportando tanto sockets UNIX (`/var/lib/mysql/mysql.sock`) como conexiones TCP/IP (`localhost:3306`).

---

## 3. Pila Tecnológica (Tech Stack)

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Frontend Runtime** | Vanilla JavaScript (ES6+ modular) | Lógica de vistas, validaciones reactivas, cálculos en memoria y consumo de APIs. |
| **Frontend UI/CSS** | Tailwind CSS (CDN) + CSS Corporativo | Maquetación responsiva basada en código de colores por área funcional. |
| **Iconografía** | Feather / Lucide SVG Icons | Iconos vectoriales nativos embebidos (`assets/js/icons.js`). |
| **Backend Runtime** | PHP 8.0+ Nativo | Microcontroladores de API RESTful con soporte de tipado estricto. |
| **Acceso a Datos** | PHP Data Objects (PDO) | Capa de abstracción segura con sentencias preparadas contra inyección SQL. |
| **Base de Datos** | MariaDB 10.4+ / MySQL 8.0+ | Motor de almacenamiento relacional InnoDB con transacciones ACID completas. |
| **Codificación** | UTF-8 MB4 (`utf8mb4_unicode_ci`) | Compatibilidad completa con caracteres en español, acentos, eñes y emojis. |

---

## 4. Modelo de Datos y Esquema Relacional

La base de datos `erp_sistema` está compuesta por **17 tablas relacionales** con integridad referencial estricta mediante claves foráneas y cascadas automáticas.

```mermaid
erDiagram
    Clientes ||--o{ Clientes_datos_fiscales : "posee (1:N)"
    Clientes ||--o{ Cotizaciones : "solicita"
    Clientes ||--o{ Pedidos : "pertenece"
    Cotizaciones ||--o| Aprobaciones : "evaluada en (1:1)"
    Cotizaciones ||--o{ Propuestas_Diseno : "incluye"
    Cotizaciones ||--o| Pedidos : "origina (1:1)"
    Pedidos ||--o{ Ordenes_Trabajo : "detona"
    Pedidos ||--o{ Factura_cabecero : "facturado en"
    Ordenes_Trabajo ||--o{ Produccion : "avanza"
    Ordenes_Trabajo ||--o{ Compras_Logistica : "requiere"
    Productos ||--o| Productos_inventario : "controla (1:1)"
    Productos ||--o{ Proveedores_pedidos : "suministrado en"
    Productos ||--o{ Factura_detalle : "partida"
    Proveedores ||--o{ Proveedores_datos_fiscales : "posee (1:N)"
    Proveedores ||--o{ Proveedores_pedidos : "recibe OC"
    Proveedores_pedidos ||--o| Proveedores_facturas : "respalda (1:1)"
    Factura_cabecero ||--o{ Factura_detalle : "contiene (1:N)"
    Clientes_datos_fiscales ||--o{ Factura_cabecero : "emite a"
```

### 4.1 Módulos Relacionales

#### A. Ventas y Clientes
1. **`Clientes`**: Directorio comercial de clientes activos (`id_cliente`, `nombre`, `email`, `telefono`, `tipo_cliente`, `prioridad`, `activo`).
2. **`Clientes_datos_fiscales`**: Información fiscal para facturación ante el SAT.
   - Campo clave: `tipo_persona` (`ENUM('Fisica', 'Moral')`).
   - Reglas: **Persona Física** (RFC de 13 caracteres, ej. `MESC850714HN9`) y **Persona Moral** (RFC de 12 caracteres, ej. `IMN890514AA2`).
   - `regimen_fiscal`, `uso_cfdi`, `direccion_fiscal`, `codigo_postal`, `email_facturacion`.
3. **`Cotizaciones`**: Propuestas comerciales (`id_cotizacion`, `id_cliente`, `fecha_solicitud`, `estado`).
4. **`Propuestas_Diseno`**: Planos, maquetas y especificaciones técnicas (`id_diseno`, `id_cotizacion`, `version`, `detalles`).
5. **`Aprobaciones`**: Dictamen técnico emitido por supervisión (`id_aprobacion`, `id_cotizacion`, `resultado`, `observaciones`, `fecha_evaluacion`).
6. **`Pedidos`**: Contratos comerciales formalizados tras la aprobación (`id_pedido`, `id_cotizacion`, `id_cliente`, `fecha_aprobacion`, `estado`).

#### B. Producción y Logística
7. **`Ordenes_Trabajo`**: Órdenes de fabricación emitidas a taller (`id_orden`, `id_pedido`, `fecha_emision`, `instrucciones`).
8. **`Produccion`**: Estado actual en la línea operativa / Kanban (`id_produccion`, `id_orden`, `estado_avance`, `fecha_actualizacion`).
   - Fases: `Pendiente`, `En Proceso`, `Control de Calidad`, `Listo`.
9. **`Compras_Logistica`**: Requerimientos de suministros y materiales específicos para una OT (`id_suministro`, `id_orden`, `descripcion`, `estado_entrega`).

#### C. Catálogo e Inventario
10. **`Productos`**: Catálogo general de artículos terminados y materias primas (`id_codigo`, `descripcion`, `tipo`, `unidad_medida`, `precio_unitario`).
11. **`Productos_inventario`**: Registro físico de existencias y control de desperdicio (`id_codigo`, `existencias`, `merma`, `fecha_actualizacion`).

#### D. Proveedores Industriales
12. **`Proveedores`**: Padrón de abastecedores (`id_proveedor`, `nombre_comercial`, `telefono`, `email`, `activo`, `fecha_alta`).
13. **`Proveedores_datos_fiscales`**: RFC, banco receptor y cuenta **CLABE interbancaria** de 18 dígitos (`id_dato_fiscal`, `id_proveedor`, `rfc`, `nombre_fiscal`, `regimen_fiscal`, `direccion_fiscal`, `codigo_postal`).
14. **`Proveedores_pedidos`**: Órdenes de compra industriales (`id_folio`, `id_proveedor`, `id_codigo`, `id_pedido`, `cantidad_solicitada`, `cantidad_recibida`, `fecha_recepcion`).
15. **`Proveedores_facturas`**: Facturas y comprobantes emitidos por proveedores (`id_factura_proveedor`, `id_folio`, `detalle_factura`).

#### E. Finanzas y Facturación
16. **`Factura_cabecero`**: Encabezado del comprobante fiscal CFDI (`id_factura`, `id_pedido`, `id_dato_fiscal`, `monto_total`, `fecha_emision`).
17. **`Factura_detalle`**: Renglones y conceptos de la factura (`id_factura_detalle`, `id_factura`, `id_codigo`, `precio_unitario`, `descuento`).

### 4.2 Vistas Estandarizadas (`vistas_estandar.sql`)
Para cumplir con la convención de base de datos en `snake_case` plural sin alterar llaves foráneas originales, se implementaron 17 vistas SQL:
`clientes`, `clientes_datos_fiscales`, `cotizaciones`, `propuestas_diseno`, `aprobaciones_cotizaciones`, `pedidos`, `ordenes_trabajo`, `compras_logistica`, `productos`, `inventario`, `merma`, `proveedores`, `proveedores_datos_fiscales`, `proveedores_pedidos`, `proveedores_facturas`, `facturas_cabecero`, `facturas_detalle`.

---

## 5. Estándares de Código y Gestión de Errores

El sistema aplica de forma rigurosa los lineamientos de [`estandaresYnomenclatura.md`](./estandaresYnomenclatura.md):

### 5.1 Reglas de Nomenclatura
- **Variables y Atributos**: `camelCase` (ej. `$datosPeticion`, `$idCliente`, `clienteActual`).
- **Constantes y Variables Globales**: `UPPER_SNAKE_CASE` con prefijo obligatorio `G_` (ej. `G_API_BASE_URL`, `G_DB_HOST`, `G_ERRORES_FUNCIONALES`, `G_TIEMPO_DURACION_TOAST`).
- **Funciones y Métodos**: `camelCase` comenzando con un **verbo en infinitivo** que indica la acción realizada (ej. `obtenerTodos`, `guardarCliente`, `eliminarCotizacion`, `renderizarDirectorio`, `marcarFacturaPagada`, `calcularMetricasGenerales`).
- **Tablas y Vistas**: `snake_case` en plural.

### 5.2 Política de Seguridad y Privacidad de Errores (Sección 2.1 y 3.2)
- **Cero Exposición Técnica al Usuario**: Bajo ninguna circunstancia se retornan consultas SQL, errores nativos del motor (`SQLSTATE`), rutas internas del servidor o *stack traces* en las respuestas JSON ni en los toasts del cliente.
- **Registro Privado de Servidor**: Las excepciones capturadas por [`GestorErrores::manejarExcepcionPdo()`](./config/GestorErrores.php) se escriben en el log de errores privado del sistema operativo con el formato:
  `[TIMESTAMP] [CODIGO_ERROR] Mensaje técnico | Detalle SQLSTATE en archivo:línea`
- **Respuesta Segura al Cliente**:
  ```json
  {
      "success": false,
      "codigo_error": "ERR-DB-5001",
      "message": "Ha ocurrido un inconveniente técnico. Por favor contacte a soporte e indique el código: ERR-DB-5001",
      "data": null
  }
  ```

### 5.3 Catálogo Estándar de Códigos de Error

#### Errores Funcionales (`USR-VAL-xxx`):
- `USR-VAL-001`: Campo obligatorio no proporcionado.
- `USR-VAL-002`: Formato inválido (RFC SAT de 12 o 13 dígitos, correo electrónico, CLABE de 18 dígitos).
- `USR-VAL-003`: Longitud de caracteres fuera de rango permitido.
- `USR-VAL-004`: Valor numérico fuera de rango (cantidades <= 0, precios negativos).
- `USR-VAL-005`: Registro duplicado (RFC ya registrado, folio existente).
- `USR-VAL-006`: Fecha inválida o menor a la fecha actual permitida.

#### Errores Técnicos (`ERR-xxx-xxxx`):
- `ERR-DB-5001`: Error de conexión con el motor MariaDB/MySQL (Host inalcanzable / Timeout).
- `ERR-DB-5002`: Error de integridad referencial (restricción de clave foránea o eliminación bloqueada).
- `ERR-DB-5003`: Bloqueo o interbloqueo de transacciones concurrentes (Deadlock).
- `ERR-SYS-7002`: Recurso no encontrado (HTTP 404).
- `ERR-INT-6001`: Error de comunicación con servicio externo o PAC de facturación.

---

## 6. Referencia de la API RESTful (Backend)

Todos los endpoints se encuentran en el directorio `/api/` y responden en formato `application/json; charset=UTF-8`.

### 6.1 Catálogo de Endpoints

| Endpoint | Método | Parámetros / Body | Descripción |
| :--- | :---: | :--- | :--- |
| `/api/clientes.php` | `GET` | `?id={id}` (opcional) | Lista clientes o devuelve uno específico con sus datos fiscales. |
| `/api/clientes.php` | `POST` | `{ nombre, email, telefono, tipo_cliente, prioridad, tipo_persona, rfc, ... }` | Registra un nuevo cliente y su ficha fiscal SAT de forma atómica. |
| `/api/clientes.php` | `PUT` | `?id={id}` + JSON | Actualiza datos comerciales y fiscales. |
| `/api/clientes.php` | `DELETE` | `?id={id}` | Da de baja o elimina un cliente del sistema. |
| `/api/cotizaciones.php` | `GET` | `?id={id}` (opcional) | Lista cotizaciones activas con cliente y propuesta técnica. |
| `/api/cotizaciones.php` | `POST` | `{ id_cliente, fecha_solicitud, version, detalles }` | Crea una cotización con su propuesta de diseño asociada. |
| `/api/aprobaciones.php` | `GET` | `?id_cotizacion={id}` | Consulta el estado del dictamen de una cotización. |
| `/api/aprobaciones.php` | `POST` | `{ id_cotizacion, resultado, observaciones }` | Emite dictamen de supervisor (`Aprobada`, `Rechazada`). |
| `/api/pedidos.php` | `GET` | `?id={id}` (opcional) | Lista pedidos formalizados con cliente y cotización vinculada. |
| `/api/pedidos.php` | `POST` | `{ id_cotizacion, id_cliente }` | Convierte una cotización aprobada en pedido formal. |
| `/api/ordenes.php` | `GET` | `?id={id}` (opcional) | Lista órdenes de trabajo emitidas a taller técnico. |
| `/api/ordenes.php` | `POST` | `{ id_pedido, fecha_emision, instrucciones }` | Genera una orden de trabajo e inicializa su avance Kanban. |
| `/api/produccion.php` | `GET` | - | Retorna el listado completo para renderizar el tablero Kanban. |
| `/api/produccion.php` | `POST` | `{ id_orden, estado_avance }` | Actualiza la fase operativa (`Pendiente`, `En Proceso`, `Control de Calidad`, `Listo`). |
| `/api/compras.php` | `GET` | `?id_orden={id}` (opcional) | Consulta suministros logísticos requeridos para órdenes de trabajo. |
| `/api/compras.php` | `POST` | `{ id_orden, descripcion, estado_entrega }` | Registra una solicitud de suministro logístico. |
| `/api/productos.php` | `GET` | `?id={id}` (opcional) | Catálogo de productos e insumos con existencias y mermas. |
| `/api/productos.php` | `POST` | `{ descripcion, tipo, unidad_medida, precio_unitario, existencias }` | Agrega un producto e inicializa su stock físico. |
| `/api/inventario.php` | `POST` | `{ id_codigo, tipo_movimiento, cantidad }` | Registra movimientos de almacén (`Entrada`, `Salida`, `Merma`). |
| `/api/proveedores.php` | `GET` | `?type=directorio\|pedidos\|facturas` | Directorio con CLABE, órdenes de compra o facturas de proveedores. |
| `/api/proveedores.php` | `POST` | `{ action: 'pedido', ... }` / `{ action: 'recepcion', ... }` | Emite OC o registra recepción de mercancía en almacén. |
| `/api/facturas.php` | `GET` | `?id={id}` (opcional) | Consulta comprobantes fiscales emitidos con partidas de detalle. |
| `/api/facturas.php` | `POST` | `{ id_pedido, id_dato_fiscal, monto_total, partidas: [...] }` | Emisión atómica transaccional de cabecero y partidas de detalle. |
| `/api/dashboard.php` | `GET` | - | KPIs ejecutivos calculados en vivo vía SQL (Ventas, OTs, Stock Crítico, Funnel). |
| `/api/seed.php` | `POST` | - | Reinicializa y puebla la base de datos con fixtures realistas. |

---

## 7. Módulos de la Aplicación y Código Visual

El sistema utiliza una paleta cromática diferenciada por área operativa:

```
Ventas & Clientes:       Azul Corporativo       (#1e3a8a / var(--mod-ventas))
Producción & Logística:  Verde Industrial       (#065f46 / var(--mod-produccion))
Finanzas & Facturación:  Púrpura Fiscal         (#581c87 / var(--mod-facturacion))
Catálogo & Inventario:   Ámbar Operativo        (#b45309 / var(--mod-inventario))
Proveedores:             Vino / Borgoña         (#881337 / var(--mod-proveedores))
```

### 7.1 Módulo de Ventas y Clientes ([`assets/js/modules/ventas.js`](./assets/js/modules/ventas.js))
- **Directorio de Clientes**: Búsqueda en vivo, filtrado por tipo (`Corporativo`, `Mayorista`, `General`), visualización de prioridad (`Alta`, `Media`, `Baja`) y estado de datos fiscales.
- **Modal de Clientes y SAT**: Formulario de dos pestañas:
  - *Datos Comerciales*: Nombre/Razón Social, correo, teléfono, tipo y prioridad.
  - *Clientes_datos_fiscales*: Selector dinámico de **Persona Física** (13 caracteres RFC) vs **Persona Moral** (12 caracteres RFC), catálogo SAT de Regímenes Fiscales (ej. `601`, `612`, `626 RESICO`) y Usos de CFDI (`G01`, `G03`, `I01`, `P01`).
- **Cotizaciones & Propuestas de Diseño**: Registro de cotizaciones y maquetación de propuestas técnicas de diseño vinculadas al cliente.
- **Panel de Aprobaciones**: Bandeja de evaluación técnica donde un supervisor aprueba o rechaza cotizaciones con bitácora de observaciones.
- **Formalización de Pedidos**: Conversión inmediata de cotizaciones aprobadas a pedidos comerciales.

### 7.2 Módulo de Producción ([`assets/js/modules/produccion.js`](./assets/js/modules/produccion.js))
- **Órdenes de Trabajo (OT)**: Emisión técnica con fecha comprometida, asignación de pedido y especificaciones de fabricación.
- **Tablero Kanban Interactivo**: Visualización por columnas (`Pendiente de Inicio`, `En Fabricación`, `Control de Calidad`, `Listo para Entrega`). Permite arrastrar o avanzar el estado de avance actualizando instantáneamente la tabla `Produccion` de MariaDB.
- **Compras Logísticas de Taller**: Gestión de suministros requeridos en planta y confirmación de entrega en línea de ensamble.

### 7.3 Módulo de Finanzas y Facturación ([`assets/js/modules/facturacion.js`](./assets/js/modules/facturacion.js))
- **Emisión de Comprobantes Fiscales**: Emisión de `Factura_cabecero` con desglose de IVA (16%), retenciones y múltiples renglones de `Factura_detalle`.
- **Validaciones Fiscales SAT**: Verificación de RFC emisor/receptor, código postal fiscal de 5 dígitos y régimen fiscal compatible.
- **Descarga de XML y PDF**: Generación sintética en cliente del archivo XML estructurado (CFDI 4.0) y representación impresa en PDF.

### 7.4 Módulo de Inventario ([`assets/js/modules/inventario.js`](./assets/js/modules/inventario.js))
- **Catálogo de Productos**: Clasificación por tipo (`Materia Prima`, `Insumo Técnico`, `Producto Terminado`, `Herramental`).
- **Control de Stock y Existencias**: Alertas visuales ante niveles por debajo del stock mínimo recomendado.
- **Ajustes y Mermas**: Registro de entradas de almacén, salidas manuales y bajas justificadas por merma operativa.

### 7.5 Módulo de Proveedores ([`assets/js/modules/proveedores.js`](./assets/js/modules/proveedores.js))
- **Directorio Industrial**: Padrón con RFC y cuenta **CLABE Interbancaria de 18 dígitos** para dispersión de pagos.
- **Órdenes de Compra (OC)**: Control cuantitativo con **barra de progreso visual**: comparación entre cantidad solicitada vs recibida en almacén.
- **Recepción de Mercancía**: Registro parcial o total de insumos con actualización automática del stock físico en inventario.
- **Cuentas por Pagar**: Programación y marcado de facturas de proveedores liquidadas.

### 7.6 Dashboard Ejecutivo ([`assets/js/modules/dashboard.js`](./assets/js/modules/dashboard.js))
- **4 Tarjetas KPI**: Facturación total mensual acumulada, órdenes activas en taller, alertas de inventario crítico y aprobaciones pendientes.
- **Embudo de Conversión Comercial (Sales Funnel)**: Gráfica de avance del flujo: Cotizaciones Creadas $\rightarrow$ Aprobadas $\rightarrow$ Pedidos Formalizados $\rightarrow$ Facturas Emitidas.
- **Distribución Operativa de Taller**: Gráfica de barras con la distribución porcentual de OTs por fase productiva.

---

## 8. Estructura de Archivos del Proyecto

```
ERP Aplication/
├── api/                                 # Endpoints RESTful en PHP (Capa Backend)
│   ├── aprobaciones.php                 # Control de aprobaciones de supervisión
│   ├── clientes.php                     # CRUD Clientes y Datos Fiscales SAT
│   ├── compras.php                      # Suministros logísticos de taller
│   ├── cotizaciones.php                 # Cotizaciones y propuestas de diseño
│   ├── dashboard.php                    # Métricas y KPIs en vivo vía SQL
│   ├── facturas.php                     # Emisión y partidas de facturas CFDI
│   ├── inventario.php                   # Movimientos de stock y mermas
│   ├── ordenes.php                      # Órdenes de trabajo técnicas
│   ├── pedidos.php                      # Pedidos formalizados
│   ├── produccion.php                   # Estados de avance Kanban
│   ├── productos.php                    # Catálogo maestro de productos
│   ├── proveedores.php                  # Directorio, OCs, recepciones y facturas
│   └── seed.php                         # Endpoint de resiembra de base de datos
├── assets/                              # Recursos estáticos de la aplicación
│   ├── css/
│   │   ├── erp-theme.css                # Paleta corporativa por módulos
│   │   └── styles.css                   # Estilos base y utilidades
│   └── js/                              # Lógica Frontend en Vanilla JS
│       ├── api.js                       # Cliente HTTP fetch para conectar con /api/
│       ├── app.js                       # Inicializador de la aplicación
│       ├── gestorErrores.js             # Catálogo de errores y toasts estandarizados
│       ├── icons.js                     # Motor de renderizado SVG para iconos
│       ├── mockData.js                  # Fixtures iniciales y fallback de prueba
│       ├── modal.js                     # Componente reutilizable de modales
│       ├── modules/                     # Módulos de funcionalidad empresarial
│       │   ├── dashboard.js             # Módulo de panel ejecutivo
│       │   ├── facturacion.js           # Módulo de facturación CFDI
│       │   ├── inventario.js            # Módulo de almacén y mermas
│       │   ├── produccion.js            # Módulo de taller y Kanban
│       │   ├── proveedores.js           # Módulo de proveedores y compras
│       │   └── ventas.js                # Módulo de clientes y cotizaciones
│       ├── router.js                    # Enrutador cliente SPA por hash
│       ├── storage.js                   # Capa de abstracción de LocalStorage
│       └── toast.js                     # Sistema de notificaciones no intrusivas
├── config/                              # Configuración central del backend
│   ├── GestorErrores.php                # Clase estática de gestión de errores y logs
│   ├── cors.php                         # Encabezados CORS y jsonResponse helper
│   └── database.php                     # Conexión Singleton PDO a MariaDB/MySQL
├── database/                            # Scripts SQL DDL y DML
│   ├── schema.sql                       # Esquema oficial de 17 tablas relacionales
│   ├── seeder.sql                       # Datos iniciales realistas para pruebas
│   └── vistas_estandar.sql              # 17 vistas estandarizadas en snake_case plural
├── includes/                            # Plantillas parciales de PHP
│   ├── footer.inc.php                   # Modales globales y carga de scripts
│   ├── header.inc.php                   # Cabecera HTML y hojas de estilo
│   ├── modals.inc.php                   # Contenedor DOM para modales
│   ├── navbar.inc.php                   # Barra superior y breadcrumbs
│   └── sidebar.inc.php                  # Menú de navegación codificado por color
├── views/                               # Contenedores de vista para PHP
│   ├── dashboard/dashboard.inc.php
│   ├── facturacion/facturas.inc.php
│   ├── inventario/existencias.inc.php
│   ├── inventario/productos.inc.php
│   ├── produccion/compras.inc.php
│   ├── produccion/kanban.inc.php
│   ├── produccion/ordenes.inc.php
│   ├── proveedores/directorio.inc.php
│   ├── proveedores/facturas.inc.php
│   ├── proveedores/pedidos.inc.php
│   ├── ventas/aprobaciones.inc.php
│   ├── ventas/clientes.inc.php
│   ├── ventas/cotizaciones.inc.php
│   └── ventas/pedidos.inc.php
├── estandaresYnomenclatura.md            # Guía normativa de estándares y códigos de error
├── index.html                           # Entrada client-side pura (modo autónomo)
└── index.php                            # Entrada principal del sistema (modo servidor PHP)
```

---

## 9. Guía de Instalación, Configuración y Despliegue

### 9.1 Requisitos del Sistema
- **Servidor Web**: Apache 2.4+ (con `mod_rewrite` habilitado), Nginx 1.18+, o el servidor integrado de PHP.
- **PHP**: Versión 8.0, 8.1, 8.2 o superior, con extensiones:
  - `pdo` y `pdo_mysql`
  - `json`
  - `mbstring`
- **Base de Datos**: MariaDB 10.4+ o MySQL 8.0+.
- **Navegador**: Cualquier navegador moderno con soporte para ES6+ (Chrome, Firefox, Edge, Safari).

### 9.2 Instalación de la Base de Datos

1. Acceder al gestor de MariaDB/MySQL desde la terminal:
   ```bash
   mysql -u root -p
   ```

2. Ejecutar la creación del esquema y tablas:
   ```bash
   mysql -u root -p erp_sistema < "database/schema.sql"
   ```

3. Ejecutar las vistas estandarizadas:
   ```bash
   mysql -u root -p erp_sistema < "database/vistas_estandar.sql"
   ```

4. *(Opcional)* Cargar datos de prueba iniciales:
   ```bash
   mysql -u root -p erp_sistema < "database/seeder.sql"
   ```

### 9.3 Configuración de Credenciales
Editar el archivo [`config/database.php`](./config/database.php) para ajustar las credenciales de conexión:
```php
private const G_DB_HOST   = 'localhost';
private const G_DB_SOCKET = '/var/lib/mysql/mysql.sock'; // Socket Unix para MariaDB en Linux
private const G_DB_NAME   = 'erp_sistema';
private const G_DB_USER   = 'root';
private const G_DB_PASS   = 'tu_contraseña';
private const G_DB_CHAR   = 'utf8mb4';
```

### 9.4 Puesta en Marcha en Entorno Local
Para iniciar de inmediato sin configurar un servidor web completo, ejecutar el servidor embebido de PHP desde la raíz del proyecto:
```bash
php -S localhost:8000
```
Abrir el navegador web en: `http://localhost:8000`

---

## 10. Procedimiento de Verificación y Diagnóstico

### 10.1 Verificación de Sintaxis PHP
Para auditar que todos los controladores y archivos de configuración están libres de errores de sintaxis:
```bash
for f in config/*.php api/*.php; do php -l "$f"; done
```
*Debe retornar `No syntax errors detected` en todos los archivos.*

### 10.2 Verificación de Sintaxis JavaScript
Para validar la integridad de todos los módulos y utilidades del cliente:
```bash
for f in assets/js/*.js assets/js/modules/*.js; do node -c "$f"; done
```
*Debe salir con código de retorno 0 sin advertencias de sintaxis.*

### 10.3 Prueba de Integridad de la API y Seguridad
Para verificar que el sistema responde en JSON seguro sin exponer consultas SQL ante fallos:
```bash
php -r '
$_SERVER["REQUEST_METHOD"] = "GET";
require_once "config/database.php";
$db = Database::getConnection();
echo "Conexión MariaDB: " . ($db ? "OK" : "ERROR") . "\n";
require_once "config/GestorErrores.php";
echo "Catálogo de Errores: " . count(GestorErrores::G_ERRORES_FUNCIONALES) . " funcionales, " . count(GestorErrores::G_ERRORES_TECNICOS) . " técnicos.\n";
'
```

---

## 11. Guía de Mantenimiento y Extensión

### Cómo Agregar una Nueva Vista o Módulo:
1. **Vista PHP**: Crear el archivo parcial en `/views/nombre_modulo/nombre_vista.inc.php`.
2. **Lógica JS**: Crear el módulo en `/assets/js/modules/nombreModulo.js` siguiendo el estándar de nombres:
   - Métodos con verbos en infinitivo (`renderizar...`, `guardar...`, `eliminar...`).
   - Validaciones mediante `GestorErrores.notificarErrorFuncional('USR-VAL-xxx', ...)`.
3. **Ruta en Enrutador**: Agregar la entrada en `this.routes` dentro de [`assets/js/router.js`](./assets/js/router.js).
4. **Endpoint API**: Crear el microcontrolador en `/api/nombre_entidad.php` incluyendo `config/cors.php`, `config/database.php`, envolviendo la lógica en `try/catch` con `GestorErrores::manejarExcepcionPdo($e)`.
5. **Menú de Navegación**: Agregar el enlace correspondiente en [`includes/sidebar.inc.php`](./includes/sidebar.inc.php).
