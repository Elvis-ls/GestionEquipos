/**
 * Módulo de Solicitudes de Mantenimiento
 */
const solicitudesModule = {
  data: [],

  async render() {
    try {
      const res = await fetch('/api/solicitudes');
      const json = await res.json();
      if (json.success) {
        this.data = json.data;
        this.renderTable(this.data);
      }
    } catch (err) {
      app.showToast('Error al obtener solicitudes', 'error');
    }
  },

  renderTable(list) {
    const tbody = document.getElementById('solicitudes-table-body');
    if (!list || list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding:24px;">No hay solicitudes registradas.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(s => {
      let badgePrioridad = 'badge-info';
      if (s.prioridad === 'media') badgePrioridad = 'badge-warning';
      if (s.prioridad === 'alta') badgePrioridad = 'badge-danger';

      let badgeEstado = 'badge-warning';
      if (s.estado === 'Atendida') badgeEstado = 'badge-success';
      if (s.estado === 'Cancelada') badgeEstado = 'badge-danger';

      return `
        <tr>
          <td><span style="font-family:'JetBrains Mono', monospace; font-weight:600; color:#9ca3af;">#SOL-${s.id}</span></td>
          <td><strong>${app.escapeHtml(s.equipo_nombre)}</strong><br><small style="color:var(--text-muted);">${s.equipo_codigo}</small></td>
          <td>${s.fecha}</td>
          <td style="max-width: 250px;">${app.escapeHtml(s.descripcion)}</td>
          <td><span class="badge ${badgePrioridad}">${s.prioridad}</span></td>
          <td><span class="badge ${badgeEstado}">${s.estado}</span></td>
          <td>
            ${s.estado === 'Pendiente' ? `
              <button class="btn btn-primary btn-sm" onclick="solicitudesModule.convertirAOrden(${s.id})" title="Generar Orden de Trabajo"><i class="ri-tools-line"></i> Crear OT</button>
            ` : ''}
            <button class="btn btn-secondary btn-sm" onclick="solicitudesModule.openEditModal(${s.id})" title="Editar"><i class="ri-edit-line"></i></button>
            <button class="btn btn-danger btn-sm" onclick="solicitudesModule.deleteSolicitud(${s.id})" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterTable() {
    const term = document.getElementById('solicitudes-search').value.toLowerCase().trim();
    if (!term) {
      this.renderTable(this.data);
      return;
    }
    const filtered = this.data.filter(s =>
      s.equipo_nombre.toLowerCase().includes(term) ||
      s.descripcion.toLowerCase().includes(term) ||
      s.prioridad.toLowerCase().includes(term) ||
      s.estado.toLowerCase().includes(term)
    );
    this.renderTable(filtered);
  },

  async openCreateModal() {
    // Cargar equipos para el dropdown
    let equiposOptions = '<option value="">Cargando equipos...</option>';
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        equiposOptions = json.data.map(e => `<option value="${e.id}">${app.escapeHtml(e.nombre)} (${e.codigo}) - ${app.escapeHtml(e.ubicacion)}</option>`).join('');
      }
    } catch (e) {}

    const today = new Date().toISOString().split('T')[0];

    const formHtml = `
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo Afectado *</label>
          <select name="equipo_id" class="form-control" required>
            <option value="">-- Seleccionar Equipo --</option>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Fecha de Solicitud *</label>
          <input type="date" name="fecha" class="form-control" value="${today}" required>
        </div>
        <div class="form-group">
          <label>Prioridad *</label>
          <select name="prioridad" class="form-control" required>
            <option value="baja">Baja</option>
            <option value="media" selected>Media</option>
            <option value="alta">Alta (Crítica)</option>
          </select>
        </div>
        <div class="form-group full-width">
          <label>Descripción del Problema / Avería *</label>
          <textarea name="descripcion" class="form-control" rows="3" placeholder="Detalle la falla observada..." required></textarea>
        </div>
        <div class="form-group full-width">
          <label>Estado Inicial *</label>
          <select name="estado" class="form-control" required>
            <option value="Pendiente">Pendiente</option>
            <option value="Atendida">Atendida</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>
      </div>
    `;

    app.openModal('Registrar Solicitud por Avería', formHtml, async (formData) => {
      try {
        const res = await fetch('/api/solicitudes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Solicitud registrada correctamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al guardar solicitud', 'error');
        }
      } catch (err) {
        app.showToast('Error de comunicación', 'error');
      }
    });
  },

  async openEditModal(id) {
    const solicitud = this.data.find(s => s.id === id);
    if (!solicitud) return;

    let equiposOptions = '';
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        equiposOptions = json.data.map(e => `
          <option value="${e.id}" ${e.id === solicitud.equipo_id ? 'selected' : ''}>
            ${app.escapeHtml(e.nombre)} (${e.codigo})
          </option>
        `).join('');
      }
    } catch (e) {}

    const formHtml = `
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo Afectado *</label>
          <select name="equipo_id" class="form-control" required>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Fecha *</label>
          <input type="date" name="fecha" class="form-control" value="${solicitud.fecha}" required>
        </div>
        <div class="form-group">
          <label>Prioridad *</label>
          <select name="prioridad" class="form-control" required>
            <option value="baja" ${solicitud.prioridad === 'baja' ? 'selected' : ''}>Baja</option>
            <option value="media" ${solicitud.prioridad === 'media' ? 'selected' : ''}>Media</option>
            <option value="alta" ${solicitud.prioridad === 'alta' ? 'selected' : ''}>Alta</option>
          </select>
        </div>
        <div class="form-group full-width">
          <label>Descripción del Problema *</label>
          <textarea name="descripcion" class="form-control" rows="3" required>${app.escapeHtml(solicitud.descripcion)}</textarea>
        </div>
        <div class="form-group full-width">
          <label>Estado *</label>
          <select name="estado" class="form-control" required>
            <option value="Pendiente" ${solicitud.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="Atendida" ${solicitud.estado === 'Atendida' ? 'selected' : ''}>Atendida</option>
            <option value="Cancelada" ${solicitud.estado === 'Cancelada' ? 'selected' : ''}>Cancelada</option>
          </select>
        </div>
      </div>
    `;

    app.openModal('Editar Solicitud de Mantenimiento', formHtml, async (formData) => {
      try {
        const res = await fetch(`/api/solicitudes/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Solicitud actualizada correctamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al actualizar', 'error');
        }
      } catch (err) {
        app.showToast('Error de comunicación', 'error');
      }
    });
  },

  async deleteSolicitud(id) {
    if (!confirm('¿Desea eliminar esta solicitud de mantenimiento?')) return;
    try {
      const res = await fetch(`/api/solicitudes/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        app.showToast('Solicitud eliminada', 'success');
        this.render();
        dashboardModule.loadSummary();
      } else {
        app.showToast(json.message || 'Error al eliminar', 'error');
      }
    } catch (err) {
      app.showToast('Error al conectar con el servidor', 'error');
    }
  },

  convertirAOrden(solicitudId) {
    const solicitud = this.data.find(s => s.id === solicitudId);
    if (!solicitud) return;
    app.navigateTo('ordenes');
    ordenesModule.openCreateModalFromSolicitud(solicitud);
  }
};
