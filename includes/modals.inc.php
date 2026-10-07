<!-- Modals & Toasts Dynamic Root Container -->
<div id="erp-modal-root" class="erp-modal-overlay">
  <div class="erp-modal-dialog" id="erp-modal-box">
    <div class="erp-modal-header">
      <h3 class="text-base font-bold text-slate-800" id="erp-modal-title">Título Modal</h3>
      <button type="button" class="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg transition" id="erp-modal-close-x">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="erp-modal-body" id="erp-modal-body">
      <!-- Dynamic form or content injected here -->
    </div>
    <div class="erp-modal-footer" id="erp-modal-footer">
      <button type="button" class="btn btn-secondary text-sm" id="erp-modal-cancel">Cerrar</button>
    </div>
  </div>
</div>

<div id="toast-container"></div>
