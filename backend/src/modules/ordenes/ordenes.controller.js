import { OrdenesModel } from './ordenes.model.js';
import { EquiposModel } from '../equipos/equipos.model.js';
import { successResponse, errorResponse, notFoundResponse, badRequestResponse } from '../../shared/helpers.js';
import { validateOrden } from '../../shared/validators.js';

export const getOrdenes = async (req, res) => {
  try {
    const filters = {
      equipo_id: req.query.equipo_id,
      tipo: req.query.tipo,
      estado: req.query.estado,
      fecha_inicio: req.query.fecha_inicio,
      fecha_fin: req.query.fecha_fin
    };
    const ordenes = await OrdenesModel.getAll(filters);
    return successResponse(res, ordenes, 'Listado de órdenes de trabajo obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar órdenes: ' + error.message);
  }
};

export const getOrdenById = async (req, res) => {
  try {
    const { id } = req.params;
    const orden = await OrdenesModel.getById(id);
    if (!orden) {
      return notFoundResponse(res, 'Orden de trabajo no encontrada');
    }
    return successResponse(res, orden, 'Orden de trabajo obtenida correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar orden: ' + error.message);
  }
};

export const createOrden = async (req, res) => {
  try {
    const { isValid, errors } = validateOrden(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const nuevaOrden = await OrdenesModel.create(req.body);
    return successResponse(res, nuevaOrden, 'Orden de trabajo creada correctamente', 201);
  } catch (error) {
    return errorResponse(res, 'Error al crear orden de trabajo: ' + error.message);
  }
};

export const updateOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await OrdenesModel.getById(id);
    if (!existe) {
      return notFoundResponse(res, 'Orden de trabajo no encontrada');
    }

    const { isValid, errors } = validateOrden(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const actualizada = await OrdenesModel.update(id, req.body);
    return successResponse(res, actualizada, 'Orden de trabajo actualizada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al actualizar orden de trabajo: ' + error.message);
  }
};

export const deleteOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminada = await OrdenesModel.delete(id);
    if (!eliminada) {
      return notFoundResponse(res, 'Orden de trabajo no encontrada');
    }
    return successResponse(res, eliminada, 'Orden de trabajo eliminada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al eliminar orden de trabajo: ' + error.message);
  }
};
