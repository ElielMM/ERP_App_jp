/**
 * ERP Aplication - Toast Notification System
 * Lightweight, non-intrusive notification manager.
 * Cumple con los estándares de nomenclatura y constantes globales G_.
 */

const G_TIEMPO_DURACION_TOAST = 3500;

class ToastService {
  constructor() {
    this.container = null;
    this.init();
  }

  init() {
    if (!document.getElementById('toast-container')) {
      const div = document.createElement('div');
      div.id = 'toast-container';
      document.body.appendChild(div);
      this.container = div;
    } else {
      this.container = document.getElementById('toast-container');
    }
  }

  mostrar({ title, titulo, message, mensaje, type = 'success', tipo = null, duration = G_TIEMPO_DURACION_TOAST, duracion = null }) {
    this.init();

    const tipoFinal = tipo || type;
    const tituloFinal = titulo || title;
    const mensajeFinal = mensaje || message;
    const duracionFinal = duracion !== null ? duracion : duration;

    const toast = document.createElement('div');
    toast.className = `erp-toast toast-${tipoFinal}`;

    let iconName = 'check-circle';
    let iconColor = 'text-emerald-500';
    if (tipoFinal === 'error') {
      iconName = 'alert-triangle';
      iconColor = 'text-red-500';
    } else if (tipoFinal === 'warning') {
      iconName = 'alert-circle';
      iconColor = 'text-amber-500';
    } else if (tipoFinal === 'info') {
      iconName = 'file-text';
      iconColor = 'text-blue-500';
    }

    const iconHtml = window.Icons ? window.Icons.get(iconName, `w-5 h-5 ${iconColor}`, 20) : '';

    toast.innerHTML = `
      <div class="flex-shrink-0 pt-0.5">
        ${iconHtml}
      </div>
      <div class="flex-1">
        ${tituloFinal ? `<h4 class="text-sm font-semibold text-slate-800">${tituloFinal}</h4>` : ''}
        <p class="text-xs text-slate-600 mt-0.5">${mensajeFinal}</p>
      </div>
      <button type="button" class="text-slate-400 hover:text-slate-600 p-1 close-btn">
        ${window.Icons ? window.Icons.get('x', 'w-4 h-4', 16) : '×'}
      </button>
    `;

    toast.querySelector('.close-btn').addEventListener('click', () => {
      this.descartar(toast);
    });

    this.container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto dismiss
    if (duracionFinal > 0) {
      setTimeout(() => {
        this.descartar(toast);
      }, duracionFinal);
    }

    return toast;
  }

  descartar(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 250);
  }

  // Métodos en infinitivo:
  exito(mensaje, titulo = 'Operación Exitosa') {
    return this.mostrar({ titulo, mensaje, tipo: 'success' });
  }

  error(mensaje, titulo = 'Error') {
    return this.mostrar({ titulo, mensaje, tipo: 'error' });
  }

  advertencia(mensaje, titulo = 'Advertencia') {
    return this.mostrar({ titulo, mensaje, tipo: 'warning' });
  }

  informacion(mensaje, titulo = 'Información') {
    return this.mostrar({ titulo, mensaje, tipo: 'info' });
  }

  // Alias para retrocompatibilidad:
  show(config) { return this.mostrar(config); }
  dismiss(toast) { return this.descartar(toast); }
  success(message, title = 'Operación Exitosa') { return this.exito(message, title); }
  warning(message, title = 'Advertencia') { return this.advertencia(message, title); }
  info(message, title = 'Información') { return this.informacion(message, title); }
}

window.Toast = new ToastService();
window.G_TIEMPO_DURACION_TOAST = G_TIEMPO_DURACION_TOAST;
