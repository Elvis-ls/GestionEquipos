import { EquiposModel } from './equipos.model.js';
import { successResponse, errorResponse, notFoundResponse, badRequestResponse } from '../../shared/helpers.js';
import { validateEquipo } from '../../shared/validators.js';

export const getEquipos = async (req, res) => {
  try {
    const equipos = await EquiposModel.getAll();
    return successResponse(res, equipos, 'Listado de equipos obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al obtener el listado de equipos: ' + error.message);
  }
};

export const getEquipoById = async (req, res) => {
  try {
    const { id } = req.params;
    const equipo = await EquiposModel.getById(id);
    if (!equipo) {
      return notFoundResponse(res, 'Equipo no encontrado');
    }
    return successResponse(res, equipo, 'Equipo obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar equipo: ' + error.message);
  }
};

export const createEquipo = async (req, res) => {
  try {
    const { isValid, errors } = validateEquipo(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación de datos fallida', errors);
    }

    const existeCodigo = await EquiposModel.getByCodigo(req.body.codigo);
    if (existeCodigo) {
      return badRequestResponse(res, 'El código ingresado ya está registrado en otro equipo');
    }

    const nuevoEquipo = await EquiposModel.create(req.body);
    return successResponse(res, nuevoEquipo, 'Equipo registrado exitosamente', 201);
  } catch (error) {
    return errorResponse(res, 'Error al registrar el equipo: ' + error.message);
  }
};

export const updateEquipo = async (req, res) => {
  try {
    const { id } = req.params;
    const equipoExistente = await EquiposModel.getById(id);
    if (!equipoExistente) {
      return notFoundResponse(res, 'El equipo especificado no existe');
    }

    const { isValid, errors } = validateEquipo(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación de datos fallida', errors);
    }

    const duplicadoCodigo = await EquiposModel.getByCodigo(req.body.codigo);
    if (duplicadoCodigo && duplicadoCodigo.id !== Number(id)) {
      return badRequestResponse(res, 'El código ingresado ya pertenece a otro equipo');
    }

    const equipoActualizado = await EquiposModel.update(id, req.body);
    return successResponse(res, equipoActualizado, 'Equipo actualizado exitosamente');
  } catch (error) {
    return errorResponse(res, 'Error al actualizar el equipo: ' + error.message);
  }
};

export const deleteEquipo = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await EquiposModel.delete(id);
    if (!eliminado) {
      return notFoundResponse(res, 'El equipo no fue encontrado');
    }
    return successResponse(res, eliminado, 'Equipo eliminado correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al eliminar el equipo: ' + error.message);
  }
};
