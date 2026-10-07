/**
 * ERP Aplication - Modal Dialog Manager
 * Accessible, responsive modal system with support for custom sizes and outside click closing.
 */
class ModalManager {
  constructor() {
    this.overlay = null;
    this.titleEl = null;
    this.bodyEl = null;
    this.footerEl = null;
    this.closeBtn = null;
    this.dialogEl = null;
    this.activeOnClose = null;
    this.init();
  }

  init() {
    if (!document.getElementById('erp-modal-root')) {
      const overlay = document.createElement('div');
      overlay.id = 'erp-modal-root';
      overlay.className = 'erp-modal-overlay';
      overlay.innerHTML = `
        <div class="erp-modal-dialog" id="erp-modal-box">
          <div class="erp-modal-header">
            <h3 class="text-base font-bold text-slate-800" id="erp-modal-title">Título Modal</h3>
            <button type="button" class="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg transition" id="erp-modal-close-x">
              ${window.Icons ? window.Icons.get('x', 'w-5 h-5', 20) : '×'}
            </button>
          </div>
          <div class="erp-modal-body" id="erp-modal-body">
            <!-- Modal Content Injected Here -->
          </div>
          <div class="erp-modal-footer" id="erp-modal-footer">
            <button type="button" class="btn btn-secondary text-sm" id="erp-modal-cancel">Cerrar</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    this.overlay = document.getElementById('erp-modal-root');
    this.dialogEl = document.getElementById('erp-modal-box');
    this.titleEl = document.getElementById('erp-modal-title');
    this.bodyEl = document.getElementById('erp-modal-body');
    this.footerEl = document.getElementById('erp-modal-footer');
    this.closeBtn = document.getElementById('erp-modal-close-x');

    this.bindEvents();
  }

  bindEvents() {
    this.closeBtn.addEventListener('click', () => this.close());
    
    // Close on backdrop click (outside modal dialog)
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });
  }

  open({ title, body, footer = null, size = 'default', onClose = null }) {
    this.init();
    this.activeOnClose = onClose;

    this.titleEl.textContent = title || 'Información';
    
    if (typeof body === 'string') {
      this.bodyEl.innerHTML = body;
    } else if (body instanceof HTMLElement) {
      this.bodyEl.innerHTML = '';
      this.bodyEl.appendChild(body);
    }

    // Set dialog size
    this.dialogEl.className = 'erp-modal-dialog';
    if (size === 'lg') this.dialogEl.classList.add('modal-lg');
    if (size === 'xl') this.dialogEl.classList.add('modal-xl');

    // Footer handling
    if (footer) {
      if (typeof footer === 'string') {
        this.footerEl.innerHTML = footer;
      } else if (footer instanceof HTMLElement) {
        this.footerEl.innerHTML = '';
        this.footerEl.appendChild(footer);
      }
      this.footerEl.style.display = 'flex';
    } else {
      this.footerEl.innerHTML = `<button type="button" class="btn btn-secondary text-sm" id="erp-modal-default-close">Cerrar</button>`;
      document.getElementById('erp-modal-default-close')?.addEventListener('click', () => this.close());
      this.footerEl.style.display = 'flex';
    }

    if (window.Icons) window.Icons.renderAll();

    this.overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.overlay) return;
    this.overlay.classList.remove('active');
    document.body.style.overflow = '';
    if (typeof this.activeOnClose === 'function') {
      this.activeOnClose();
      this.activeOnClose = null;
    }
  }

  isOpen() {
    return this.overlay && this.overlay.classList.contains('active');
  }
}

window.Modal = new ModalManager();
