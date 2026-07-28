import { query, isPgActive, getMemoryStore } from '../../shared/database.js';

export const PreventivoModel = {
  async getAll() {
    if (isPgActive()) {
      const sql = `
        SELECT mp.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo, e.ubicacion AS equipo_ubicacion
        FROM mantenimiento_preventivo mp
        JOIN equipos e ON mp.equipo_id = e.id
        ORDER BY mp.id DESC
      `;
      const res = await query(sql);
      return res.rows;
    } else {
      const store = getMemoryStore();
      return store.mantenimiento_preventivo.map(mp => {
        const equipo = store.equipos.find(e => e.id === Number(mp.equipo_id));
        return {
          ...mp,
          equipo_nombre: equipo ? equipo.nombre : mp.equipo_nombre || 'N/A',
          equipo_codigo: equipo ? equipo.codigo : mp.equipo_codigo || 'N/A',
          equipo_ubicacion: equipo ? equipo.ubicacion : 'N/A'
        };
      }).reverse();
    }
  },

  async getById(id) {
    if (isPgActive()) {
      const sql = `
        SELECT mp.*, e.nombre AS equipo_nombre, e.codigo AS equipo_codigo
        FROM mantenimiento_preventivo mp
        JOIN equipos e ON mp.equipo_id = e.id
        WHERE mp.id = $1
      `;
      const res = await query(sql, [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const mp = store.mantenimiento_preventivo.find(m => m.id === Number(id));
      if (!mp) return null;
      const equipo = store.equipos.find(e => e.id === Number(mp.equipo_id));
      return {
        ...mp,
        equipo_nombre: equipo ? equipo.nombre : mp.equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : mp.equipo_codigo
      };
    }
  },

  async create(data) {
    const { equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo } = data;
    if (isPgActive()) {
      const res = await query(
        `INSERT INTO mantenimiento_preventivo (equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo]
      );
      return res.rows[0];
    } else {
      const store = getMemoryStore();
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      const nuevaTarea = {
        id: store.counters.mantenimiento_preventivo++,
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : 'Equipo N/A',
        equipo_codigo: equipo ? equipo.codigo : '',
        nombre,
        frecuencia,
        fecha_ultimo,
        fecha_proximo,
        created_at: new Date().toISOString()
      };
      store.mantenimiento_preventivo.push(nuevaTarea);
      return nuevaTarea;
    }
  },

  async update(id, data) {
    const { equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo } = data;
    if (isPgActive()) {
      const res = await query(
        `UPDATE mantenimiento_preventivo
         SET equipo_id = $1, nombre = $2, frecuencia = $3, fecha_ultimo = $4, fecha_proximo = $5, updated_at = CURRENT_TIMESTAMP
         WHERE id = $6
         RETURNING *`,
        [equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo, id]
      );
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.mantenimiento_preventivo.findIndex(m => m.id === Number(id));
      if (index === -1) return null;
      const equipo = store.equipos.find(e => e.id === Number(equipo_id));
      store.mantenimiento_preventivo[index] = {
        ...store.mantenimiento_preventivo[index],
        equipo_id: Number(equipo_id),
        equipo_nombre: equipo ? equipo.nombre : store.mantenimiento_preventivo[index].equipo_nombre,
        equipo_codigo: equipo ? equipo.codigo : store.mantenimiento_preventivo[index].equipo_codigo,
        nombre,
        frecuencia,
        fecha_ultimo,
        fecha_proximo,
        updated_at: new Date().toISOString()
      };
      return store.mantenimiento_preventivo[index];
    }
  },

  async delete(id) {
    if (isPgActive()) {
      const res = await query('DELETE FROM mantenimiento_preventivo WHERE id = $1 RETURNING *', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.mantenimiento_preventivo.findIndex(m => m.id === Number(id));
      if (index === -1) return null;
      return store.mantenimiento_preventivo.splice(index, 1)[0];
    }
  }
};
