import { PreventivoModel } from './preventivo.model.js';
import { EquiposModel } from '../equipos/equipos.model.js';
import { successResponse, errorResponse, notFoundResponse, badRequestResponse } from '../../shared/helpers.js';
import { validatePreventivo } from '../../shared/validators.js';

export const getPreventivos = async (req, res) => {
  try {
    const preventivos = await PreventivoModel.getAll();
    return successResponse(res, preventivos, 'Listado de tareas preventivas obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar tareas preventivas: ' + error.message);
  }
};

export const getPreventivoById = async (req, res) => {
  try {
    const { id } = req.params;
    const preventivo = await PreventivoModel.getById(id);
    if (!preventivo) {
      return notFoundResponse(res, 'Tarea preventiva no encontrada');
    }
    return successResponse(res, preventivo, 'Tarea preventiva obtenida correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar tarea preventiva: ' + error.message);
  }
};

export const createPreventivo = async (req, res) => {
  try {
    const { isValid, errors } = validatePreventivo(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const nuevoPreventivo = await PreventivoModel.create(req.body);
    return successResponse(res, nuevoPreventivo, 'Tarea de mantenimiento preventivo registrada correctamente', 201);
  } catch (error) {
    return errorResponse(res, 'Error al registrar tarea preventiva: ' + error.message);
  }
};

export const updatePreventivo = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await PreventivoModel.getById(id);
    if (!existe) {
      return notFoundResponse(res, 'Tarea preventiva no encontrada');
    }

    const { isValid, errors } = validatePreventivo(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const equipo = await EquiposModel.getById(req.body.equipo_id);
    if (!equipo) {
      return badRequestResponse(res, 'El equipo seleccionado no existe');
    }

    const actualizado = await PreventivoModel.update(id, req.body);
    return successResponse(res, actualizado, 'Tarea preventiva actualizada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al actualizar tarea preventiva: ' + error.message);
  }
};

export const deletePreventivo = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await PreventivoModel.delete(id);
    if (!eliminado) {
      return notFoundResponse(res, 'Tarea preventiva no encontrada');
    }
    return successResponse(res, eliminado, 'Tarea preventiva eliminada correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al eliminar tarea preventiva: ' + error.message);
  }
};
