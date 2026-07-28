/**
 * Módulo de Gestión de Equipos (Assets/Equipment)
 */
const equiposModule = {
  data: [],

  async render() {
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        this.data = json.data;
        this.renderTable(this.data);
      }
    } catch (err) {
      app.showToast('Error al obtener equipos', 'error');
    }
  },

  renderTable(list) {
    const tbody = document.getElementById('equipos-table-body');
    if (!list || list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding:24px;">No se encontraron equipos registrados.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(e => {
      let badgeClass = 'badge-success';
      if (e.estado === 'detenido') badgeClass = 'badge-warning';
      if (e.estado === 'en mantenimiento') badgeClass = 'badge-danger';

      return `
        <tr>
          <td><span style="font-family:'JetBrains Mono', monospace; font-weight:600; color:#60a5fa;">${app.escapeHtml(e.codigo)}</span></td>
          <td><strong>${app.escapeHtml(e.nombre)}</strong></td>
          <td>${app.escapeHtml(e.tipo)}</td>
          <td><i class="ri-map-pin-line" style="color:var(--text-dim); margin-right:4px;"></i>${app.escapeHtml(e.ubicacion)}</td>
          <td>${app.escapeHtml(e.marca)} / ${app.escapeHtml(e.modelo)}</td>
          <td><span class="badge ${badgeClass}">${e.estado}</span></td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="equiposModule.openEditModal(${e.id})" title="Editar"><i class="ri-edit-line"></i></button>
            <button class="btn btn-danger btn-sm" onclick="equiposModule.deleteEquipo(${e.id})" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterTable() {
    const term = document.getElementById('equipos-search').value.toLowerCase().trim();
    if (!term) {
      this.renderTable(this.data);
      return;
    }
    const filtered = this.data.filter(e =>
      e.codigo.toLowerCase().includes(term) ||
      e.nombre.toLowerCase().includes(term) ||
      e.tipo.toLowerCase().includes(term) ||
      e.ubicacion.toLowerCase().includes(term) ||
      e.marca.toLowerCase().includes(term) ||
      e.modelo.toLowerCase().includes(term)
    );
    this.renderTable(filtered);
  },

  openCreateModal() {
    const formHtml = `
      <div class="form-grid">
        <div class="form-group">
          <label>Código del Equipo *</label>
          <input type="text" name="codigo" class="form-control" placeholder="Ej. EQ-CON-001" required>
        </div>
        <div class="form-group">
          <label>Nombre del Equipo *</label>
          <input type="text" name="nombre" class="form-control" placeholder="Ej. Prensa Hidráulica" required>
        </div>
        <div class="form-group">
          <label>Tipo de Equipo *</label>
          <input type="text" name="tipo" class="form-control" placeholder="Ej. Conformado Mecánico" required>
        </div>
        <div class="form-group">
          <label>Ubicación / Área *</label>
          <input type="text" name="ubicacion" class="form-control" placeholder="Ej. Área de conformado mecánico" required list="areas-list">
          <datalist id="areas-list">
            <option value="Área de conformado mecánico">
            <option value="Mecanizado">
            <option value="Área de calderería">
            <option value="Línea de Ensamble">
          </datalist>
        </div>
        <div class="form-group">
          <label>Marca *</label>
          <input type="text" name="marca" class="form-control" placeholder="Ej. Enerpac" required>
        </div>
        <div class="form-group">
          <label>Modelo *</label>
          <input type="text" name="modelo" class="form-control" placeholder="Ej. H-Frame 200" required>
        </div>
        <div class="form-group full-width">
          <label>Estado Operativo *</label>
          <select name="estado" class="form-control" required>
            <option value="operativo">Operativo</option>
            <option value="detenido">Detenido</option>
            <option value="en mantenimiento">En Mantenimiento</option>
          </select>
        </div>
      </div>
    `;

    app.openModal('Registrar Nuevo Equipo', formHtml, async (formData) => {
      try {
        const res = await fetch('/api/equipos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Equipo registrado exitosamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al guardar equipo', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  async openEditModal(id) {
    const equipo = this.data.find(e => e.id === id);
    if (!equipo) return;

    const formHtml = `
      <div class="form-grid">
        <div class="form-group">
          <label>Código del Equipo *</label>
          <input type="text" name="codigo" class="form-control" value="${app.escapeHtml(equipo.codigo)}" required>
        </div>
        <div class="form-group">
          <label>Nombre del Equipo *</label>
          <input type="text" name="nombre" class="form-control" value="${app.escapeHtml(equipo.nombre)}" required>
        </div>
        <div class="form-group">
          <label>Tipo de Equipo *</label>
          <input type="text" name="tipo" class="form-control" value="${app.escapeHtml(equipo.tipo)}" required>
        </div>
        <div class="form-group">
          <label>Ubicación / Área *</label>
          <input type="text" name="ubicacion" class="form-control" value="${app.escapeHtml(equipo.ubicacion)}" required>
        </div>
        <div class="form-group">
          <label>Marca *</label>
          <input type="text" name="marca" class="form-control" value="${app.escapeHtml(equipo.marca)}" required>
        </div>
        <div class="form-group">
          <label>Modelo *</label>
          <input type="text" name="modelo" class="form-control" value="${app.escapeHtml(equipo.modelo)}" required>
        </div>
        <div class="form-group full-width">
          <label>Estado Operativo *</label>
          <select name="estado" class="form-control" required>
            <option value="operativo" ${equipo.estado === 'operativo' ? 'selected' : ''}>Operativo</option>
            <option value="detenido" ${equipo.estado === 'detenido' ? 'selected' : ''}>Detenido</option>
            <option value="en mantenimiento" ${equipo.estado === 'en mantenimiento' ? 'selected' : ''}>En Mantenimiento</option>
          </select>
        </div>
      </div>
    `;

    app.openModal('Editar Equipo', formHtml, async (formData) => {
      try {
        const res = await fetch(`/api/equipos/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Equipo actualizado exitosamente', 'success');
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

  async deleteEquipo(id) {
    if (!confirm('¿Está seguro de que desea eliminar este equipo? Se eliminarán también las referencias asociadas.')) return;
    try {
      const res = await fetch(`/api/equipos/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        app.showToast('Equipo eliminado correctamente', 'success');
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
