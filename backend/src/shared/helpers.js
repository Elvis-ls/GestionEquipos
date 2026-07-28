/**
 * Helpers reutilizables para respuestas HTTP estandarizadas en la API
 */

export const successResponse = (res, data = null, message = 'Operación realizada con éxito', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

export const errorResponse = (res, message = 'Ocurrió un error en el servidor', statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  });
};

export const notFoundResponse = (res, message = 'Recurso no encontrado') => {
  return errorResponse(res, message, 404);
};

export const badRequestResponse = (res, message = 'Solicitud incorrecta', errors = null) => {
  return errorResponse(res, message, 400, errors);
};
