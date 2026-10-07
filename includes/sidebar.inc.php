<!-- Persistent Responsive Sidebar -->
<aside class="sidebar" id="main-sidebar">
  <!-- Brand / Header -->
  <div class="sidebar-header">
    <div class="flex items-center gap-3 overflow-hidden">
      <div class="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-sm">
        E
      </div>
      <div class="nav-text">
        <h2 class="font-extrabold text-white text-sm tracking-tight leading-none">ERP Industrial</h2>
        <span class="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Suite Operativa</span>
      </div>
    </div>
    <button type="button" class="text-slate-400 hover:text-white p-1 rounded transition" id="sidebar-toggle" title="Colapsar menú">
      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="4" y1="12" x2="20" y2="12"></line>
        <line x1="4" y1="6" x2="20" y2="6"></line>
        <line x1="4" y1="18" x2="20" y2="18"></line>
      </svg>
    </button>
  </div>

  <!-- Navigation Links Classified by Area / Diagram Colors -->
  <nav class="sidebar-nav">
    <!-- General Area -->
    <a href="#dashboard" class="nav-item active" title="Dashboard">
      <div class="nav-icon" data-icon="layout-dashboard"></div>
      <span class="nav-text">Dashboard Principal</span>
    </a>

    <!-- 1. Ventas y Clientes (Azul) -->
    <div class="sidebar-section-title">
      <span class="w-2 h-2 rounded-full bg-blue-500"></span>
      <span>Ventas y Clientes</span>
    </div>
    <a href="#ventas/clientes" class="nav-item mod-ventas" title="Directorio de Clientes">
      <div class="nav-icon" data-icon="users"></div>
      <span class="nav-text">Clientes & Fiscal</span>
    </a>
    <a href="#ventas/cotizaciones" class="nav-item mod-ventas" title="Cotizaciones y Diseños">
      <div class="nav-icon" data-icon="file-text"></div>
      <span class="nav-text">Cotizaciones & Diseños</span>
    </a>
    <a href="#ventas/aprobaciones" class="nav-item mod-ventas" title="Bandeja de Aprobaciones">
      <div class="nav-icon" data-icon="shield"></div>
      <span class="nav-text">Aprobaciones</span>
      <span class="badge-pill ml-auto px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">Supervisión</span>
    </a>
    <a href="#ventas/pedidos" class="nav-item mod-ventas" title="Pedidos Confirmados">
      <div class="nav-icon" data-icon="shopping-bag"></div>
      <span class="nav-text">Pedidos Formalizados</span>
    </a>

    <!-- 2. Producción y Logística (Verde) -->
    <div class="sidebar-section-title">
      <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
      <span>Producción & Taller</span>
    </div>
    <a href="#produccion/ordenes" class="nav-item mod-produccion" title="Órdenes de Trabajo">
      <div class="nav-icon" data-icon="briefcase"></div>
      <span class="nav-text">Órdenes de Trabajo (OT)</span>
    </a>
    <a href="#produccion/kanban" class="nav-item mod-produccion" title="Tablero Kanban de Avance">
      <div class="nav-icon" data-icon="kanban"></div>
      <span class="nav-text">Tablero Kanban</span>
      <span class="badge-pill ml-auto px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white">Taller</span>
    </a>
    <a href="#produccion/compras" class="nav-item mod-produccion" title="Suministros y Logística">
      <div class="nav-icon" data-icon="truck"></div>
      <span class="nav-text">Compras Logística</span>
    </a>

    <!-- 3. Finanzas y Facturación (Morado) -->
    <div class="sidebar-section-title">
      <span class="w-2 h-2 rounded-full bg-purple-500"></span>
      <span>Facturación & Finanzas</span>
    </div>
    <a href="#facturacion/facturas" class="nav-item mod-facturacion" title="Facturas Emitidas">
      <div class="nav-icon" data-icon="receipt"></div>
      <span class="nav-text">Facturas CFDI 4.0</span>
    </a>

    <!-- 4. Catálogo e Inventario (Marrón / Ámbar) -->
    <div class="sidebar-section-title">
      <span class="w-2 h-2 rounded-full bg-amber-500"></span>
      <span>Catálogo & Stock</span>
    </div>
    <a href="#inventario/productos" class="nav-item mod-inventario" title="Catálogo de Productos">
      <div class="nav-icon" data-icon="package"></div>
      <span class="nav-text">Catálogo de Productos</span>
    </a>
    <a href="#inventario/existencias" class="nav-item mod-inventario" title="Control de Existencias & Merma">
      <div class="nav-icon" data-icon="boxes"></div>
      <span class="nav-text">Existencias & Merma</span>
      <span class="badge-pill ml-auto px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white">Stock</span>
    </a>

    <!-- 5. Proveedores (Vino / Borgoña) -->
    <div class="sidebar-section-title">
      <span class="w-2 h-2 rounded-full bg-rose-700"></span>
      <span>Proveedores Industriales</span>
    </div>
    <a href="#proveedores/directorio" class="nav-item mod-proveedores" title="Directorio de Proveedores">
      <div class="nav-icon" data-icon="users"></div>
      <span class="nav-text">Directorio & Bancos</span>
    </a>
    <a href="#proveedores/pedidos" class="nav-item mod-proveedores" title="Órdenes de Compra a Proveedores">
      <div class="nav-icon" data-icon="truck"></div>
      <span class="nav-text">Órdenes de Compra</span>
    </a>
    <a href="#proveedores/facturas" class="nav-item mod-proveedores" title="Facturas de Compra">
      <div class="nav-icon" data-icon="dollar-sign"></div>
      <span class="nav-text">Facturas Proveedores</span>
    </a>
  </nav>

  <!-- Sidebar Footer Info -->
  <div class="p-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
    <div class="nav-text">
      <span class="block font-semibold text-slate-200">v1.2 Client-Side</span>
      <span class="text-[10px] text-slate-500">LocalStorage Persistente</span>
    </div>
    <div class="w-2 h-2 rounded-full bg-emerald-500" title="Almacenamiento Local Activo"></div>
  </div>
</aside>
