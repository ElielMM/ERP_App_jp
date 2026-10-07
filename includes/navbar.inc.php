<!-- Top Navigation Bar -->
<header class="navbar-top">
  <!-- Left: Dynamic Breadcrumbs & Quick Search Trigger -->
  <div class="flex items-center gap-4">
    <div id="navbar-breadcrumbs" class="text-xs flex items-center gap-2">
      <!-- Breadcrumbs injected by Router -->
      <span class="text-slate-400">ERP</span>
      <span class="text-slate-300">/</span>
      <span class="text-slate-800 font-bold">Dashboard Principal</span>
    </div>

    <!-- Quick Search Pill Button -->
    <button type="button" onclick="App.openGlobalSearch()" class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition text-xs">
      <span data-icon="search" data-size="14"></span>
      <span>Buscar en ERP...</span>
      <kbd class="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono text-[10px] text-slate-500">/</kbd>
    </button>
  </div>

  <!-- Right: Actions, Notifications & User Profile -->
  <div class="flex items-center gap-3">
    <!-- Simulator Role Selector -->
    <div class="hidden md:flex items-center gap-1.5 text-xs bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
      <span class="text-slate-500 font-medium">Rol:</span>
      <select onchange="App.setRole(this.value)" class="bg-transparent font-semibold text-slate-800 border-none outline-none cursor-pointer text-xs">
        <option value="Supervisor / Administrador">Supervisor / Admin</option>
        <option value="Jefe de Taller / Operario">Jefe de Taller / Operario</option>
        <option value="Ejecutivo de Ventas">Ejecutivo de Ventas</option>
      </select>
    </div>

    <!-- Reset Seed Data Button -->
    <button onclick="if(confirm('¿Reiniciar todos los datos a sus valores iniciales?')){ DB.resetToDefault(); Toast.info('Datos iniciales restaurados'); Router.refresh(); }" 
      class="btn btn-secondary btn-sm p-1.5 text-slate-500 hover:text-blue-600" title="Restaurar Fixtures de Prueba">
      <span data-icon="refresh-cw" data-size="16"></span>
    </button>

    <!-- Notification Bell -->
    <button type="button" onclick="App.openNotificaciones()" class="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition" title="Notificaciones & Alertas">
      <span data-icon="bell" data-size="18"></span>
      <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"></span>
    </button>

    <div class="h-6 w-px bg-slate-200"></div>

    <!-- User Profile Dropdown -->
    <div class="flex items-center gap-2.5 pl-1">
      <div class="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
        RG
      </div>
      <div class="hidden sm:block text-left">
        <div class="text-xs font-bold text-slate-800 leading-tight">Ing. Roberto Garza</div>
        <div class="text-[11px] text-slate-500 leading-tight" id="user-role-display">Supervisor / Administrador</div>
      </div>
    </div>
  </div>
</header>
