/**
 * Módulo de Gestión de Inventario de Repuestos (Spare Parts)
 */
const repuestosModule = {
  data: [],

  async render() {
    try {
      const res = await fetch('/api/repuestos');
      const json = await res.json();
      if (json.success) {
        this.data = json.data;
        this.renderTable(this.data);
      }
    } catch (err) {
      app.showToast('Error al obtener repuestos', 'error');
    }
  },

  renderTable(list) {
    const tbody = document.getElementById('repuestos-table-body');
    if (!list || list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted); padding:24px;">No hay repuestos registrados en el inventario.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(r => {
      const cant = Number(r.cantidad);
      const precio = Number(r.precio_unitario);
      const totalValor = cant * precio;

      let badgeStock = 'badge-success';
      if (cant <= 5) badgeStock = 'badge-danger';
      else if (cant <= 10) badgeStock = 'badge-warning';

      return `
        <tr>
          <td><span style="font-family:'JetBrains Mono', monospace; font-weight:600; color:#60a5fa;">${app.escapeHtml(r.codigo)}</span></td>
          <td><strong>${app.escapeHtml(r.nombre)}</strong></td>
          <td><span class="badge ${badgeStock}">${cant} unidades</span></td>
          <td>$ ${precio.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
          <td><strong style="color:#34d399;">$ ${totalValor.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</strong></td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="repuestosModule.openEditModal(${r.id})" title="Editar"><i class="ri-edit-line"></i></button>
            <button class="btn btn-danger btn-sm" onclick="repuestosModule.deleteRepuesto(${r.id})" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterTable() {
    const term = document.getElementById('repuestos-search').value.toLowerCase().trim();
    if (!term) {
      this.renderTable(this.data);
      return;
    }
    const filtered = this.data.filter(r =>
      r.codigo.toLowerCase().includes(term) ||
      r.nombre.toLowerCase().includes(term)
    );
    this.renderTable(filtered);
  },

  openCreateModal() {
    const formHtml = `
      <div class="form-grid">
        <div class="form-group">
          <label>Código del Repuesto *</label>
          <input type="text" name="codigo" class="form-control" placeholder="Ej. REP-HYD-01" required>
        </div>
        <div class="form-group">
          <label>Nombre del Repuesto *</label>
          <input type="text" name="nombre" class="form-control" placeholder="Ej. Filtro de Aceite Hidráulico" required>
        </div>
        <div class="form-group">
          <label>Cantidad Disponible *</label>
          <input type="number" min="0" step="1" name="cantidad" class="form-control" value="10" required>
        </div>
        <div class="form-group">
          <label>Precio Unitario ($) *</label>
          <input type="number" min="0" step="0.01" name="precio_unitario" class="form-control" placeholder="0.00" required>
        </div>
      </div>
    `;

    app.openModal('Registrar Nuevo Repuesto', formHtml, async (formData) => {
      try {
        const res = await fetch('/api/repuestos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Repuesto registrado exitosamente', 'success');
          app.closeModal();
          this.render();
          dashboardModule.loadSummary();
        } else {
          app.showToast(json.message || 'Error al guardar repuesto', 'error');
        }
      } catch (err) {
        app.showToast('Error de conexión', 'error');
      }
    });
  },

  openEditModal(id) {
    const repuesto = this.data.find(r => r.id === id);
    if (!repuesto) return;

    const formHtml = `
      <div class="form-grid">
        <div class="form-group">
          <label>Código del Repuesto *</label>
          <input type="text" name="codigo" class="form-control" value="${app.escapeHtml(repuesto.codigo)}" required>
        </div>
        <div class="form-group">
          <label>Nombre del Repuesto *</label>
          <input type="text" name="nombre" class="form-control" value="${app.escapeHtml(repuesto.nombre)}" required>
        </div>
        <div class="form-group">
          <label>Cantidad Disponible *</label>
          <input type="number" min="0" step="1" name="cantidad" class="form-control" value="${repuesto.cantidad}" required>
        </div>
        <div class="form-group">
          <label>Precio Unitario ($) *</label>
          <input type="number" min="0" step="0.01" name="precio_unitario" class="form-control" value="${repuesto.precio_unitario}" required>
        </div>
      </div>
    `;

    app.openModal('Editar Repuesto', formHtml, async (formData) => {
      try {
        const res = await fetch(`/api/repuestos/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const json = await res.json();
        if (json.success) {
          app.showToast('Repuesto actualizado exitosamente', 'success');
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

  async deleteRepuesto(id) {
    if (!confirm('¿Desea eliminar este repuesto del inventario?')) return;
    try {
      const res = await fetch(`/api/repuestos/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        app.showToast('Repuesto eliminado', 'success');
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
