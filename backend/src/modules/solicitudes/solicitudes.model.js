import { query, isPgActive, getMemoryStore } from '../../shared/database.js';

export const SolicitudesModel = {
  async getAll() {
    if (isPgActive()) {
      const sql = `
        SELECT s.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo, e.ubicacion AS equipo_ubicacion
        FROM solicitudes s
        JOIN equipos e ON s.equipo_id = e.id
        ORDER BY s.id DESC
      `;
      const res = await query(sql);
      return res.rows;
    } else {
      const store = getMemoryStore();
      return store.solicitudes.map(s => {
        const equipo = store.equipos.find(e => e.id === Number(s.equipo_id));
        return {
          ...s,
          equipo_nombre: equipo ? equipo.nombre : s.equipo_nombre || 'Equipo no especificado',
          equipo_codigo: equipo ? equipo.codigo : s.equipo_codigo || 'N/A',
          equipo_ubicacion: equipo ? equipo.ubicacion : 'N/A'
        };
      }).reverse();
    }
  },

  async getById(id) {
    if (isPgActive()) {
      const sql = `
        SELECT s.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo
        FROM solicitudes s
        JOIN equipos e ON s.equipo_id = e.id
        WHERE s.id = $1
      `;
      const res = await query(sql, [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const sol = store.solicitudes.find(s => s.id === Number(id));
      if (!sol) return null;
      const equipo = store.equipos.find(e => e.id === Number(sol.equipo_id));
      return {
        ...sol,
        equipo_nombre: equipo ? equipo.nombre : sol.equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : sol.equipo_codigo
      };
    }
  },

  async create(data) {
    const { equipo_id, fecha, descripcion, prioridad, estado } = data;
    if (isPgActive()) {
      const res = await query(
        `INSERT INTO solicitudes (equipo_id, fecha, descripcion, prioridad, estado)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [equipo_id, fecha, descripcion, prioridad, estado]
      );
      return res.rows[0];
    } else {
      const store = getMemoryStore();
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      const nuevaSolicitud = {
        id: store.counters.solicitudes++,
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : 'Equipo Desconocido',
        equipo_codigo: equipo ? equipo.codigo : '',
        fecha,
        descripcion,
        prioridad,
        estado,
        created_at: new Date().toISOString()
      };
      store.solicitudes.push(nuevaSolicitud);
      return nuevaSolicitud;
    }
  },

  async update(id, data) {
    const { equipo_id, fecha, descripcion, prioridad, estado } = data;
    if (isPgActive()) {
      const res = await query(
        `UPDATE solicitudes
         SET equipo_id = $1, fecha = $2, descripcion = $3, prioridad = $4, estado = $5, updated_at = CURRENT_TIMESTAMP
         WHERE id = $6
         RETURNING *`,
        [equipo_id, fecha, descripcion, prioridad, estado, id]
      );
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.solicitudes.findIndex(s => s.id === Number(id));
      if (index === -1) return null;
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      store.solicitudes[index] = {
        ...store.solicitudes[index],
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : store.solicitudes[index].equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : store.solicitudes[index].equipo_codigo,
        fecha,
        descripcion,
        prioridad,
        estado,
        updated_at: new Date().toISOString()
      };
      return store.solicitudes[index];
    }
  },

  async delete(id) {
    if (isPgActive()) {
      const res = await query('DELETE FROM solicitudes WHERE id = $1 RETURNING *', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.solicitudes.findIndex(s => s.id === Number(id));
      if (index === -1) return null;
      return store.solicitudes.splice(index, 1)[0];
    }
  }
};
