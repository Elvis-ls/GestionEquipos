import { RepuestosModel } from './repuestos.model.js';
import { successResponse, errorResponse, notFoundResponse, badRequestResponse } from '../../shared/helpers.js';
import { validateRepuesto } from '../../shared/validators.js';

export const getRepuestos = async (req, res) => {
  try {
    const repuestos = await RepuestosModel.getAll();
    return successResponse(res, repuestos, 'Inventario de repuestos obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar repuestos: ' + error.message);
  }
};

export const getRepuestoById = async (req, res) => {
  try {
    const { id } = req.params;
    const repuesto = await RepuestosModel.getById(id);
    if (!repuesto) {
      return notFoundResponse(res, 'Repuesto no encontrado');
    }
    return successResponse(res, repuesto, 'Repuesto obtenido correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al consultar repuesto: ' + error.message);
  }
};

export const createRepuesto = async (req, res) => {
  try {
    const { isValid, errors } = validateRepuesto(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const duplicado = await RepuestosModel.getByCodigo(req.body.codigo);
    if (duplicado) {
      return badRequestResponse(res, 'El código ingresado ya pertenece a otro repuesto');
    }

    const nuevoRepuesto = await RepuestosModel.create(req.body);
    return successResponse(res, nuevoRepuesto, 'Repuesto registrado en el inventario exitosamente', 201);
  } catch (error) {
    return errorResponse(res, 'Error al registrar repuesto: ' + error.message);
  }
};

export const updateRepuesto = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await RepuestosModel.getById(id);
    if (!existe) {
      return notFoundResponse(res, 'Repuesto no encontrado');
    }

    const { isValid, errors } = validateRepuesto(req.body);
    if (!isValid) {
      return badRequestResponse(res, 'Validación fallida', errors);
    }

    const duplicado = await RepuestosModel.getByCodigo(req.body.codigo);
    if (duplicado && duplicado.id !== Number(id)) {
      return badRequestResponse(res, 'El código ingresado ya pertenece a otro repuesto');
    }

    const actualizado = await RepuestosModel.update(id, req.body);
    return successResponse(res, actualizado, 'Repuesto actualizado correctamente');
  } catch (error) {
    return errorResponse(res, 'Error al actualizar repuesto: ' + error.message);
  }
};

export const deleteRepuesto = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await RepuestosModel.delete(id);
    if (!eliminado) {
      return notFoundResponse(res, 'Repuesto no encontrado');
    }
    return successResponse(res, eliminado, 'Repuesto eliminado del inventario');
  } catch (error) {
    return errorResponse(res, 'Error al eliminar repuesto: ' + error.message);
  }
};
