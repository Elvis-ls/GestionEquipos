/**
 * Módulo para el Panel Principal (Dashboard)
 */
const dashboardModule = {
  async loadSummary() {
    try {
      const res = await fetch('/api/dashboard/summary');
      const json = await res.json();
      
      if (!json.success) {
        app.showToast('Error al cargar datos del dashboard: ' + json.message, 'error');
        return;
      }

      const data = json.data;

      // Actualizar KPIs
      document.getElementById('kpi-total-equipos').textContent = data.equipos.total;
      document.getElementById('kpi-operativos').textContent = `${data.equipos.operativos} Op`;
      document.getElementById('kpi-detenidos').textContent = `${data.equipos.detenidos} Det`;
      document.getElementById('kpi-mantenimiento').textContent = `${data.equipos.en_mantenimiento} Mant`;

      document.getElementById('kpi-solicitudes-pendientes').textContent = data.solicitudes_pendientes;
      
      document.getElementById('kpi-ordenes-pendientes').textContent = `${data.ordenes.pendientes} Pend`;
      document.getElementById('kpi-ordenes-proceso').textContent = `${data.ordenes.en_proceso} Proc`;
      document.getElementById('kpi-ordenes-finalizadas').textContent = `${data.ordenes.finalizadas} Fin`;

      document.getElementById('kpi-preventivos').textContent = data.preventivos_registrados;
      document.getElementById('kpi-repuestos').textContent = data.repuestos_registrados;

      // Cargar lista rápida de solicitudes recientes
      await this.loadRecentSolicitudes();
    } catch (err) {
      console.error('Error al actualizar Dashboard:', err);
    }
  },

  async loadRecentSolicitudes() {
    try {
      const res = await fetch('/api/solicitudes');
      const json = await res.json();
      const tbody = document.querySelector('#dashboard-solicitudes-table tbody');
      
      if (!json.success || !json.data || json.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No hay solicitudes registradas</td></tr>`;
        return;
      }

      // Tomar las últimas 4 solicitudes
      const recientes = json.data.slice(0, 4);
      tbody.innerHTML = recientes.map(s => {
        const badgePrioridad = s.prioridad === 'alta' ? 'badge-danger' : (s.prioridad === 'media' ? 'badge-warning' : 'badge-info');
        const badgeEstado = s.estado === 'Pendiente' ? 'badge-warning' : (s.estado === 'Atendida' ? 'badge-success' : 'badge-danger');
        return `
          <tr>
            <td><strong>${app.escapeHtml(s.equipo_nombre)}</strong><br><small style="color:var(--text-muted);">${s.equipo_codigo}</small></td>
            <td>${s.fecha}</td>
            <td><span class="badge ${badgePrioridad}">${s.prioridad}</span></td>
            <td><span class="badge ${badgeEstado}">${s.estado}</span></td>
          </tr>
        `;
      }).join('');
    } catch (err) {
      console.error('Error al cargar solicitudes en dashboard:', err);
    }
  }
};
