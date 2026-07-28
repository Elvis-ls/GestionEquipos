import { query, isPgActive, getMemoryStore } from '../../shared/database.js';

export const OrdenesModel = {
  async getAll(filters = {}) {
    if (isPgActive()) {
      let sql = `
        SELECT o.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo, e.ubicacion AS equipo_ubicacion
        FROM ordenes o
        JOIN equipos e ON o.equipo_id = e.id
        WHERE 1=1
      `;
      const params = [];

      if (filters.equipo_id) {
        params.push(filters.equipo_id);
        sql += ` AND o.equipo_id = $${params.length}`;
      }
      if (filters.tipo) {
        params.push(filters.tipo);
        sql += ` AND o.tipo = $${params.length}`;
      }
      if (filters.estado) {
        params.push(filters.estado);
        sql += ` AND o.estado = $${params.length}`;
      }
      if (filters.fecha_inicio) {
        params.push(filters.fecha_inicio);
        sql += ` AND o.fecha_programada >= $${params.length}`;
      }
      if (filters.fecha_fin) {
        params.push(filters.fecha_fin);
        sql += ` AND o.fecha_programada <= $${params.length}`;
      }

      sql += ' ORDER BY o.id DESC';
      const res = await query(sql, params);
      return res.rows;
    } else {
      const store = getMemoryStore();
      return store.ordenes.filter(o => {
        const equipo = store.equipos.find(e => e.id === Number(o.equipo_id));
        if (filters.equipo_id && Number(o.equipo_id) !== Number(filters.equipo_id)) return false;
        if (filters.tipo && o.tipo.toLowerCase() !== filters.tipo.toLowerCase()) return false;
        if (filters.estado && o.estado.toLowerCase() !== filters.estado.toLowerCase()) return false;
        if (filters.fecha_inicio && o.fecha_programada < filters.fecha_inicio) return false;
        if (filters.fecha_fin && o.fecha_programada > filters.fecha_fin) return false;
        return true;
      }).map(o => {
        const equipo = store.equipos.find(e => e.id === Number(o.equipo_id));
        return {
          ...o,
          equipo_nombre: equipo ? equipo.nombre : o.equipo_nombre || 'N/A',
          equipo_codigo: equipo ? equipo.codigo : o.equipo_codigo || 'N/A',
          equipo_ubicacion: equipo ? equipo.ubicacion : 'N/A'
        };
      }).reverse();
    }
  },

  async getById(id) {
    if (isPgActive()) {
      const sql = `
        SELECT o.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo
        FROM ordenes o
        JOIN equipos e ON o.equipo_id = e.id
        WHERE o.id = $1
      `;
      const res = await query(sql, [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const orden = store.ordenes.find(o => o.id === Number(id));
      if (!orden) return null;
      const equipo = store.equipos.find(e => e.id === Number(orden.equipo_id));
      return {
        ...orden,
        equipo_nombre: equipo ? equipo.nombre : orden.equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : orden.equipo_codigo
      };
    }
  },

  async create(data) {
    const { solicitud_id, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, fecha_finalizacion, costo_total } = data;
    const finalCosto = costo_total !== undefined && costo_total !== null && costo_total !== '' ? Number(costo_total) : 0;
    const solId = solicitud_id ? Number(solicitud_id) : null;
    const finalFechaFin = fecha_finalizacion || null;

    if (isPgActive()) {
      const res = await query(
        `INSERT INTO ordenes (solicitud_id, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, fecha_finalizacion, costo_total)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [solId, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, finalFechaFin, finalCosto]
      );
      
      // Si fue creada a partir de una solicitud, opcionalmente actualizar el estado de la solicitud a 'Atendida'
      if (solId) {
        await query(`UPDATE solicitudes SET estado = 'Atendida' WHERE id = $1`, [solId]);
      }
      return res.rows[0];
    } else {
      const store = getMemoryStore();
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      const nuevaOrden = {
        id: store.counters.ordenes++,
        solicitud_id: solId,
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : 'Equipo N/A',
        equipo_codigo: equipo ? equipo.codigo : '',
        tipo,
        tecnico,
        fecha_programada,
        actividades,
        estado,
        fecha_finalizacion: finalFechaFin,
        costo_total: finalCosto,
        created_at: new Date().toISOString()
      };
      store.ordenes.push(nuevaOrden);

      if (solId) {
        const solObj = store.solicitudes.find(s => s.id === solId);
        if (solObj) solObj.estado = 'Atendida';
      }

      return nuevaOrden;
    }
  },

  async update(id, data) {
    const { solicitud_id, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, fecha_finalizacion, costo_total } = data;
    const finalCosto = costo_total !== undefined && costo_total !== null && costo_total !== '' ? Number(costo_total) : 0;
    const solId = solicitud_id ? Number(solicitud_id) : null;
    const finalFechaFin = fecha_finalizacion || null;

    if (isPgActive()) {
      const res = await query(
        `UPDATE ordenes
         SET solicitud_id = $1, equipo_id = $2, tipo = $3, tecnico = $4, fecha_programada = $5, actividades = $6, estado = $7, fecha_finalizacion = $8, costo_total = $9, updated_at = CURRENT_TIMESTAMP
         WHERE id = $10
         RETURNING *`,
        [solId, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, finalFechaFin, finalCosto, id]
      );
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.ordenes.findIndex(o => o.id === Number(id));
      if (index === -1) return null;
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      store.ordenes[index] = {
        ...store.ordenes[index],
        solicitud_id: solId,
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : store.ordenes[index].equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : store.ordenes[index].equipo_codigo,
        tipo,
        tecnico,
        fecha_programada,
        actividades,
        estado,
        fecha_finalizacion: finalFechaFin,
        costo_total: finalCosto,
        updated_at: new Date().toISOString()
      };
      return store.ordenes[index];
    }
  },

  async delete(id) {
    if (isPgActive()) {
      const res = await query('DELETE FROM ordenes WHERE id = $1 RETURNING *', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.ordenes.findIndex(o => o.id === Number(id));
      if (index === -1) return null;
      return store.ordenes.splice(index, 1)[0];
    }
  }
};
