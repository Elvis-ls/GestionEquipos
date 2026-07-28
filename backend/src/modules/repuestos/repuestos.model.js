import { query, isPgActive, getMemoryStore } from '../../shared/database.js';

export const RepuestosModel = {
  async getAll() {
    if (isPgActive()) {
      const res = await query('SELECT * FROM repuestos ORDER BY id DESC');
      return res.rows;
    } else {
      const store = getMemoryStore();
      return store.repuestos.slice().reverse();
    }
  },

  async getById(id) {
    if (isPgActive()) {
      const res = await query('SELECT * FROM repuestos WHERE id = $1', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      return store.repuestos.find(r => r.id === Number(id)) || null;
    }
  },

  async getByCodigo(codigo) {
    if (isPgActive()) {
      const res = await query('SELECT * FROM repuestos WHERE codigo = $1', [codigo]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      return store.repuestos.find(r => r.codigo.toLowerCase() === codigo.toLowerCase()) || null;
    }
  },

  async create(data) {
    const { codigo, nombre, cantidad, precio_unitario } = data;
    const cant = Number(cantidad);
    const precio = Number(precio_unitario);

    if (isPgActive()) {
      const res = await query(
        `INSERT INTO repuestos (codigo, nombre, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [codigo, nombre, cant, precio]
      );
      return res.rows[0];
    } else {
      const store = getMemoryStore();
      const nuevoRepuesto = {
        id: store.counters.repuestos++,
        codigo,
        nombre,
        cantidad: cant,
        precio_unitario: precio,
        created_at: new Date().toISOString()
      };
      store.repuestos.push(nuevoRepuesto);
      return nuevoRepuesto;
    }
  },

  async update(id, data) {
    const { codigo, nombre, cantidad, precio_unitario } = data;
    const cant = Number(cantidad);
    const precio = Number(precio_unitario);

    if (isPgActive()) {
      const res = await query(
        `UPDATE repuestos
         SET codigo = $1, nombre = $2, cantidad = $3, precio_unitario = $4, updated_at = CURRENT_TIMESTAMP
         WHERE id = $5
         RETURNING *`,
        [codigo, nombre, cant, precio, id]
      );
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.repuestos.findIndex(r => r.id === Number(id));
      if (index === -1) return null;
      store.repuestos[index] = {
        ...store.repuestos[index],
        codigo,
        nombre,
        cantidad: cant,
        precio_unitario: precio,
        updated_at: new Date().toISOString()
      };
      return store.repuestos[index];
    }
  },

  async delete(id) {
    if (isPgActive()) {
      const res = await query('DELETE FROM repuestos WHERE id = $1 RETURNING *', [id]);
      return res.rows[0] || null;
    } else {
      const store = getMemoryStore();
      const index = store.repuestos.findIndex(r => r.id === Number(id));
      if (index === -1) return null;
      return store.repuestos.splice(index, 1)[0];
    }
  }
};
