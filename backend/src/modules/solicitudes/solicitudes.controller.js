import { SolicitudesModel } from './solicitudes.model.js';
import { EquiposModel } from '../equipos/equipos.model.js';
import { successResponse, errorResponse, notFoundResponse, badRequestResponse } from '../../shared/helpers.js';
import { validateSolicitud } from '../../shared/validators.js';

export const getSolicitudes = async (req, res) => {
  try {
    const solicitudes = await SolicitudesModel.getAll();
    return successResponse(res, solicitudes, 'Listado de solicitudes obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al obtener solicitudes: ' + error.message);
  }
};

export const getSolicitudById = async (req, res) => {
  try {
    const { id } = req.params;
    const solicitud = await SolicitudesModel.getById(id);
    if (!solicitud) {
      return notFoundResponse(res, 'Solicitud no encontrada');
    }
    return successResponse(res, solicitud, 'Solicitud obtenida correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar solicitud: ' + error.message);
  }
};

export const createSolicitud = async (req, res) => {
  try {
    const { isValid, errors } = validateSolicitud(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const nuevaSolicitud = await SolicitudesModel.create(req.body);
    return successResponse(res, nuevaSolicitud, 'Solicitud de mantenimiento registrada correctamente', 201);
  } catch (error) {
    return errorResponse(res, 'Error al registrar la solicitud: ' + error.message);
  }
};

export const updateSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await SolicitudesModel.getById(id);
    if (!existe) {
      return notFoundResponse(res, 'La solicitud no existe');
    }

    const { isValid, errors } = validateSolicitud(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const actualizada = await SolicitudesModel.update(id, req.body);
    return successResponse(res, actualizada, 'Solicitud actualizada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al actualizar la solicitud: ' + error.message);
  }
};

export const deleteSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminada = await SolicitudesModel.delete(id);
    if (!eliminada) {
      return notFoundResponse(res, 'Solicitud no encontrada');
    }
    return successResponse(res, eliminada, 'Solicitud eliminada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al eliminar la solicitud: ' + error.message);
  }
};
