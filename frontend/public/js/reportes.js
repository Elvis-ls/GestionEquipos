/**
 * Módulo de Reportes Básicos, Filtrado y Exportación a CSV / Impresión
 */
const reportesModule = {
  currentData: [],
  currentType: 'ordenes',

  async render() {
    await this.populateEquiposFilter();
    this.onReportTypeChange();
  },

  async populateEquiposFilter() {
    try {
      const res = await fetch('/api/equipos');
      const json = await res.json();
      if (json.success) {
        const select = document.getElementById('report-equipo-filter');
        select.innerHTML = '<option value="">Todos los equipos</option>' +
          json.data.map(e => `<option value="${e.id}">${app.escapeHtml(e.nombre)} (${e.codigo})</option>`).join('');
      }
    } catch (e) {}
  },

  onReportTypeChange() {
    this.currentType = document.getElementById('report-type-select').value;
    const ordenesOnlyFilters = document.querySelectorAll('.filter-ordenes-only');

    if (this.currentType === 'ordenes') {
      ordenesOnlyFilters.forEach(el => el.style.display = 'flex');
    } else {
      ordenesOnlyFilters.forEach(el => el.style.display = 'none');
    }

    this.generateReport();
  },

  async generateReport() {
    const type = this.currentType;
    let url = `/api/${type}`;

    if (type === 'ordenes') {
      const equipoId = document.getElementById('report-equipo-filter').value;
      const tipo = document.getElementById('report-tipo-filter').value;
      const estado = document.getElementById('report-estado-filter').value;

      const params = new URLSearchParams();
      if (equipoId) params.append('equipo_id', equipoId);
      if (tipo) params.append('tipo', tipo);
      if (estado) params.append('estado', estado);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }

    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) {
        this.currentData = json.data;
        this.renderReportTable(type, json.data);
      }
    } catch (err) {
      app.showToast('Error al generar reporte', 'error');
    }
  },

  renderReportTable(type, data) {
    const thead = document.getElementById('reportes-table-head');
    const tbody = document.getElementById('reportes-table-body');

    if (!data || data.length === 0) {
      thead.innerHTML = '';
      tbody.innerHTML = `<tr><td style="text-align:center; color:var(--text-muted); padding:32px;">No se encontraron registros para este filtro.</td></tr>`;
      return;
    }

    if (type === 'ordenes') {
      thead.innerHTML = `
        <tr>
          <th>N° Orden</th>
          <th>Equipo</th>
          <th>Tipo</th>
          <th>Técnico</th>
          <th>F. Programada</th>
          <th>F. Finalización</th>
          <th>Estado</th>
          <th>Costo ($)</th>
        </tr>
      `;
      tbody.innerHTML = data.map(o => `
        <tr>
          <td>#OT-${o.id}</td>
          <td>${app.escapeHtml(o.equipo_nombre)} (${o.equipo_codigo})</td>
          <td>${o.tipo}</td>
          <td>${app.escapeHtml(o.tecnico)}</td>
          <td>${o.fecha_programada}</td>
          <td>${o.fecha_finalizacion || '-'}</td>
          <td>${o.estado}</td>
          <td>$ ${Number(o.costo_total || 0).toFixed(2)}</td>
        </tr>
      `).join('');
    } else if (type === 'equipos') {
      thead.innerHTML = `
        <tr>
          <th>Código</th>
          <th>Nombre</th>
          <th>Tipo</th>
          <th>Ubicación</th>
          <th>Marca / Modelo</th>
          <th>Estado</th>
        </tr>
      `;
      tbody.innerHTML = data.map(e => `
        <tr>
          <td>${app.escapeHtml(e.codigo)}</td>
          <td>${app.escapeHtml(e.nombre)}</td>
          <td>${app.escapeHtml(e.tipo)}</td>
          <td>${app.escapeHtml(e.ubicacion)}</td>
          <td>${app.escapeHtml(e.marca)} / ${app.escapeHtml(e.modelo)}</td>
          <td>${e.estado}</td>
        </tr>
      `).join('');
    } else if (type === 'solicitudes') {
      thead.innerHTML = `
        <tr>
          <th>ID Solicitud</th>
          <th>Equipo</th>
          <th>Fecha</th>
          <th>Descripción</th>
          <th>Prioridad</th>
          <th>Estado</th>
        </tr>
      `;
      tbody.innerHTML = data.map(s => `
        <tr>
          <td>#SOL-${s.id}</td>
          <td>${app.escapeHtml(s.equipo_nombre)}</td>
          <td>${s.fecha}</td>
          <td>${app.escapeHtml(s.descripcion)}</td>
          <td>${s.prioridad}</td>
          <td>${s.estado}</td>
        </tr>
      `).join('');
    } else if (type === 'preventivo') {
      thead.innerHTML = `
        <tr>
          <th>ID Tarea</th>
          <th>Equipo</th>
          <th>Descripción Tarea</th>
          <th>Frecuencia</th>
          <th>Último Mantenimiento</th>
          <th>Próximo Mantenimiento</th>
        </tr>
      `;
      tbody.innerHTML = data.map(p => `
        <tr>
          <td>#MP-${p.id}</td>
          <td>${app.escapeHtml(p.equipo_nombre)}</td>
          <td>${app.escapeHtml(p.nombre)}</td>
          <td>${p.frecuencia}</td>
          <td>${p.fecha_ultimo}</td>
          <td>${p.fecha_proximo}</td>
        </tr>
      `).join('');
    } else if (type === 'repuestos') {
      thead.innerHTML = `
        <tr>
          <th>Código</th>
          <th>Nombre Repuesto</th>
          <th>Cantidad Disponibles</th>
          <th>Precio Unitario ($)</th>
          <th>Valor Total Stock ($)</th>
        </tr>
      `;
      tbody.innerHTML = data.map(r => `
        <tr>
          <td>${app.escapeHtml(r.codigo)}</td>
          <td>${app.escapeHtml(r.nombre)}</td>
          <td>${r.cantidad}</td>
          <td>$ ${Number(r.precio_unitario).toFixed(2)}</td>
          <td>$ ${(Number(r.cantidad) * Number(r.precio_unitario)).toFixed(2)}</td>
        </tr>
      `).join('');
    }
  },

  exportCSV() {
    if (!this.currentData || this.currentData.length === 0) {
      app.showToast('No hay datos para exportar', 'error');
      return;
    }

    const rows = [];
    const headers = Object.keys(this.currentData[0]);
    rows.push(headers.join(','));

    for (const item of this.currentData) {
      const values = headers.map(header => {
        let val = item[header] === null || item[header] === undefined ? '' : String(item[header]);
        val = val.replace(/"/g, '""');
        if (val.includes(',') || val.includes('\n')) {
          val = `"${val}"`;
        }
        return val;
      });
      rows.push(values.join(','));
    }

    const csvString = rows.join('\n');
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_${this.currentType}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    app.showToast(`Reporte de ${this.currentType} exportado a CSV exitosamente`, 'success');
  }
};
