-- Script de inicialización de Base de Datos para GMAO / CMMS System
-- Compatible con PostgreSQL 12+

-- Crear tabla de Equipos
CREATE TABLE IF NOT EXISTS equipos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    tipo VARCHAR(100) NOT NULL,
    ubicacion VARCHAR(150) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    estado VARCHAR(30) NOT NULL CHECK (estado IN ('operativo', 'detenido', 'en mantenimiento')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de Solicitudes de Mantenimiento
CREATE TABLE IF NOT EXISTS solicitudes (
    id SERIAL PRIMARY KEY,
    equipo_id INTEGER NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    descripcion TEXT NOT NULL,
    prioridad VARCHAR(20) NOT NULL CHECK (prioridad IN ('baja', 'media', 'alta')),
    estado VARCHAR(30) NOT NULL CHECK (estado IN ('Pendiente', 'Atendida', 'Cancelada')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de Órdenes de Trabajo
CREATE TABLE IF NOT EXISTS ordenes (
    id SERIAL PRIMARY KEY,
    solicitud_id INTEGER REFERENCES solicitudes(id) ON DELETE SET NULL,
    equipo_id INTEGER NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('preventivo', 'correctivo')),
    tecnico VARCHAR(150) NOT NULL,
    fecha_programada DATE NOT NULL,
    actividades TEXT NOT NULL,
    estado VARCHAR(30) NOT NULL CHECK (estado IN ('pendiente', 'en proceso', 'finalizada')),
    fecha_finalizacion DATE,
    costo_total NUMERIC(12, 2) DEFAULT 0.00 CHECK (costo_total >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de Mantenimiento Preventivo
CREATE TABLE IF NOT EXISTS mantenimiento_preventivo (
    id SERIAL PRIMARY KEY,
    equipo_id INTEGER NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    nombre VARCHAR(200) NOT NULL,
    frecuencia VARCHAR(30) NOT NULL CHECK (frecuencia IN ('semanal', 'mensual', 'trimestral', 'semestral', 'anual')),
    fecha_ultimo DATE NOT NULL,
    fecha_proximo DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de Repuestos
CREATE TABLE IF NOT EXISTS repuestos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 0 CHECK (cantidad >= 0),
    precio_unitario NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (precio_unitario >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización de consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_equipos_estado ON equipos(estado);
CREATE INDEX IF NOT EXISTS idx_equipos_ubicacion ON equipos(ubicacion);
CREATE INDEX IF NOT EXISTS idx_solicitudes_estado ON solicitudes(estado);
CREATE INDEX IF NOT EXISTS idx_solicitudes_equipo ON solicitudes(equipo_id);
CREATE INDEX IF NOT EXISTS idx_ordenes_estado ON ordenes(estado);
CREATE INDEX IF NOT EXISTS idx_ordenes_equipo ON ordenes(equipo_id);
CREATE INDEX IF NOT EXISTS idx_ordenes_tipo ON ordenes(tipo);
CREATE INDEX IF NOT EXISTS idx_preventivo_equipo ON mantenimiento_preventivo(equipo_id);
