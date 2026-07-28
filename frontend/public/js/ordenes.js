/**
 * Módulo de Órdenes de Trabajo (Work Orders)
 */
const ordenesModule = {
  data: [],

  async render() {
    try {
      const res = await fetch('/api/ordenes');
      const json = await res.json();
      if (json.success) {
        this.data = json.data;
        this.renderTable(this.data);
      }
    } catch (err) {
      app.showToast('Error al obtener órdenes de trabajo', 'error');
    }
  },

  renderTable(list) {
    const tbody = document.getElementById('ordenes-table-body');
    if (!list || list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--text-muted); padding:24px;">No hay órdenes de trabajo registradas.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(o => {
      let badgeTipo = o.tipo === 'preventivo' ? 'badge-info' : 'badge-warning';
      let badgeEstado = 'badge-warning';
      if (o.estado === 'en proceso') badgeEstado = 'badge-info';
      if (o.estado === 'finalizada') badgeEstado = 'badge-success';

      const costoFormatted = Number(o.costo_total || 0).toLocaleString('es-ES', { minimumFractionDigits: 2 });

      return `
        <tr>
          <td>
            <span style="font-family:'JetBrains Mono', monospace; font-weight:600; color:#60a5fa;">#OT-${o.id}</span>
            ${o.solicitud_id ? `<br><small style="color:var(--text-dim);">Ref. Solicitud #${o.solicitud_id}</small>` : ''}
          </td>
          <td><strong>${app.escapeHtml(o.equipo_nombre)}</strong><br><small style="color:var(--text-muted);">${o.equipo_codigo}</small></td>
          <td><span class="badge ${badgeTipo}">${o.tipo}</span></td>
          <td><i class="ri-user-settings-line" style="color:var(--text-dim); margin-right:4px;"></i>${app.escapeHtml(o.tecnico)}</td>
          <td>${o.fecha_programada}</td>
          <td><span class="badge ${badgeEstado}">${o.estado}</span></td>
          <td><strong style="color:#34d399;">$ ${costoFormatted}</strong></td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="ordenesModule.openEditModal(${o.id})" title="Editar OT"><i class="ri-edit-line"></i></button>
            <button class="btn btn-danger btn-sm" onclick="ordenesModule.deleteOrden(${o.id})" title="Eliminar OT"><i class="ri-delete-bin-line"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterTable() {
    const term = document.getElementById('ordenes-search').value.toLowerCase().trim();
    if (!term) {
      this.renderTable(this.data);
      return;
    }
    const filtered = this.data.filter(o =>
      o.equipo_nombre.toLowerCase().includes(term) ||
      o.tecnico.toLowerCase().includes(term) ||
      o.tipo.toLowerCase().includes(term) ||
      o.estado.toLowerCase().includes(term) ||
      o.actividades.toLowerCase().includes(term)
    );
    this.renderTable(filtered);
  },

  async openCreateModal() {
    let equiposOptions = '<option value="">-- Seleccionar Equipo --</option>';
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        equiposOptions += json.data.map(e => `<option value="${e.id}">${app.escapeHtml(e.nombre)} (${e.codigo})</option>`).join('');
      }
    } catch (e) {}

    const today = new Date().toISOString().split('T')[0];

    const formHtml = `
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo Afectado *</label>
          <select name="equipo_id" class="form-control" required>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Tipo de Mantenimiento *</label>
          <select name="tipo" class="form-control" required>
            <option value="correctivo">Correctivo</option>
            <option value="preventivo">Preventivo</option>
          </select>
        </div>
        <div class="form-group">
          <label>Técnico Responsable *</label>
          <input type="text" name="tecnico" class="form-control" placeholder="Ej. Ing. Carlos Mendoza" required>
        </div>
        <div class="form-group">
          <label>Fecha Programada *</label>
          <input type="date" name="fecha_programada" class="form-control" value="${today}" required>
        </div>
        <div class="form-group">
          <label>Estado de la OT *</label>
          <select name="estado" class="form-control" id="orden-estado-select" onchange="ordenesModule.onEstadoChange()" required>
            <option value="pendiente">Pendiente</option>
            <option value="en proceso">En proceso</option>
            <option value="finalizada">Finalizada</option>
          </select>
        </div>
        <div class="form-group full-width">
          <label>Actividades a Realizar / Realizadas *</label>
          <textarea name="actividades" class="form-control" rows="3" placeholder="Detalle de tareas técnicas..." required></textarea>
        </div>
        <div class="form-group">
          <label>Fecha de Finalización</label>
          <input type="date" name="fecha_finalizacion" id="orden-fecha-fin" class="form-control">
        </div>
        <div class="form-group">
          <label>Costo Total ($)</label>
          <input type="number" step="0.01" min="0" name="costo_total" class="form-control" value="0.00">
        </div>
      </div>
    `;

    app.openModal('Crear Orden de Trabajo', formHtml, async (formData) => {
      try {
        const res = await fetch('/api/ordenes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Orden de trabajo registrada exitosamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al guardar OT', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  async openCreateModalFromSolicitud(solicitud) {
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

    const today = new Date().toISOString().split('T')[0];

    const formHtml = `
      <div style="background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.3); border-radius:8px; padding:12px; margin-bottom:16px; font-size:0.85rem; color:#93c5fd;">
        <i class="ri-information-line"></i> Creando Orden de Trabajo vinculada a la <strong>Solicitud #${solicitud.id}</strong>
      </div>
      <input type="hidden" name="solicitud_id" value="${solicitud.id}">
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo Afectado *</label>
          <select name="equipo_id" class="form-control" required>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Tipo de Mantenimiento *</label>
          <select name="tipo" class="form-control" required>
            <option value="correctivo" selected>Correctivo</option>
            <option value="preventivo">Preventivo</option>
          </select>
        </div>
        <div class="form-group">
          <label>Técnico Responsable *</label>
          <input type="text" name="tecnico" class="form-control" placeholder="Ej. Ing. Carlos Mendoza" required>
        </div>
        <div class="form-group">
          <label>Fecha Programada *</label>
          <input type="date" name="fecha_programada" class="form-control" value="${today}" required>
        </div>
        <div class="form-group">
          <label>Estado de la OT *</label>
          <select name="estado" class="form-control" required>
            <option value="pendiente">Pendiente</option>
            <option value="en proceso" selected>En proceso</option>
            <option value="finalizada">Finalizada</option>
          </select>
        </div>
        <div class="form-group full-width">
          <label>Actividades a Realizar *</label>
          <textarea name="actividades" class="form-control" rows="3" required>Reparación por avería: ${app.escapeHtml(solicitud.descripcion)}</textarea>
        </div>
        <div class="form-group">
          <label>Fecha de Finalización</label>
          <input type="date" name="fecha_finalizacion" class="form-control">
        </div>
        <div class="form-group">
          <label>Costo Estimado ($)</label>
          <input type="number" step="0.01" min="0" name="costo_total" class="form-control" value="0.00">
        </div>
      </div>
    `;

    app.openModal(`Crear OT desde Solicitud #${solicitud.id}`, formHtml, async (formData) => {
      try {
        const res = await fetch('/api/ordenes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Orden de trabajo creada y Solicitud marcada como Atendida', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al crear OT', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  async openEditModal(id) {
    const orden = this.data.find(o => o.id === id);
    if (!orden) return;

    let equiposOptions = '';
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        equiposOptions = json.data.map(e => `
          <option value="${e.id}" ${e.id === orden.equipo_id ? 'selected' : ''}>
            ${app.escapeHtml(e.nombre)} (${e.codigo})
          </option>
        `).join('');
      }
    } catch (e) {}

    const formHtml = `
      ${orden.solicitud_id ? `<input type="hidden" name="solicitud_id" value="${orden.solicitud_id}">` : ''}
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo *</label>
          <select name="equipo_id" class="form-control" required>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Tipo de Mantenimiento *</label>
          <select name="tipo" class="form-control" required>
            <option value="correctivo" ${orden.tipo === 'correctivo' ? 'selected' : ''}>Correctivo</option>
            <option value="preventivo" ${orden.tipo === 'preventivo' ? 'selected' : ''}>Preventivo</option>
          </select>
        </div>
        <div class="form-group">
          <label>Técnico Responsable *</label>
          <input type="text" name="tecnico" class="form-control" value="${app.escapeHtml(orden.tecnico)}" required>
        </div>
        <div class="form-group">
          <label>Fecha Programada *</label>
          <input type="date" name="fecha_programada" class="form-control" value="${orden.fecha_programada}" required>
        </div>
        <div class="form-group">
          <label>Estado de la OT *</label>
          <select name="estado" class="form-control" required>
            <option value="pendiente" ${orden.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="en proceso" ${orden.estado === 'en proceso' ? 'selected' : ''}>En proceso</option>
            <option value="finalizada" ${orden.estado === 'finalizada' ? 'selected' : ''}>Finalizada</option>
          </select>
        </div>
        <div class="form-group full-width">
          <label>Actividades a Realizar / Realizadas *</label>
          <textarea name="actividades" class="form-control" rows="3" required>${app.escapeHtml(orden.actividades)}</textarea>
        </div>
        <div class="form-group">
          <label>Fecha de Finalización</label>
          <input type="date" name="fecha_finalizacion" class="form-control" value="${orden.fecha_finalizacion || ''}">
        </div>
        <div class="form-group">
          <label>Costo Total ($)</label>
          <input type="number" step="0.01" min="0" name="costo_total" class="form-control" value="${orden.costo_total}">
        </div>
      </div>
    `;

    app.openModal(`Editar OT #${orden.id}`, formHtml, async (formData) => {
      try {
        const res = await fetch(`/api/ordenes/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Orden de trabajo actualizada correctamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al actualizar', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  onEstadoChange() {
    const estado = document.getElementById('orden-estado-select').value;
    const fechaFinInput = document.getElementById('orden-fecha-fin');
    if (estado === 'finalizada' && !fechaFinInput.value) {
      fechaFinInput.value = new Date().toISOString().split('T')[0];
    }
  },

  async deleteOrden(id) {
    if (!confirm('¿Desea eliminar esta Orden de Trabajo?')) return;
    try {
      const res = await fetch(`/api/ordenes/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        app.showToast('Orden de trabajo eliminada', 'success');
        this.render();
        dashboardModule.loadSummary();
      } else {
        app.showToast(json.message || 'Error al eliminar', 'error');
      }
    } catch (err) {
      app.showToast('Error de comunicación con el servidor', 'error');
    }
  }
};
