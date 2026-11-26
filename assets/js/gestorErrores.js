/**
 * ERP Aplication - Gestor de Errores y Nomenclatura Estándar (Frontend)
 * Cumple con las especificaciones de 'estandaresYnomenclatura.md'.
 */

// ========================================================
// Constantes Globales de Errores (G_UPPER_SNAKE_CASE)
// ========================================================
const G_PLANTILLA_MENSAJE_SOPORTE = 'Ha ocurrido un inconveniente técnico. Por favor contacte a soporte e indique el código: %s';

const G_ERRORES_FUNCIONALES = {
  'USR-VAL-001': 'Por favor, complete todos los campos obligatorios antes de continuar.',
  'USR-VAL-002': 'Código no registrado en el sistema. Verifique e intente nuevamente.',
  'USR-VAL-003': 'El correo electrónico o formato ingresado no es válido.',
  'USR-VAL-004': 'Usuario o contraseña incorrectos. Intente de nuevo.',
  'USR-VAL-005': 'El número de identificación ingresado ya se encuentra registrado.',
  'USR-VAL-006': 'El monto solicitado excede el límite permitido para esta cuenta.'
};

const G_ERRORES_TECNICOS = {
  'ERR-DB-5001': 'Error de conexión: Servidor de base de datos inalcanzable (Timeout / Host down).',
  'ERR-DB-5002': 'Violación de restricción de llave foránea o integridad referencial en query SQL.',
  'ERR-DB-5003': 'Bloqueo o interbloqueo de transacción (Deadlock detectado).',
  'ERR-AUTH-4001': 'Token JWT inválido, manipulado o firma corrupta.',
  'ERR-AUTH-4002': 'Token de sesión expirado en middleware de autenticación.',
  'ERR-AUTH-4003': 'Permisos insuficientes (Rol no autorizado para acceder al recurso).',
  'ERR-INT-6001': 'Timeout al consumir API externa de facturación / pasarela de pago.',
  'ERR-INT-6002': 'Respuesta HTTP 5xx recibida desde servicio externo dependiente.',
  'ERR-SYS-7001': 'Error de escritura en disco: Sin espacio disponible o permisos denegados.',
  'ERR-SYS-7002': 'Excepción no controlada (NullPointerException / Undefined index / Falla no prevista).',
  'ERR-SYS-7003': 'Sobrecarga de memoria / Límite de recursos excedido.'
};

const GestorErrores = {
  /**
   * Obtiene el mensaje funcional oficial correspondiente al código
   */
  obtenerMensajeFuncional(codigoError, mensajeComplementario = null) {
    const mensajeBase = G_ERRORES_FUNCIONALES[codigoError] || 'Validación no superada.';
    return mensajeComplementario ? `${mensajeBase} (${mensajeComplementario})` : mensajeBase;
  },

  /**
   * Genera el mensaje técnico oficial hacia el usuario final (Sección 3.2)
   */
  formatearErrorTecnico(codigoError) {
    return G_PLANTILLA_MENSAJE_SOPORTE.replace('%s', codigoError || 'ERR-SYS-7002');
  },

  /**
   * Muestra notificación de error funcional en la interfaz de usuario
   */
  notificarErrorFuncional(codigoError, mensajeComplementario = null) {
    const mensaje = this.obtenerMensajeFuncional(codigoError, mensajeComplementario);
    if (window.Toast && typeof window.Toast.error === 'function') {
      window.Toast.error(mensaje);
    } else {
      console.warn(`[${codigoError}] ${mensaje}`);
    }
    return mensaje;
  },

  /**
   * Muestra notificación de error técnico en la interfaz y registra la traza real en consola técnica
   */
  notificarErrorTecnico(codigoError, errorOriginal = null) {
    const codigoFinal = codigoError in G_ERRORES_TECNICOS ? codigoError : 'ERR-SYS-7002';
    
    // Registro privado en consola técnica de desarrollador (Sección 2.1)
    if (errorOriginal) {
      console.error(`[${codigoFinal}] Traza técnica privada:`, errorOriginal);
    }

    const mensajeUsuario = this.formatearErrorTecnico(codigoFinal);
    if (window.Toast && typeof window.Toast.error === 'function') {
      window.Toast.error(mensajeUsuario);
    } else {
      console.error(mensajeUsuario);
    }
    return mensajeUsuario;
  },

  /**
   * Procesa la respuesta de la API o excepción capturada
   */
  procesarErrorApi(error) {
    if (error && error.codigo_error) {
      if (error.codigo_error.startsWith('USR-VAL')) {
        const mensajeBase = G_ERRORES_FUNCIONALES[error.codigo_error];
        if (mensajeBase && error.message && error.message.startsWith(mensajeBase)) {
          if (window.Toast && typeof window.Toast.error === 'function') {
            window.Toast.error(error.message);
          } else {
            console.warn(`[${error.codigo_error}] ${error.message}`);
          }
          return error.message;
        }
        return this.notificarErrorFuncional(error.codigo_error, error.message);
      }
      return this.notificarErrorTecnico(error.codigo_error, error);
    }

    // Falla de red o timeout
    if (error && (error.name === 'AbortError' || (error.message && error.message.includes('fetch')))) {
      return this.notificarErrorTecnico('ERR-INT-6001', error);
    }

    return this.notificarErrorTecnico('ERR-SYS-7002', error);
  }
};

// Exposición global
window.GestorErrores = GestorErrores;
window.G_ERRORES_FUNCIONALES = G_ERRORES_FUNCIONALES;
window.G_ERRORES_TECNICOS = G_ERRORES_TECNICOS;
