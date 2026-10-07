# Manual de Estándares de Nomenclatura y Gestión de Errores

---

## 1. Estándar de Nomenclatura (Naming Conventions)

Para garantizar consistencia, legibilidad y facilidad de mantenimiento, se establecen las siguientes convenciones organizadas por elemento:

| Elemento | Convención (Notación) | Regla de Formato | Ejemplo |
| :--- | :--- | :--- | :--- |
| **Variables Locales** | `camelCase` | Sustantivo descriptivo en minúscula inicial | `totalVenta`, `contadorIntentos`, `usuarioActivo` |
| **Variables Globales / Constantes** | `UPPER_SNAKE_CASE` con prefijo | Mayúsculas sostenidas separadas por guion bajo. Prefijo `G_` opcional para ámbito global de app. | `G_TIEMPO_EXPIRACION`, `IVA_VALOR`, `G_API_ENDPOINT` |
| **Funciones / Métodos** | `camelCase` (o `PascalCase` según lenguaje) | Verbo en infinitivo + Sustantivo de acción clara | `obtenerUsuarioPorId()`, `calcularTotal()`, `validarDocumento()` |
| **Módulos / Paquetes** | `kebab-case` o `snake_case` | En minúsculas, sustantivo singular o plural temático | `facturacion`, `auth-service`, `inventario_bodega` |
| **Archivos de Código** | `kebab-case` o `PascalCase` | Clases/Componentes en `PascalCase`, scripts/utilidades en `kebab-case` | `UsuarioController.ts`, `conexion-db.js`, `reporte-ventas.php` |
| **Tablas de Base de Datos** | `snake_case` | Sustantivo en plural, minúsculas | `usuarios`, `facturas_detalle`, `ordenes_compra` |
| **Campos de Tablas** | `snake_case` | Sustantivo descriptivo sin abreviaciones ambiguas | `nombre_completo`, `correo_electronico`, `creado_el` |
| **Llave Primaria (PK)** | `snake_case` | `id` simple o `id_[nombre_tabla_singular]` | `id` o `id_usuario`, `id_factura` |
| **Llave Foránea (FK)** | `snake_case` | Prefijo `fk_` o formato `id_[tabla_referenciada_singular]` | `id_rol`, `fk_usuario_id`, `id_cliente` |

---

## 2. Política y Arquitectura de Gestión de Errores

### 2.1 Principio de Seguridad y Privacidad
* **Errores de Negocio / Validación de Entrada:** El mensaje es claro, amigable y orienta al usuario final sobre cómo corregirlo. No expone detalles técnicos.
* **Errores Técnicos / Sistema:** **Nunca** se muestran trazas de pila (stack traces), queries SQL o detalles internos en pantalla. Al usuario únicamente se le presenta un **código de error estructurado** y un mensaje genérico de asistencia (ej. *"Ocurrió un error inesperado. Proporcione el código ERR-SYS-5001 a soporte técnico."*). La causa real se registra de forma privada en el log interno.

### 2.2 Estructura de Códigos de Error Técnicos
Formato: `ERR-[MÓDULO]-[NÚMERO]`
* `ERR-AUTH-xxxx`: Autenticación y Autorización
* `ERR-DB-xxxx`: Base de Datos e Integridad
* `ERR-INT-xxxx`: Integraciones y Servicios Externos (APIs)
* `ERR-SYS-xxxx`: Infraestructura, Servidor y Fallas Críticas

---

## 3. Catálogo de Errores

### 3.1 Errores Funcionales (Visibles al Usuario)
Estos mensajes se despliegan directamente en la interfaz para guiar al usuario:

| ID Referencia | Situación | Mensaje Mostrado al Usuario |
| :--- | :--- | :--- |
| `USR-VAL-001` | Campo obligatorio faltante | *"Por favor, complete todos los campos obligatorios antes de continuar."* |
| `USR-VAL-002` | Código no encontrado | *"Código no registrado en el sistema. Verifique e intente nuevamente."* |
| `USR-VAL-003` | Formato inválido | *"El correo electrónico o formato ingresado no es válido."* |
| `USR-VAL-004` | Credenciales incorrectas | *"Usuario o contraseña incorrectos. Intente de nuevo."* |
| `USR-VAL-005` | Registro duplicado | *"El número de identificación ingresado ya se encuentra registrado."* |
| `USR-VAL-006` | Operación denegada por reglas | *"El monto solicitado excede el límite permitido para esta cuenta."* |

---

### 3.2 Errores Técnicos y del Sistema

> **Regla de visualización:** En producción, la pantalla muestra únicamente el **Código de Error** junto al mensaje genérico:  
> *"Ha ocurrido un inconveniente técnico. Por favor contacte a soporte e indique el código: `[CÓDIGO]`"*.

| Código de Error | Descripción Técnica (Uso Exclusivo en Logs y Soporte) | Mensaje Mostrado al Usuario |
| :--- | :--- | :--- |
| `ERR-DB-5001` | Error de conexión: Servidor de base de datos inalcanzable (Timeout / Host down). | `Error: ERR-DB-5001` |
| `ERR-DB-5002` | Violación de restricción de llave foránea o integridad referencial en query SQL. | `Error: ERR-DB-5002` |
| `ERR-DB-5003` | Bloqueo o interbloqueo de transacción (Deadlock detectado). | `Error: ERR-DB-5003` |
| `ERR-AUTH-4001` | Token JWT inválido, manipulado o firma corrupta. | `Error: ERR-AUTH-4001` |
| `ERR-AUTH-4002` | Token de sesión expirado en middleware de autenticación. | `Error: ERR-AUTH-4002` |
| `ERR-AUTH-4003` | Permisos insuficientes (Rol no autorizado para acceder al recurso). | `Error: ERR-AUTH-4003` |
| `ERR-INT-6001` | Timeout al consumir API externa de facturación / pasarela de pago. | `Error: ERR-INT-6001` |
| `ERR-INT-6002` | Respuesta HTTP 5xx recibida desde servicio externo dependiente. | `Error: ERR-INT-6002` |
| `ERR-SYS-7001` | Error de escritura en disco: Sin espacio disponible o permisos denegados. | `Error: ERR-SYS-7001` |
| `ERR-SYS-7002` | Excepción no controlada (`NullPointerException` / `Undefined index`). | `Error: ERR-SYS-7002` |
| `ERR-SYS-7003` | Sobrecarga de memoria / Límite de recursos excedido. | `Error: ERR-SYS-7003` |