import { query, isPgActive, getMemoryStore } from '../../shared/database.js';
import { successResponse, errorResponse } from '../../shared/helpers.js';

export const getDashboardSummary = async (req, res) => {
  try {
    if (isPgActive()) {
      const sqlEquipos = `
        SELECT 
          COUNT(*)::int AS total_equipos,
          COUNT(*) FILTER (WHERE estado = 'operativo')::int AS operativos,
          COUNT(*) FILTER (WHERE estado = 'detenido')::int AS detenidos,
          COUNT(*) FILTER (WHERE estado = 'en mantenimiento')::int AS en_mantenimiento
        FROM equipos;
      `;

      const sqlSolicitudes = `
        SELECT COUNT(*)::int AS solicitudes_pendientes
        FROM solicitudes
        WHERE estado = 'Pendiente';
      `;

      const sqlOrdenes = `
        SELECT 
          COUNT(*) FILTER (WHERE estado = 'pendiente')::int AS ordenes_pendientes,
          COUNT(*) FILTER (WHERE estado = 'en proceso')::int AS ordenes_en_proceso,
          COUNT(*) FILTER (WHERE estado = 'finalizada')::int AS ordenes_finalizadas
        FROM ordenes;
      `;

      const sqlPreventivos = `
        SELECT COUNT(*)::int AS total_preventivos
        FROM mantenimiento_preventivo;
      `;

      const sqlRepuestos = `
        SELECT COUNT(*)::int AS total_repuestos
        FROM repuestos;
      `;

      const [resEq, resSol, resOrd, resPrev, resRep] = await Promise.all([
        query(sqlEquipos),
        query(sqlSolicitudes),
        query(sqlOrdenes),
        query(sqlPreventivos),
        query(sqlRepuestos)
      ]);

      const eq = resEq.rows[0] || {};
      const sol = resSol.rows[0] || {};
      const ord = resOrd.rows[0] || {};
      const prev = resPrev.rows[0] || {};
      const rep = resRep.rows[0] || {};

      const summary = {
        equipos: {
          total: eq.total_equipos || 0,
          operativos: eq.operativos || 0,
          detenidos: eq.detenidos || 0,
          en_mantenimiento: eq.en_mantenimiento || 0
        },
        solicitudes_pendientes: sol.solicitudes_pendientes || 0,
        ordenes: {
          pendientes: ord.ordenes_pendientes || 0,
          en_proceso: ord.ordenes_en_proceso || 0,
          finalizadas: ord.ordenes_finalizadas || 0
        },
        preventivos_registrados: prev.total_preventivos || 0,
        repuestos_registrados: rep.total_repuestos || 0
      };

      return successResponse(res, summary, 'Resumen de Dashboard obtenido correctamente');
    } else {
      const store = getMemoryStore();
      const summary = {
        equipos: {
          total: store.equipos.length,
          operativos: store.equipos.filter(e => e.estado === 'operativo').length,
          detenidos: store.equipos.filter(e => e.estado === 'detenido').length,
          en_mantenimiento: store.equipos.filter(e => e.estado === 'en mantenimiento').length
        },
        solicitudes_pendientes: store.solicitudes.filter(s => s.estado === 'Pendiente').length,
        ordenes: {
          pendientes: store.ordenes.filter(o => o.estado === 'pendiente').length,
          en_proceso: store.ordenes.filter(o => o.estado === 'en proceso').length,
          finalizadas: store.ordenes.filter(o => o.estado === 'finalizada').length
        },
        preventivos_registrados: store.mantenimiento_preventivo.length,
        repuestos_registrados: store.repuestos.length
      };

      return successResponse(res, summary, 'Resumen de Dashboard obtenido correctamente');
    }
  } catch (error) {
    return errorResponse(res, 'Error al obtener resumen de dashboard: ' + error.message);
  }
};
