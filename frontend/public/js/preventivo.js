/**
 * Módulo de Mantenimiento Preventivo (Preventive Maintenance)
 */
const preventivoModule = {
  data: [],

  async render() {
    try {
      const res = await fetch('/api/mantenimiento-preventivo');
      const json = await res.json();
      if (json.success) {
        this.data = json.data;
        this.renderTable(this.data);
      }
    } catch (err) {
      app.showToast('Error al obtener mantenimientos preventivos', 'error');
    }
  },

  renderTable(list) {
    const tbody = document.getElementById('preventivo-table-body');
    if (!list || list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding:24px;">No hay tareas preventivas registradas.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(mp => {
      // Calcular si la fecha próxima está cercana o vencida
      const prox = new Date(mp.fecha_proximo);
      const hoy = new Date();
      const diffDias = Math.ceil((prox - hoy) / (1000 * 60 * 60 * 24));
      
      let badgeProxClass = 'badge-info';
      if (diffDias < 0) badgeProxClass = 'badge-danger';
      else if (diffDias <= 7) badgeProxClass = 'badge-warning';

      return `
        <tr>
          <td><span style="font-family:'JetBrains Mono', monospace; font-weight:600; color:#9ca3af;">#MP-${mp.id}</span></td>
          <td><strong>${app.escapeHtml(mp.equipo_nombre)}</strong><br><small style="color:var(--text-muted);">${mp.equipo_codigo}</small></td>
          <td style="max-width:240px;">${app.escapeHtml(mp.nombre)}</td>
          <td><span class="badge badge-info">${mp.frecuencia}</span></td>
          <td>${mp.fecha_ultimo}</td>
          <td><span class="badge ${badgeProxClass}">${mp.fecha_proximo}</span></td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="preventivoModule.openEditModal(${mp.id})" title="Editar"><i class="ri-edit-line"></i></button>
            <button class="btn btn-danger btn-sm" onclick="preventivoModule.deletePreventivo(${mp.id})" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterTable() {
    const term = document.getElementById('preventivo-search').value.toLowerCase().trim();
    if (!term) {
      this.renderTable(this.data);
      return;
    }
    const filtered = this.data.filter(mp =>
      mp.equipo_nombre.toLowerCase().includes(term) ||
      mp.nombre.toLowerCase().includes(term) ||
      mp.frecuencia.toLowerCase().includes(term)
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
        <div class="form-group full-width">
          <label>Nombre / Descripción de la Tarea Preventiva *</label>
          <input type="text" name="nombre" class="form-control" placeholder="Ej. Inspección de presión y purga de sistema hidráulico" required>
        </div>
        <div class="form-group">
          <label>Frecuencia Programada *</label>
          <select name="frecuencia" class="form-control" required>
            <option value="semanal">Semanal</option>
            <option value="mensual" selected>Mensual</option>
            <option value="trimestral">Trimestral</option>
            <option value="semestral">Semestral</option>
            <option value="anual">Anual</option>
          </select>
        </div>
        <div class="form-group">
          <label>Fecha Último Mantenimiento *</label>
          <input type="date" name="fecha_ultimo" class="form-control" value="${today}" required>
        </div>
        <div class="form-group full-width">
          <label>Fecha Próximo Mantenimiento *</label>
          <input type="date" name="fecha_proximo" class="form-control" required>
        </div>
      </div>
    `;

    app.openModal('Registrar Tarea Preventiva', formHtml, async (formData) => {
      try {
        const res = await fetch('/api/mantenimiento-preventivo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Tarea preventiva registrada correctamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al guardar tarea', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  async openEditModal(id) {
    const mp = this.data.find(m => m.id === id);
    if (!mp) return;

    let equiposOptions = '';
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        equiposOptions = json.data.map(e => `
          <option value="${e.id}" ${e.id === mp.equipo_id ? 'selected' : ''}>
            ${app.escapeHtml(e.nombre)} (${e.codigo})
          </option>
        `).join('');
      }
    } catch (e) {}

    const formHtml = `
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Equipo *</label>
          <select name="equipo_id" class="form-control" required>
            ${equiposOptions}
          </select>
        </div>
        <div class="form-group full-width">
          <label>Nombre / Descripción de la Tarea *</label>
          <input type="text" name="nombre" class="form-control" value="${app.escapeHtml(mp.nombre)}" required>
        </div>
        <div class="form-group">
          <label>Frecuencia *</label>
          <select name="frecuencia" class="form-control" required>
            <option value="semanal" ${mp.frecuencia === 'semanal' ? 'selected' : ''}>Semanal</option>
            <option value="mensual" ${mp.frecuencia === 'mensual' ? 'selected' : ''}>Mensual</option>
            <option value="trimestral" ${mp.frecuencia === 'trimestral' ? 'selected' : ''}>Trimestral</option>
            <option value="semestral" ${mp.frecuencia === 'semestral' ? 'selected' : ''}>Semestral</option>
            <option value="anual" ${mp.frecuencia === 'anual' ? 'selected' : ''}>Anual</option>
          </select>
        </div>
        <div class="form-group">
          <label>Fecha Último Mantenimiento *</label>
          <input type="date" name="fecha_ultimo" class="form-control" value="${mp.fecha_ultimo}" required>
        </div>
        <div class="form-group full-width">
          <label>Fecha Próximo Mantenimiento *</label>
          <input type="date" name="fecha_proximo" class="form-control" value="${mp.fecha_proximo}" required>
        </div>
      </div>
    `;

    app.openModal('Editar Tarea Preventiva', formHtml, async (formData) => {
      try {
        const res = await fetch(`/api/mantenimiento-preventivo/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Tarea preventiva actualizada', 'success');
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

  async deletePreventivo(id) {
    if (!confirm('¿Desea eliminar esta tarea preventiva?')) return;
    try {
      const res = await fetch(`/api/mantenimiento-preventivo/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        app.showToast('Tarea preventiva eliminada', 'success');
        this.render();
        dashboardModule.loadSummary();
      } else {
        app.showToast(json.message || 'Error al eliminar', 'error');
      }
    } catch (err) {
      app.showToast('Error al conectar con el servidor', 'error');
    }
  }
};
