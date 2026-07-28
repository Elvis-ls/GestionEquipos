/**
 * Validadores compartidos para validar entradas de datos en controladores
 */

export const validateEquipo = (data) => {
  const errors = [];
  
  if (!data.codigo || typeof data.codigo !== 'string' || !data.codigo.trim()) {
    errors.push('El código del equipo es obligatorio');
  }
  if (!data.nombre || typeof data.nombre !== 'string' || !data.nombre.trim()) {
    errors.push('El nombre del equipo es obligatorio');
  }
  if (!data.tipo || typeof data.tipo !== 'string' || !data.tipo.trim()) {
    errors.push('El tipo de equipo es obligatorio');
  }
  if (!data.ubicacion || typeof data.ubicacion !== 'string' || !data.ubicacion.trim()) {
    errors.push('La ubicación del equipo es obligatoria');
  }
  if (!data.marca || typeof data.marca !== 'string' || !data.marca.trim()) {
    errors.push('La marca del equipo es obligatoria');
  }
  if (!data.modelo || typeof data.modelo !== 'string' || !data.modelo.trim()) {
    errors.push('El modelo del equipo es obligatorio');
  }
  
  const estadosValidos = ['operativo', 'detenido', 'en mantenimiento'];
  if (!data.estado || !estadosValidos.includes(data.estado.toLowerCase())) {
    errors.push(`El estado debe ser uno de los siguientes: ${estadosValidos.join(', ')}`);
  }

  return { isValid: errors.length === 0, errors };
};

export const validateSolicitud = (data) => {
  const errors = [];
  
  if (!data.equipo_id || isNaN(Number(data.equipo_id))) {
    errors.push('Debe seleccionar un equipo afectado válido');
  }
  if (!data.fecha) {
    errors.push('La fecha de la solicitud es obligatoria');
  }
  if (!data.descripcion || typeof data.descripcion !== 'string' || !data.descripcion.trim()) {
    errors.push('La descripción del problema es obligatoria');
  }
  
  const prioridadesValidas = ['baja', 'media', 'alta'];
  if (!data.prioridad || !prioridadesValidas.includes(data.prioridad.toLowerCase())) {
    errors.push(`La prioridad debe ser: ${prioridadesValidas.join(', ')}`);
  }

  const estadosValidos = ['Pendiente', 'Atendida', 'Cancelada'];
  if (!data.estado || !estadosValidos.includes(data.estado)) {
    errors.push(`El estado debe ser: ${estadosValidos.join(', ')}`);
  }

  return { isValid: errors.length === 0, errors };
};

export const validateOrden = (data) => {
  const errors = [];
  
  if (!data.equipo_id || isNaN(Number(data.equipo_id))) {
    errors.push('Debe seleccionar un equipo válido');
  }
  
  const tiposValidos = ['preventivo', 'correctivo'];
  if (!data.tipo || !tiposValidos.includes(data.tipo.toLowerCase())) {
    errors.push(`El tipo de mantenimiento debe ser: ${tiposValidos.join(', ')}`);
  }

  if (!data.tecnico || typeof data.tecnico !== 'string' || !data.tecnico.trim()) {
    errors.push('El nombre del técnico responsable es obligatorio');
  }

  if (!data.fecha_programada) {
    errors.push('La fecha programada es obligatoria');
  }

  if (!data.actividades || typeof data.actividades !== 'string' || !data.actividades.trim()) {
    errors.push('La descripción de actividades es obligatoria');
  }

  const estadosValidos = ['pendiente', 'en proceso', 'finalizada'];
  if (!data.estado || !estadosValidos.includes(data.estado.toLowerCase())) {
    errors.push(`El estado de la orden debe ser: ${estadosValidos.join(', ')}`);
  }

  if (data.costo_total !== undefined && (isNaN(Number(data.costo_total)) || Number(data.costo_total) < 0)) {
    errors.push('El costo total debe ser un número mayor o igual a 0');
  }

  return { isValid: errors.length === 0, errors };
};

export const validatePreventivo = (data) => {
  const errors = [];
  
  if (!data.equipo_id || isNaN(Number(data.equipo_id))) {
    errors.push('Debe seleccionar un equipo válido');
  }

  if (!data.nombre || typeof data.nombre !== 'string' || !data.nombre.trim()) {
    errors.push('El nombre o descripción de la tarea es obligatorio');
  }

  const frecuenciasValidas = ['semanal', 'mensual', 'trimestral', 'semestral', 'anual'];
  if (!data.frecuencia || !frecuenciasValidas.includes(data.frecuencia.toLowerCase())) {
    errors.push(`La frecuencia debe ser: ${frecuenciasValidas.join(', ')}`);
  }

  if (!data.fecha_ultimo) {
    errors.push('La fecha del último mantenimiento es obligatoria');
  }

  if (!data.fecha_proximo) {
    errors.push('La fecha del próximo mantenimiento es obligatoria');
  }

  return { isValid: errors.length === 0, errors };
};

export const validateRepuesto = (data) => {
  const errors = [];
  
  if (!data.codigo || typeof data.codigo !== 'string' || !data.codigo.trim()) {
    errors.push('El código del repuesto es obligatorio');
  }

  if (!data.nombre || typeof data.nombre !== 'string' || !data.nombre.trim()) {
    errors.push('El nombre del repuesto es obligatorio');
  }

  if (data.cantidad === undefined || isNaN(Number(data.cantidad)) || Number(data.cantidad) < 0) {
    errors.push('La cantidad disponible debe ser un entero mayor o igual a 0');
  }

  if (data.precio_unitario === undefined || isNaN(Number(data.precio_unitario)) || Number(data.precio_unitario) < 0) {
    errors.push('El precio unitario debe ser un número válido mayor o igual a 0');
  }

  return { isValid: errors.length === 0, errors };
};
