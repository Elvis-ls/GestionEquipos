import { query, isPgActive, getMemoryStore } from '../../shared/database.js';

export const EquiposModel = {
  async getAll() {
    if (isPgActive()) {
      const res = await query('SELECT * FROM equipos ORDER BY id DESC');
      return res.rows;
    } else {
      const store = getMemoryStore();
      return store.equipos.slice().reverse();
    }
  },

  async getById(id) {
    if (isPgActive()) {
      const res = await query('SELECT * FROM equipos WHERE id = $1', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      return store.equipos.find(e => e.id === Number(id)) || null;
    }
  },

  async getByCodigo(codigo) {
    if (isPgActive()) {
      const res = await query('SELECT * FROM equipos WHERE codigo = $1', [codigo]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      return store.equipos.find(e => e.codigo.toLowerCase() === codigo.toLowerCase()) || null;
    }
  },

  async create(data) {
    const { codigo, nombre, tipo, ubicacion, marca, modelo, estado } = data;
    if (isPgActive()) {
      const res = await query(
        `INSERT INTO equipos (codigo, nombre, tipo, ubicacion, marca, modelo, estado)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [codigo, nombre, tipo, ubicacion, marca, modelo, estado]
      );
      return res.rows[0];
    } else {
      const store = getMemoryStore();
      const newEquipo = {
        id: store.counters.equipos++,
        codigo,
        nombre,
        tipo,
        ubicacion,
        marca,
        modelo,
        estado,
        created_at: new Date().toISOString()
      };
      store.equipos.push(newEquipo);
      return newEquipo;
    }
  },

  async update(id, data) {
    const { codigo, nombre, tipo, ubicacion, marca, modelo, estado } = data;
    if (isPgActive()) {
      const res = await query(
        `UPDATE equipos
         SET codigo = $1, nombre = $2, tipo = $3, ubicacion = $4, marca = $5, modelo = $6, estado = $7, updated_at = CURRENT_TIMESTAMP
         WHERE id = $8
         RETURNING *`,
        [codigo, nombre, tipo, ubicacion, marca, modelo, estado, id]
      );
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.equipos.findIndex(e => e.id === Number(id));
      if (index === -1) return null;
      store.equipos[index] = {
        ...store.equipos[index],
        codigo,
        nombre,
        tipo,
        ubicacion,
        marca,
        modelo,
        estado,
        updated_at: new Date().toISOString()
      };
      return store.equipos[index];
    }
  },

  async delete(id) {
    if (isPgActive()) {
      const res = await query('DELETE FROM equipos WHERE id = $1 RETURNING *', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.equipos.findIndex(e => e.id === Number(id));
      if (index === -1) return null;
      const deleted = store.equipos.splice(index, 1)[0];
      return deleted;
    }
  }
};
